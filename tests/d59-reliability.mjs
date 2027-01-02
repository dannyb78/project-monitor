import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {mkdtemp,mkdir,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import * as cv from '../adapters/chords-viewer.mjs';
import {createPrivateProject} from '../local/private-project.mjs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const p=JSON.parse(read('projects/chords-viewer.json')), fixture=JSON.parse(read(p.snapshot));
const now=Date.parse('2027-01-02T00:00:00Z'),at=new Date(now).toISOString();
class Clock extends Date{static now(){return now}}
const mem=new Map(),elements={},events={};
const ctx=vm.createContext({Date:Clock,AbortSignal,Map,Set,p,fixture,adapter:{...cv,interpret(d,p){const m=cv.interpret(d,p);if(d.freshness)m.semantic.revision='b'.repeat(40);return m}},
 navigator:{locks:{request:async(n,o,fn)=>fn({name:n})}},
 localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},
 document:{hidden:true,addEventListener:(k,fn)=>events[k]=fn},
 setInterval:()=>{},addEventListener:(k,fn)=>events[k]=fn,
 fetch:async()=>{throw Error('offline synthetic')},
 $:k=>elements[k]??={innerHTML:'',textContent:'',disabled:false},esc:String});
const run=s=>vm.runInContext(s,ctx);
for(const f of ['core/storage.js','core/model.js','core/github.js','core/sync.js'])run(read(f));
const config=run('acquisitionConfig(p)'),key=run('storage.key(p)');
const stamp={config,headAt:at,documentsAt:at,issuesAt:at,prsAt:at};
const cached={...structuredClone(fixture),at,freshness:{...stamp,config:'other-config'}};
cached.docs[p.sources[0].path]+='\nD59 stale config marker';
mem.set(key,JSON.stringify(cached));
ctx.cached=cached;ctx.stamp=stamp;
run('let mounted=null;function mountModel(p,d){mounted=d};startSync(p,adapter,fixture)');
assert.equal(run('mounted.at'),fixture.at,'configuration mismatch accepted on cold start');
assert.equal(mem.get(key),JSON.stringify(cached),'invalid cache must not be overwritten on failed acquisition');
console.log('PASS D59 T09 cold start rejects configuration mismatch without destructively rewriting cache');
ctx.fetch=async url=>{
 let data=url.includes('/commits/')?{sha:fixture.sha}:url.includes('/issues?')?fixture.issues:url.includes('/pulls?')?fixture.prs:fixture.docs[url.split('/'+fixture.sha+'/')[1]];
 return {ok:true,json:async()=>data,text:async()=>data};
};
await run('refresh(true)');
assert.equal(run('mounted.at'),fixture.at,'wrong-revision model must not mount');
assert.equal(mem.get(key),JSON.stringify(cached));
assert.ok(elements.syncState.textContent.includes('non riuscito'));
console.log('PASS D59 T09 synchronization retains last valid snapshot on wrong semantic revision');
const root=await mkdtemp(join(tmpdir(),'d59-reliability-'));
try{
 const publicRoot=join(root,'public'),privateRoot=join(root,'private');
 await mkdir(publicRoot);await mkdir(privateRoot);
 const identity={projectId:'synthetic',repository:'example/private',branch:'main'},sources=['docs/a.md'];
 let clock=0,sha='a'.repeat(40),response='ok',calls=0;
 const options={publicRoot,privateRoot,identity,sources,token:'synthetic-token',now:()=>clock,validateCandidate:d=>{if(d.docs[sources[0]]!=='synthetic valid')throw Error('invalid semantic model')},fetcher:async url=>{
  calls++;if(response==='denied')return new Response('',{status:401});
  if(response==='offline')return new Response('',{status:503});
  return new Response(url.includes('/commits/')?JSON.stringify({sha}):/\/(issues|pulls)\?/.test(url)?'[]':'synthetic valid');
 }};
 const project=await createPrivateProject(options);
 assert.equal(await project.load(),null);
 const first=await project.refresh();assert.equal(first.updated,true);
 const path=join(privateRoot,'synthetic.snapshot.json'),original=await readFile(path,'utf8');
 // Replace a format-valid archive with different bytes while the service is running.
 const replacement=JSON.parse(original);replacement.docs[sources[0]]='synthetic altered';
 await writeFile(path,JSON.stringify(replacement));
 assert.equal((await project.load()).docs[sources[0]],'synthetic valid','unvalidated archive exposed after authorization');
 clock+=60000;response='offline';
 const fallback=await project.refresh();
 assert.equal(fallback.updated,false);assert.equal(fallback.snapshot.docs[sources[0]],'synthetic valid');
 assert.equal(await readFile(path,'utf8'),JSON.stringify(replacement),'failed refresh must preserve archive bytes');
 first.snapshot.docs[sources[0]]='caller mutation';
 assert.equal((await project.load()).docs[sources[0]],'synthetic valid');
 // Session restart does not expose a stored archive until a new authorized refresh.
 const reopened=await createPrivateProject(options);assert.equal(await reopened.load(),null);
 response='ok';const startCalls=calls;const restarted=await reopened.refresh();
 assert.equal(restarted.updated,true);assert.equal(calls-startCalls,5,'restart must reacquire documents before authorizing bytes');
 assert.equal(restarted.snapshot.docs[sources[0]],'synthetic valid');
 await writeFile(path,JSON.stringify(replacement));
 clock+=60000;response='denied';const denied=await project.refresh();
 assert.equal(denied.denied,true);assert.equal(denied.snapshot,null);assert.equal(await project.load(),null);
 assert.equal(await readFile(path,'utf8'),JSON.stringify(replacement),'revocation must not delete archive');
 console.log('PASS D59 T09 private fallback bound to last validated bytes, restart and revocation without archive alteration');
}finally{await rm(root,{recursive:true,force:true})}
const valid={...structuredClone(fixture),identity:{projectId:p.id,repository:p.repository,branch:p.branch,adapter:p.adapter}};
ctx.valid=valid;
assert.equal(run('validateSnapshot(valid,p)'),valid);
ctx.duplicate={...valid,issues:[{number:1,title:'synthetic'},{number:1,title:'duplicate'}]};
assert.throws(()=>run('validateSnapshot(duplicate,p)'),/snapshot/);
ctx.incomplete={...valid,docs:{...valid.docs,[p.sources[0].path]:'## Checkpoint corrente\nSynthetic'},sourceResults:Object.fromEntries(p.sources.map(s=>[s.path,{revision:valid.sha,status:'acquired'}]))};
assert.throws(()=>run('validateSnapshot(incomplete,p)'),/Copertura/);
ctx.legacyExtra={...valid,docs:{...valid.docs,'other.md':'synthetic'}};
assert.throws(()=>run('validateSnapshot(legacyExtra,p)'),/Metadati/);
ctx.foreign={...valid,identity:{...valid.identity,projectId:'other'}};
assert.throws(()=>run('validateSnapshot(foreign,p)'),/Identità/);
ctx.privateDisguised={...valid,kind:'private-documents',issues:[],prs:[]};
assert.throws(()=>run('validateSnapshot(privateDisguised,p)'),/snapshot/);
const model=cv.interpret(fixture,p);ctx.model=model;
assert.equal(run('validateModel(model,p,fixture)'),model);
ctx.wrongModel={...model,semantic:{...model.semantic,projectId:'other'}};
assert.throws(()=>run('validateModel(wrongModel,p,fixture)'),/Identità|revisione/);
ctx.otherRevision={...fixture,sha:'a'.repeat(40)};
assert.throws(()=>run('validateModel(model,p,otherRevision)'),/revisione/);
ctx.badTotal={...model,semantic:{...model.semantic,structure:{...model.semantic.structure,total:{...model.semantic.structure.total,counts:{completed:999}}}}};
assert.throws(()=>run('validateModel(badTotal,p,fixture)'),/Conteggio/);
console.log('PASS D59 T09 public/private snapshot boundary, model revision and project scope, aggregate counts');
const haRoot=await mkdtemp(join(tmpdir(),'d59-ha-reliability-'));
try{
 const publicRoot=join(haRoot,'public'),privateRoot=join(haRoot,'private');await mkdir(publicRoot);await mkdir(privateRoot);
 const identity={projectId:'home-assistant',repository:'example/private-ha',branch:'main'},sources=['register.md'];
 const header='| ID | ID originali | Intervento | Responsabile | Priorità | Beneficio | Rischio | Impegno | Tipo | Nuovo HW | Stato | Dipendenze | Accettazione / note |';
 const register=['## Fase 1 — Prova',header,'| M01 | HA01-01 | Test | X01 | alta | - | - | - | - | - | completata | - | - |'].join('\n');
 let clock=0,sha='a'.repeat(40),doc=register;
 const project=await createPrivateProject({publicRoot,privateRoot,identity,sources,token:'synthetic',now:()=>clock,fetcher:async url=>new Response(url.includes('/commits/')?JSON.stringify({sha}):/\/(issues|pulls)\?/.test(url)?'[]':doc)});
 const good=await project.refresh();assert.equal(good.updated,true);
 const contents=await readFile(join(privateRoot,'home-assistant.snapshot.json'),'utf8');
 clock+=60000;sha='b'.repeat(40);doc='uninterpretable synthetic register';
 const bad=await project.refresh();assert.equal(bad.updated,false);assert.equal(bad.snapshot.sha,'a'.repeat(40));
 assert.equal(await readFile(join(privateRoot,'home-assistant.snapshot.json'),'utf8'),contents);
 clock+=60000;doc=register;
 assert.equal((await project.refresh()).updated,true);assert.equal((await project.load()).sha,sha);
 console.log('PASS D59 T09 actual HA adapter validates private candidates before persistence and preserves valid fallback');
}finally{await rm(haRoot,{recursive:true,force:true})}
