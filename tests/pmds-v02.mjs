// PM02.05: focused runnable verification; corpus expected values remain unmodified.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readIndex,documentSections,selectedTables,canonicalPath} from '../core/pmds-v02/grammar.mjs';
import {interpretV02} from '../core/pmds-v02/engine.mjs';
import {acquireV02Documents} from '../core/pmds-v02/acquire.mjs';
import {triAnd,triOr,canonicalIssue,validRef,parseRefList} from '../core/pmds-v02/semantics.mjs';
import {readerManifest,validateReaderManifest,capabilityStatus} from '../core/pmds-v02/manifest.mjs';
import {interpret as adaptV02} from '../adapters/pmds-v02.mjs';
import {runInNewContext} from 'node:vm';
let checked=0;
function check(name,callback){callback();checked++;process.stdout.write('PASS PMDS v0.2 '+name+'\n');}
function scenario(id){
  const u=new URL('../docs/standards/pmds-v0.2/corpus/cases/'+id+'.json',import.meta.url);
  const x=JSON.parse(readFileSync(u,'utf8'));return {sha:x.sha,at:x.at,docs:x.documents,project:{id:x.projectId,indexPath:'README.md'}};
}
function run(x){return interpretV02({sha:x.sha,at:x.at,docs:x.docs},x.project);}
function feature(x,{section,role,competence,cap}){
  x.docs['README.md']+='| '+role+' | [F](roadmap.md) | default | '+section+' | '+competence+' |\n';
  // Capability declaration is an independent section, never inferred from content.
  if(cap){
    x.docs['README.md']+='\n## Capacità richieste\n| Capacità | Ambito | Necessaria |\n|---|---|---|\n| '+cap+' | project | true |\n';
  }
  return x;
}
function ensure(result,expected){assert.equal(result.valid,expected,JSON.stringify(result.diagnostics.map(d=>d.code)));}
check('B00 N0 genuine corpus',()=>{
  const r=run(scenario('B00'));ensure(r,true);assert.equal(r.records.size,4);
  assert.equal(r.records.get('demo:default:B').status,'planned');
  assert.equal(r.records.get('demo:default:B').references.depends_on[0].key,'demo:default:A');
  assert.equal(r.fronts.length,2);assert.equal(r.checkpoint.date,'2026-12-30');
});
for(const [id,valid,code] of [['G01',true,null],['G03',false,'RECORD_INVALID'],['G05',true,null],
  ['G06',true,null],['G07',false,'SECTION_AMBIGUOUS'],['G08',false,'RECORD_INVALID'],
  ['G10',false,'ALIAS_COLLISION'],['G11',true,null]]){
  check('corpus '+id,()=>{const r=run(scenario(id));ensure(r,valid);
    if(code)assert(r.diagnostics.some(x=>x.code===code),id+' missing '+code);});
}
check('unknown extra table column is retained without inference',()=>{
  const x=scenario('B00');
  x.docs['roadmap.md']=x.docs['roadmap.md']
    .replaceAll('Genitore | Dipende da |','Genitore | Dipende da | X |')
    .replaceAll('---|---|---|---|---|---|','---|---|---|---|---|---|---|')
    .replaceAll('in_progress | | |','in_progress | | | note |')
    .replaceAll('completed | M | |','completed | M | | note |')
    .replaceAll('planned | M | A |','planned | M | A | note |');
  const r=run(x);ensure(r,true);
  assert(r.diagnostics.some(d=>d.code==='FIELD_UNKNOWN'));
  assert.equal(r.records.get('demo:default:A').extra.x,'note');
});
check('explicit version separation',()=>{
  let x=scenario('B00');x.docs['README.md']=x.docs['README.md'].replace('Versione standard | 0.2','Versione standard | 0.3');
  ensure(run(x),false);assert(run(x).diagnostics.some(d=>d.code==='VERSION_UNSUPPORTED'));
});
check('canonical path and input limits',()=>{
  assert.equal(canonicalPath('docs/README.md','../STATUS.md'),'STATUS.md');
  assert.throws(()=>canonicalPath('README.md','../secret.md'),/PATH_INVALID/);
  assert.throws(()=>canonicalPath('README.md','x?ref=main'),/PATH_INVALID/);
});
check('trivalent truth tables',()=>{
  for(const a of [true,false,null])for(const b of [true,false,null]){
    assert.equal(triAnd([a,b]),a===false||b===false?false:a===true&&b===true?true:null);
    assert.equal(triOr([a,b]),a===true||b===true?true:a===false&&b===false?false:null);
  }
  assert.equal(triOr([]),null);assert.equal(triAnd([]),null);
});
check('unindexed advanced table cannot be silently ignored',()=>{
  const x=scenario('J01');
  const r=run(x);
  ensure(r,false);
  assert(r.diagnostics.some(d=>d.code==='CAPABILITY_LIMIT'&&
    d.scope==='undeclared:issue_links'));
});
check('E1 nested namespace and literal dots are distinct',()=>{
  const x=scenario('B00');
  x.docs['README.md']=x.docs['README.md'].replace('| roadmap | [R](roadmap.md) | default |',
    '| roadmap | [R](roadmap.md) | area/sub |')+
    '\n## Capacità richieste\n| Capacità | Ambito | Necessaria |\n|---|---|---|\n| E1 | project | true |\n';
  const r=run(x);ensure(r,true);
  assert(r.records.has('demo:area/sub:A'));
  assert.equal(r.records.get('demo:area/sub:B').references.parent[0].key,'demo:area/sub:M');
  assert.equal(validRef('area.sub:A','demo','default').key,'demo:area.sub:A');
  assert.notEqual(validRef('area/sub:A','demo','default').key,'demo:area.sub:A');
  assert.throws(()=>parseRefList('A,,B','demo','default'),/RECORD_INVALID/);
});
check('reader manifesto declares only tested partial coverage',()=>{
  assert.equal(validateReaderManifest(readerManifest),readerManifest);
  for(const id of ['N0','E1','E2','E3','E4','E5','E9'])assert.equal(capabilityStatus(readerManifest,id),'partial');
  for(const id of ['E6','E7','E8','E10'])assert.equal(capabilityStatus(readerManifest,id),'unsupported');
  const malformed=structuredClone(readerManifest);
  malformed.capabilities.push({...malformed.capabilities[0]});
  assert.throws(()=>validateReaderManifest(malformed),/MANIFEST_INVALID/);
});
check('required versus optional unsupported capability',()=>{
  const baseCase=scenario('B00');
  const addition='\n## Capacità richieste\n| Capacità | Ambito | Necessaria |\n|---|---|---|\n| E6 | project | ';
  const required={...baseCase,docs:{...baseCase.docs,'README.md':baseCase.docs['README.md']+addition+'true |\n'}};
  const failed=run(required);ensure(failed,false);
  assert(failed.diagnostics.some(x=>x.code==='CAPABILITY_LIMIT'&&x.severity==='error'));
  const optional={...baseCase,docs:{...baseCase.docs,'README.md':baseCase.docs['README.md']+addition+'false |\n'}};
  const valid=run(optional);ensure(valid,true);
  assert(valid.diagnostics.some(x=>x.code==='CAPABILITY_LIMIT'&&x.severity==='warning'));
});
check('E9 many-to-many, no inferred state',()=>{
  const x=feature(scenario('J01'),{section:'Associazioni Issue',role:'issue_links',competence:'issue_links',cap:'E9'});
  const r=run(x);ensure(r,true);
  assert.equal(r.issues.length,2);
  assert.equal(r.issues[0].provider.key,r.issues[1].provider.key);
  assert.notEqual(r.issues[0].activity.key,r.issues[1].activity.key);
  assert.equal(r.records.get('demo:default:A').status,'completed');
  assert.equal(r.records.get('demo:default:B').status,'planned');
  assert.equal(r.records.size,4);
  assert.equal(r.issues[0].observation,'not_acquired');
});
check('E9 direct priority without task synthesis',()=>{
  const x=feature(scenario('B00'),{section:'Priorità Issue',role:'issue_priority',competence:'issue_priority',cap:'E9'});
  x.docs['roadmap.md']+='\n## Priorità Issue\n| Repository | Issue | Priorità | Ambito |\n|---|---|---|---|\n| Example/Repo | 8 | very_high | backlog |\n';
  const r=run(x);ensure(r,true);
  assert.equal(r.issuePriorities.length,1);assert.equal(r.issuePriorities[0].priority.value,'very_high');
  assert.equal(r.records.size,4);
  assert.equal(canonicalIssue('Example/Repo','8').key,'github:example/repo#8');
});
check('E2 relations preserve parallel scope and do not create prerequisites',()=>{
  const x=feature(scenario('B00'),{section:'Relazioni',role:'relations',competence:'relations',cap:'E2'});
  x.docs['roadmap.md']+='\n## Relazioni\n| ID | Sorgente | Predicato | Destinazione | Ambito |\n|---|---|---|---|---|\n| L1 | A | related_to | B | comparison |\n| L2 | B | related_to | A | reverse |\n| L3 | A | related_to | B | context |\n';
  const r=run(x);ensure(r,true);assert.equal(r.relations.length,3);
  assert.equal(r.records.get('demo:default:A').references.depends_on.length,0);
});
check('E2 consolidation cycle is structurally rejected',()=>{
  const x=feature(scenario('B00'),{section:'Relazioni',role:'relations',competence:'relations',cap:'E2'});
  x.docs['roadmap.md']+='\n## Relazioni\n| ID | Sorgente | Predicato | Destinazione |\n|---|---|---|---|\n| L1 | A | consolidates | B |\n| L2 | B | consolidates | A |\n';
  const r=run(x);ensure(r,false);
  assert(r.diagnostics.some(x=>x.code==='CONSOLIDATION_CYCLE'));
});
check('E5 exact independent revision',()=>{
  const x=feature(scenario('E01'),{section:'Revisioni',role:'revisions',competence:'revisions',cap:'E5'});
  const r=run(x);ensure(r,true);assert.equal(r.revisions.length,1);
  assert.match(r.revisions[0].revision.value,/@a{40}$/);
  assert.match(r.revisions[0].original,/@A{40}$/);
});
check('E4 grant explicitly superseded by revocation',()=>{
  const x=feature(scenario('P01'),{section:'Pronunce',role:'pronouncements',competence:'authorization',cap:'E4'});
  const r=run(x);ensure(r,true);
  assert.equal(r.pronouncements.length,2);
  assert.equal([...r.effectivePronouncements.values()][0].outcome,'revoked');
});
check('E3 OR-of-AND never grants authority',()=>{
  const x=feature(scenario('B00'),{section:'Condizioni',role:'conditions',competence:'dependencies',cap:'E3'});
  x.docs['roadmap.md']+='\n## Condizioni\n| ID | Attività | Passaggio | Gruppo | Oggetto | Predicato | Ambito | Revisione | Nota |\n|---|---|---|---|---|---|---|---|---|\n| C1 | B | start | G1 | A | completed | | | |\n| C2 | B | start | G2 | D | approved | | | |\n| C3 | B | publish | G1 | B | manual | | | Verify manually |\n';
  const r=run(x);ensure(r,true);
  assert.equal(r.conditionResults.get('demo:default:B').start,true);
  assert.equal(r.conditionResults.get('demo:default:B').publish,null);
  assert.equal(r.records.get('demo:default:B').status,'planned');
});
check('E2 inclusive dates with uncertain boundary remain unknown',()=>{
  const x=feature(scenario('B00'),{section:'Relazioni',role:'relations',competence:'relations',cap:'E2'});
  x.docs['roadmap.md']+='\n## Relazioni\n| ID | Sorgente | Predicato | Destinazione | Dal | Al |\n|---|---|---|---|---|---|\n| L1 | A | related_to | B | 2026-12-30 | |\n| L2 | A | related_to | B | 2026-12-29 | 2026-12-31 |\n| L3 | A | related_to | B | 2027-01-01 | |\n';
  const r=run(x);ensure(r,true);
  assert.deepEqual(r.relations.map(x=>x.effective),[null,true,false]);
});
check('E9 observed provider PR is not an Issue',()=>{
  const x=feature(scenario('J01'),{section:'Associazioni Issue',role:'issue_links',competence:'issue_links',cap:'E9'});
  const data={sha:x.sha,at:x.at,docs:x.docs,prs:[{number:7,title:'PR',repository:'example/repo'}],issues:[]};
  const r=interpretV02(data,x.project);ensure(r,true);
  assert.equal(r.issues[0].observation,'wrong_type');
  assert(r.diagnostics.some(d=>d.code==='ISSUE_TYPE_INVALID'));
});
check('private disclosure denied before projection',()=>{
  const x=scenario('B00');
  const r=interpretV02({sha:x.sha,docs:x.docs,at:x.at},{...x.project,accessClass:'private'});
  ensure(r,false);
  assert.equal(r.records.size,0);
  assert(r.diagnostics.some(d=>d.code==='DISCLOSURE_UNAUTHORIZED'&&d.severity==='critical'));
});
check('required E6 capability fails rather than falling back',()=>{
  const x=feature(scenario('B00'),{section:'Relazioni',role:'relations',competence:'relations',cap:'E6'});
  x.docs['roadmap.md']+='\n## Relazioni\n| ID | Sorgente | Predicato | Destinazione |\n|---|---|---|---|\n| L1 | A | related_to | B |\n';
  const r=run(x);ensure(r,false);
  assert(r.diagnostics.some(d=>d.code==='CAPABILITY_LIMIT'));
});
const base=scenario('B00');
const config={schemaVersion:1,id:'demo',repository:'example/demo',branch:'main',adapter:'pmds-v02',
  pmds02:{projectId:'demo',indexPath:'README.md',contractVersion:'0.2',profileId:'markdown-git',
  profileVersion:'1',allowedPaths:['README.md','roadmap.md','decisions.md','STATUS.md']}};
