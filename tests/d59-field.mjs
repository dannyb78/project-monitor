import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import {readPrivateConfig} from '../local/config.mjs';
import {createPrivateStore} from '../local/private-store.mjs';
import {interpret as ha} from '../adapters/home-assistant.mjs';
import {governanceProfile} from '../core/governance-profile.mjs';
import {semanticModel,dimensions} from '../core/semantic-model.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const ctx=vm.createContext({Map,Set});
vm.runInContext(await readFile(new URL('../core/model.js',import.meta.url),'utf8'),ctx);
const sha='a'.repeat(40);
function checkHA(d,p){
 ctx.validatePrivateSnapshot(d,p);
 const m=ha(d,p);
 ctx.validateModel(m,p,d);
 const registers=Object.entries(d.docs).filter(([,v])=>/^\|\s*ID\s*\|\s*ID originali\s*\|/m.test(v));
 assert.equal(registers.length,1);
 // Independent identity census of the register, including orphan rows.
 const expected=[];let inPhase=false;
 for(const line of registers[0][1].split(/\r?\n/)){
  if(/^#{1,2}\s/.test(line))inPhase=/^##\s+(?:Fase\s+\d+\s*[—–-]|Accantonate\s*$)/.test(line);
  const x=inPhase&&/^\s*\|\s*((?:B|M)\d+)\s*\|/.exec(line);if(x)expected.push(x[1]);
 }
 const tasks=[...m.records.values()].filter(r=>r.type==='task'&&!r.referenceOnly);
 assert.ok(expected.length);
 assert.equal(new Set(expected).size,expected.length);
 assert.deepEqual(tasks.map(r=>r.displayId).sort(),expected.sort());
 const s=m.semantic,st=s.structure;
 assert.equal(st.total.total,tasks.length-st.total.excluded.length);
 assert.ok(st.total.ids.every(id=>!m.records.get(id).referenceOnly));
 assert.equal(st.total.ids.length,new Set(st.total.ids).size);
 assert.ok(!m.diagnostics.some(x=>['uninterpreted_register_row','dependency_cycle'].includes(x.code)));
 assert.ok(!st.diagnostics.length);
 assert.ok(s.governance.decisions.length&&s.governance.mandates.length&&s.governance.faculties.length);
 assert.ok(s.governance.mandates.every(x=>x.effect==='not_determined'));
 assert.ok(tasks.every(r=>dimensions.every(k=>Object.hasOwn(s.records.get(r.id).dimensions[k],'value'))));
 assert.ok(m.sourceInventory.every(x=>x.acquisition==='acquired'&&x.revision===d.sha));
}
if(process.argv.length>2){
 // Explicit local-only invocation. Never print data, paths, errors, SHA,
 // counts, titles, identities or credentials from the private snapshot.
 let stage='HA-CONFIG';
 try{
  assert.equal(process.argv.length,4);assert.equal(process.argv[2],'--private-config');
  const cfg=await readPrivateConfig({publicRoot:root,configPath:process.argv[3]});
  const p=cfg.projects.find(x=>x.projectId==='home-assistant');assert.ok(p);
  stage='HA-SNAPSHOT';
  const identity={projectId:p.projectId,repository:p.repository,branch:p.branch};
  const store=await createPrivateStore({publicRoot:root,privateRoot:cfg.privateRoot,identity,sources:p.sources});
  const d=await store.load();assert.ok(d);
  stage='HA-FRESHNESS';
  const age=Date.now()-Date.parse(d.at);assert.ok(age>=0&&age<=15*60*1000);
  stage='HA-MODEL-COVERAGE-GOVERNANCE';
  checkHA(d,{id:p.projectId,repository:p.repository,branch:p.branch,adapter:'home-assistant',sources:p.sources.map(path=>({path}))});
  console.log('PASS D59 T10 HA local snapshot: identity, freshness, coverage, model, governance, aggregation');
 }catch{console.log('FAIL D59 T10 '+stage);process.exitCode=1}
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
 console.log('PASS D59 P06 local HA verifier with synthetic data; real HA not asserted');
}
