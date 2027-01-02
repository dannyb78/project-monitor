import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import vm from 'node:vm';
import {readPrivateConfig} from '../local/config.mjs';
import {createPrivateStore} from '../local/private-store.mjs';
import {interpret as ha} from '../adapters/home-assistant.mjs';
import {governanceProfile,haE06Sources} from '../core/governance-profile.mjs';
import {createPrivateReader} from '../local/github-reader.mjs';
import {createPrivateAcquirer} from '../local/private-snapshot.mjs';
import {semanticModel,dimensions} from '../core/semantic-model.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const ctx=vm.createContext({Map,Set});
vm.runInContext(await readFile(new URL('../core/model.js',import.meta.url),'utf8'),ctx);
const sha='a'.repeat(40);
// Only fixed, locally defined diagnostic codes cross the CLI boundary.
export class HAFieldError extends Error {
 constructor(code){super(code);this.code=code}
}
function check(code,fn){
 try{return fn()}catch{throw new HAFieldError(code)}
}
async function checkAsync(code,fn){
 try{return await fn()}catch{throw new HAFieldError(code)}
}
export function checkHA(d,p){
 check('HA-SNAPSHOT-CONTRACT',()=>ctx.validatePrivateSnapshot(d,p));
 const m=check('HA-INTERPRET',()=>ha(d,p));
 check('HA-MODEL-CONTRACT',()=>ctx.validateModel(m,p,d));
 checkHAModel(d,m);
 return m;
}
function checkHAModel(d,m){
 const registers=check('HA-REGISTER-IDENTIFICATION',()=>Object.entries(d.docs).filter(([,v])=>/^\|\s*ID\s*\|\s*ID originali\s*\|/m.test(v)));
 check('HA-REGISTER-UNIQUE',()=>assert.equal(registers.length,1));
 // Independent identity census of the register, including orphan rows.
 const expected=[];let inPhase=false;
 for(const line of registers[0][1].split(/\r?\n/)){
  if(/^#{1,2}\s/.test(line))inPhase=/^##\s+(?:Fase\s+\d+\s*[—–-]|Accantonate\s*$)/.test(line);
  const x=inPhase&&/^\s*\|\s*((?:B|M)\d+)\s*\|/.exec(line);if(x)expected.push(x[1]);
 }
 const tasks=check('HA-TASKS-EXTRACT',()=>[...m.records.values()].filter(r=>r.type==='task'&&!r.referenceOnly));
 check('HA-REGISTER-NONEMPTY',()=>assert.ok(expected.length));
 check('HA-REGISTER-ID-UNIQUE',()=>assert.equal(new Set(expected).size,expected.length));
 check('HA-TASK-COVERAGE',()=>assert.deepEqual(tasks.map(r=>r.displayId).sort(),expected.sort()));
 const s=m.semantic,st=s.structure;
 check('HA-AGGREGATE-TOTAL',()=>assert.equal(st.total.total,tasks.length-st.total.excluded.length));
 check('HA-AGGREGATE-REFERENCES',()=>assert.ok(st.total.ids.every(id=>!m.records.get(id).referenceOnly)));
 check('HA-AGGREGATE-ID-UNIQUE',()=>assert.equal(st.total.ids.length,new Set(st.total.ids).size));
 check('HA-REGISTER-ROW-UNINTERPRETED',()=>assert.ok(!m.diagnostics.some(x=>x.code==='uninterpreted_register_row')));
 check('HA-DEPENDENCY-CYCLE',()=>assert.ok(!m.diagnostics.some(x=>x.code==='dependency_cycle')));
 check('HA-STRUCTURE-DIAGNOSTICS',()=>assert.ok(!st.diagnostics.length));
 for(const [kind,records] of [['DECISIONS',s.governance.decisions],['MANDATES',s.governance.mandates],['FACULTIES',s.governance.faculties]]){
  // Only a fixed vocabulary, not document identifiers, crosses the boundary.
  const gap=['SOURCE_NOT_CONFIGURED','SOURCE_NOT_ACQUIRED','SOURCE_UNVERIFIED','UNINTERPRETED','EMPTY'].find(code=>s.governance.diagnostics.some(x=>x.code==='GOVERNANCE_'+kind+'_'+code));
  check('HA-GOVERNANCE-'+kind+(gap?'-'+gap.replaceAll('_','-'):''),()=>assert.ok(records.length));
 }
 check('HA-GOVERNANCE-EFFECT',()=>assert.ok(s.governance.mandates.every(x=>x.effect==='not_determined')));
 check('HA-DIMENSIONS',()=>assert.ok(tasks.every(r=>dimensions.every(k=>Object.hasOwn(s.records.get(r.id).dimensions[k],'value')))));
 check('HA-INVENTORY-ACQUISITION',()=>assert.ok(m.sourceInventory.every(x=>x.acquisition==='acquired')));
 check('HA-INVENTORY-REVISION',()=>assert.ok(m.sourceInventory.every(x=>x.revision===d.sha)));
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
if(process.argv.length>2){
 // Explicit local-only invocation. Never print data, paths, errors, SHA,
 // counts, titles, identities or credentials from the private snapshot.
 try{
  const live=process.argv[4]==='--e06-live';
  check('HA-ARGUMENT-COUNT',()=>assert.equal(process.argv.length,live?5:4));
  check('HA-ARGUMENT-OPTION',()=>assert.equal(process.argv[2],'--private-config'));
  const cfg=await checkAsync('HA-CONFIG',()=>readPrivateConfig({publicRoot:root,configPath:process.argv[3]}));
  const p=check('HA-CONFIG-PROJECT',()=>{const p=cfg.projects.find(x=>x.projectId==='home-assistant');assert.ok(p);return p});
  const identity={projectId:p.projectId,repository:p.repository,branch:p.branch};
  let d,sources=p.sources;
  if(live){
   // Explicit opt-in for this local read-only verification only. No expansion
   // of the running service's allowlist and no private archive persistence.
   sources=[...new Set([...sources,'knowledge/README.md',...haE06Sources])];
   let raw=await checkAsync('HA-LIVE-CREDENTIAL',async()=>{
    let input='';for await(const chunk of process.stdin){input+=chunk;if(input.length>65536)throw Error('input');}
    return input;
   });
   const token=check('HA-LIVE-CREDENTIAL',()=>{const t=JSON.parse(raw);assert.ok(typeof t==='string'&&t.trim());return t});
   raw='';
   d=await checkAsync('HA-LIVE-ACQUISITION',async()=>{
    const reader=createPrivateReader({...identity,sources,token});
    return createPrivateAcquirer({...identity,sources,reader})(null);
   });
  }else{
   const store=await checkAsync('HA-SNAPSHOT-STORE',()=>createPrivateStore({publicRoot:root,privateRoot:cfg.privateRoot,identity,sources}));
   d=await checkAsync('HA-SNAPSHOT-LOAD',()=>store.load());
  }
  check('HA-SNAPSHOT-PRESENT',()=>assert.ok(d));
  const age=Date.now()-Date.parse(d.at);
  check('HA-FRESHNESS',()=>assert.ok(age>=0&&age<=15*60*1000));
  checkHA(d,{id:p.projectId,repository:p.repository,branch:p.branch,adapter:'home-assistant',sources:sources.map(path=>({path}))});
  console.log('PASS D59 T10 HA local snapshot: identity, freshness, coverage, model, governance, aggregation');
 }catch(e){console.log('FAIL D59 T10 '+(e instanceof HAFieldError?e.code:'HA-UNEXPECTED'));process.exitCode=1}
}else{
 const path='decisions.md',p={id:'synthetic'},ds=[{path,role:'decisions',namespace:'default',section:'Record decisioni'}];
 const header='| ID | Titolo | Tipo | Stato | Data | Autorità | Contenuto |';
 const rows=['## Record decisioni',header,'|---|---|---|---|---|---|---|','| D1 | Existing | decision | approved | 2027-01-01 | Owner | Existing |','','| D2 | Orphan | decision | approved | 2027-01-02 | Owner | Explicit |','','| D3 | Invalid | decision | approved | 2027-02-31 | Owner | Invalid |','## Other','| D4 | Outside | decision | approved | 2027-01-01 | Owner | Outside |'];
 const legacy={records:new Map([['synthetic:default:D1',{}]]),diagnostics:[6,8,10].map(line=>({code:'TABLE_ROW_UNINTERPRETED',path,line}))};
 const d={sha,docs:{[path]:rows.join('\n')},sourceResults:{[path]:{status:'acquired',revision:sha}}};
 const g=governanceProfile(d,p,'pmds',ds,legacy);
 assert.deepEqual(g.decisions.map(x=>x.id),['synthetic:default:D2']);
 assert.equal(g.decisions[0].effect,'not_determined');
 assert.equal(g.decisions[0].source.line,6);
 assert.equal(governanceProfile({...d,sourceResults:{[path]:{status:'acquired',revision:'b'.repeat(40)}}},p,'pmds',ds,legacy).decisions.length,0);
 const cvp={id:'cv',cvGovernance:true},gp='docs/25_governo.md',dp='docs/05_decisions.md';
 const cvg=governanceProfile({sha,docs:{[gp]:'## Ruoli e facoltà\nRead only\n## Mandati e checkpoint vigenti\n| Ruolo | Stato | Prossimo atto |\n|---|---|---|\n| AC00 | P01–P06 conclusi; preparazione P07 autorizzata | Piano e decisione pubblicazione |',[dp]:'## D1 · Example'},sourceResults:{[gp]:{status:'acquired',revision:sha},[dp]:{status:'acquired',revision:sha}}},cvp,'cv');
 assert.equal(cvg.mandates[0].scopeId,'P07');assert.equal(cvg.mandates[0].scopeQualifier,'preparation');assert.equal(cvg.mandates[0].effect,'not_determined');
 const r={id:'v0.8.4',state:'Non determinabile',propertyProvenance:{state:{classification:'unknown',reason:'not_interpreted',raw:'P01–P06 accettati; preparazione P07 autorizzata',sources:[{path:gp,line:4,revision:sha}]}}};
 const cv=semanticModel(new Map([[r.id,r]]),{profile:'cv',revision:sha,projectId:'cv'}).records.get(r.id).dimensions;
 assert.ok(cv.advancement.raw);assert.equal(cv.authorization.value,null);assert.equal(cv.acceptance.value,null);
 console.log('PASS D59 P06 supplemental decisions, source scope, preparation only and unknown raw');
 const id='home-assistant',hp={id,repository:'example/private',branch:'main',adapter:'home-assistant',sources:[{path:'register.md'},{path:'knowledge/09_roadmap_master.md'}]};
 const at=new Date().toISOString();
 const docs={'register.md':'## Fase 1 — Synthetic\n| ID | ID originali | Intervento | Responsabile | Priorità | Beneficio | Rischio | Impegno | Tipo | Nuovo HW | Stato | Dipendenze | Accettazione / note |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|\n| M01 | A01 | Test | X01 | alta | - | - | - | - | - | completata | - | - |','knowledge/09_roadmap_master.md':'### Facoltà vigenti e ricostruibilità — D46\n**Permanenti per ruolo, non autorizzazioni di scrittura:** lettura.\n## Decisioni consolidate (registro Master)\n| ID | Decisione |\n|---|---|\n| DEC-001 | Fonte sintetica |\n## Baseline autorizzativa D47 — decisione\nSola analisi.'};
 const hd={sha,at,documentsAt:at,schemaVersion:1,kind:'private-documents',identity:{projectId:id,repository:hp.repository,branch:hp.branch},docs,sourceResults:Object.fromEntries(Object.keys(docs).map(path=>[path,{status:'acquired',revision:sha}])),availability:{issues:'not_acquired',prs:'not_acquired'}};
 checkHA(hd,hp);
 assert.throws(()=>checkHA({...hd,docs:{...docs,'register.md':docs['register.md']+'\n\n| M02 | A02 | Orphan | X01 | alta | - | - | - | - | - | completata | - | - |'}},hp));
 const faults=[
  ['HA-TASK-COVERAGE',m=>{[...m.records.values()].find(r=>r.type==='task').displayId='M99'}],
  ['HA-AGGREGATE-TOTAL',m=>{m.semantic.structure.total.total++}],
  ['HA-AGGREGATE-REFERENCES',m=>{const r=[...m.records.values()].find(r=>r.type!=='task');r.referenceOnly=true;m.semantic.structure.total.ids[0]=r.id}],
  ['HA-AGGREGATE-ID-UNIQUE',m=>{m.semantic.structure.total.ids.push(m.semantic.structure.total.ids[0])}],
  ['HA-REGISTER-ROW-UNINTERPRETED',m=>{m.diagnostics.push({code:'uninterpreted_register_row'})}],
  ['HA-DEPENDENCY-CYCLE',m=>{m.diagnostics.push({code:'dependency_cycle'})}],
  ['HA-STRUCTURE-DIAGNOSTICS',m=>{m.semantic.structure.diagnostics.push({code:'synthetic'})}],
  ['HA-GOVERNANCE-DECISIONS',m=>{m.semantic.governance.decisions=[]}],
  ['HA-GOVERNANCE-MANDATES',m=>{m.semantic.governance.mandates=[]}],
  ['HA-GOVERNANCE-FACULTIES',m=>{m.semantic.governance.faculties=[]}],
  ['HA-GOVERNANCE-EFFECT',m=>{m.semantic.governance.mandates[0].effect='synthetic'}],
  ['HA-DIMENSIONS',m=>{delete m.semantic.records.get(m.semantic.structure.total.ids[0]).dimensions.advancement.value}],
  ['HA-INVENTORY-ACQUISITION',m=>{m.sourceInventory[0].acquisition='missing'}],
  ['HA-INVENTORY-REVISION',m=>{m.sourceInventory[0].revision='b'.repeat(40)}]
 ];
 for(const [code,mutate] of faults){
  const m=ha(hd,hp);mutate(m);
  assert.throws(()=>checkHAModel(hd,m),e=>e instanceof HAFieldError&&e.code===code&&e.message===code);
 }
 assert.throws(()=>check('HA-SYNTHETIC',()=>{throw Error('private synthetic marker')}),e=>e.message==='HA-SYNTHETIC'&&e.code==='HA-SYNTHETIC'&&!e.cause);
 console.log('PASS D59 P06 HA granular diagnostic codes and redaction');
 // E06 profile: no legacy fallback once the current index declares the
 // split. Synthetic contents only; no real private document is embedded.
 const [fac,decisions]=haE06Sources,index='knowledge/README.md',road='knowledge/09_roadmap_master.md';
 const indexText='# Synthetic index\n- [Governo](11_governo.md)\n- [Decisioni](12_decisioni.md)';
 const dsCurrent={...docs,[index]:indexText,[fac]:'### Facoltà vigenti e ricostruibilità — synthetic\n**Permanenti per ruolo, non autorizzazioni di scrittura:** synthetic.',[decisions]:'## Decisioni consolidate (registro Master)\n| ID | Decisione |\n|---|---|\n| DEC-002 | Synthetic current |\n## Baseline autorizzativa D47 — synthetic\nSola lettura.'};
 const sourceResults=docs=>Object.fromEntries(Object.keys(docs).map(path=>[path,{status:'acquired',revision:sha}]));
 const full={...hd,docs:dsCurrent,sourceResults:sourceResults(dsCurrent)};
 const current={...hp,sources:Object.keys(dsCurrent).map(path=>({path}))};
 checkHA(full,current);
 const gm=ha(full,current).semantic.governance;
 assert.deepEqual(gm.decisions.map(x=>x.id),[id+':decision:DEC-002']);
 assert.equal(gm.decisions[0].source.path,decisions);
 assert.equal(gm.faculties[0].source.path,fac);
 assert.equal(gm.mandates[0].source.path,decisions);
 assert.ok(gm.mandates.every(x=>x.effect==='not_determined'));
 const absent={...docs,[index]:indexText};
 const oldConfig={...hp,sources:Object.keys(absent).map(path=>({path}))};
 const missing={...hd,docs:absent,sourceResults:sourceResults(absent)};
 const code=(d,p,c)=>{const g=governanceProfile(d,p,'ha');assert.equal(g.decisions.length,0);assert.ok(g.diagnostics.some(x=>x.code===c),c)};
 code(missing,oldConfig,'GOVERNANCE_DECISIONS_SOURCE_NOT_CONFIGURED');
 code(missing,current,'GOVERNANCE_DECISIONS_SOURCE_NOT_ACQUIRED');
 code({...full,sourceResults:{...full.sourceResults,[decisions]:{revision:'b'.repeat(40),status:'acquired'}}},current,'GOVERNANCE_DECISIONS_SOURCE_UNVERIFIED');
 code({...full,docs:{...full.docs,[decisions]:'# Unsupported format'}},current,'GOVERNANCE_DECISIONS_UNINTERPRETED');
 code({...full,docs:{...full.docs,[decisions]:'## Decisioni consolidate (registro Master)\n| ID | Decisione |\n|---|---|'}},current,'GOVERNANCE_DECISIONS_EMPTY');
 assert.throws(()=>checkHA(missing,oldConfig),e=>e.code==='HA-GOVERNANCE-DECISIONS-SOURCE-NOT-CONFIGURED');
 // Real pinned acquisition mechanism with synthetic responses and explicit
 // allowlist; no writes, no external calls.
 const identity=hd.identity,paths=Object.keys(dsCurrent),calls=[];
 const reader=createPrivateReader({...identity,sources:paths,token:'synthetic',fetcher:async url=>{
  calls.push(url);
  if(url.includes('/commits/'))return new Response(JSON.stringify({sha}));
  if(url.includes('/contents/')){
   const path=url.split('/contents/')[1].split('?')[0];assert.ok(paths.includes(path));
   assert.ok(url.endsWith('?ref='+sha));return new Response(dsCurrent[path]);
  }
  return new Response('[]');
 }});
 const fresh=await createPrivateAcquirer({...identity,sources:paths,reader})(null);
 checkHA(fresh,current);
 assert.ok(calls.filter(x=>x.includes('/contents/')).length===paths.length);
 console.log('PASS D59 P06 E06 competent seats, legacy isolation, missing/empty/uninterpreted and pinned read-only acquisition');
 console.log('PASS D59 P06 local HA verifier with synthetic data; real HA not asserted');
}
}