const read=async p=>({kind:'blob',content:base.docs[p],revision:base.sha,sizeBytes:Buffer.byteLength(base.docs[p])});
const data=await acquireV02Documents({sha:base.sha,project:config,read});
check('allowlisted single-SHA acquisition',()=>{assert.equal(Object.keys(data.docs).length,4);
  assert(Object.values(data.sourceResults).every(x=>x.revision===base.sha&&x.status==='acquired'));
  ensure(interpretV02({sha:base.sha,at:base.at,...data},{...config.pmds02,id:config.id}),true);
});
const denied={...config,pmds02:{...config.pmds02,allowedPaths:['README.md']}};
await assert.rejects(acquireV02Documents({sha:base.sha,project:denied,read}),/PATH_INVALID/);
checked++;process.stdout.write('PASS PMDS v0.2 out-of-allowlist denial\n');
check('common adapter projection and unchanged shared validation contract',()=>{
  const snapshot={sha:base.sha,at:base.at,...data,issues:[],prs:[]};
  const source=readFileSync(new URL('../core/model.js',import.meta.url),'utf8');
  const verified=runInNewContext(source+'\nvalidateSnapshot(snapshot,project);', {
    snapshot,project:{...config,sources:[{path:'README.md'}]},Map,Set});
  assert.equal(verified.sha,base.sha);
  const model=adaptV02(snapshot,config);
  assert.equal(model.mode,'pmds-v02');
  assert.equal(model.records.size,4);
  assert.deepEqual(model.fronts.map(x=>x.id),['demo:default:M','demo:default:B']);
  assert(model.fronts.every(x=>typeof x.status==='string'));
  assert.equal(model.aggregation,null);
  assert.equal(model.issueAssociations.length,0);
  assert.equal(model.records.get('demo:default:B').status,'planned');
  const checkedModel=runInNewContext(source+'\nvalidateModel(model);',{model,Map,Set});
  assert.equal(checkedModel.defaultSelection,'demo:default:M');
});
check('reader identity cannot reuse incompatible v0.2 cache',()=>{
  const snapshot={sha:base.sha,at:base.at,...data,issues:[],prs:[]};
  const source=readFileSync(new URL('../core/model.js',import.meta.url),'utf8');
  const wrong={...snapshot,identity:{...snapshot.identity,contractVersion:'0.1'}};
  assert.throws(()=>runInNewContext(source+'\nvalidateSnapshot(snapshot,project);',{
    snapshot:wrong,project:{...config,sources:[{path:'README.md'}]},Map,Set
  }),/Identità snapshot PMDS v0\.2 non valida/);
});
check('scope overlap, repeated permissions and out-of-root scopes rejected',()=>{
 for(const variant of ['overlap','duplicate','path']){
  const m=structuredClone(readerManifest),cap=m.capabilities[1];
  cap.acquisitionScope=[{path:'roadmap.md',namespace:'default',section:'Tasks',competence:'advancement'}];
  if(variant==='overlap')cap.access=['other'];
  if(variant==='duplicate')cap.use.push(cap.use[0]);
  if(variant==='path')cap.acquisitionScope[0].path='../other.md';
  assert.throws(()=>validateReaderManifest(m),/MANIFEST_INVALID/);
 }
});
check('E3/E4/E5 local revision identity, competent dimension and subject',()=>{
 const x=scenario('B00');
 x.docs['README.md']+='| revisions | [R](roadmap.md) | default | Revisioni | revisions |\n| pronouncements | [R](roadmap.md) | default | Pronunce | acceptance |\n| conditions | [R](roadmap.md) | default | Condizioni | dependencies |\n\n## Capacità richieste\n| Capacità | Ambito | Necessaria |\n|---|---|---|\n| E3 | project | true |\n| E4 | project | true |\n| E5 | project | true |\n';
 x.docs['roadmap.md']+='\n## Revisioni\n| ID | Oggetto | Revisione locale | Evidenza |\n|---|---|---|---|\n| R1 | A | release-10 | local |\n\n## Pronunce\n| ID | Oggetto | Dimensione | Ambito | Revisione | Esito | Autorità | Data |\n|---|---|---|---|---|---|---|---|\n| P | A | acceptance | all | R1 | accepted | Owner | 2026-12-30 |\n\n## Condizioni\n| ID | Attività | Passaggio | Gruppo | Oggetto | Predicato | Ambito | Revisione |\n|---|---|---|---|---|---|---|---|\n| C | B | start | g | A | accepted | all | default:R1 |\n';
 const r=run(x);ensure(r,true);assert.equal(r.conditionResults.get('demo:default:B').start,true);
 const wrong=structuredClone(x);wrong.docs['README.md']=wrong.docs['README.md'].replace('Pronunce | acceptance','Pronunce | authorization');
 ensure(run(wrong),false);
 x.docs['roadmap.md']=x.docs['roadmap.md'].replace('g | A | accepted','g | M | accepted');
 ensure(run(x),false);
});
check('unknown N0 AND true E3 does not become true',()=>{
 const x=feature(scenario('C06'),{section:'Condizioni',role:'conditions',cap:'E3',competence:'dependencies'});
 x.docs['roadmap.md']=x.docs['roadmap.md'].replace('M | A |','M | Missing |');
 const r=run(x);ensure(r,true);assert.equal(r.conditionResults.get('demo:default:B').start,null);
});
check('Evidenza on a task remains evidence and not an E4 field',()=>{
 const x=scenario('V12');
 x.docs['roadmap.md']=x.docs['roadmap.md'].replace('Proprietà locale','Evidenza').replace('---|---|---|---|---|---|---|---|---','---|---|---|---|---|---|---');
 const r=run(x);ensure(r,true);assert.equal(r.records.get('demo:default:A').raw.evidenced_by,'def');
});
process.stdout.write('PMDS v0.2 focused checks '+checked+'/'+checked+' PASS; full 110-case corpus not certified by this suite.\n');
