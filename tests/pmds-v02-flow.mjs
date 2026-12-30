import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import * as adapter from '../adapters/pmds-v02.mjs';
import * as legacy from '../adapters/chords-viewer.mjs';
import * as previous from '../adapters/pmds.mjs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const json=p=>JSON.parse(read(p));
const fixture=id=>json('docs/standards/pmds-v0.2/corpus/cases/'+id+'.json');
const base=fixture('B00'),docs=base.documents,paths=Object.keys(docs);
const p={schemaVersion:1,id:'demo',name:'Demo',repository:'example/demo',branch:'main',adapter:'pmds-v02',
 sources:[{id:'index',label:'Index',path:'README.md'}],snapshot:'projects/demo.snapshot.json',
 pmds02:{projectId:'demo',indexPath:'README.md',contractVersion:'0.2',profileId:'markdown-git',profileVersion:'1',allowedPaths:paths}};
const pm=json('projects/project-monitor.json'),cv=json('projects/chords-viewer.json');
const tree='c'.repeat(40),calls=[],cache=new Map(),elements={};
let sha=fixture('S01').events[0].sha,mode='ok',now=Date.now();
class Clock extends Date{static now(){return now}}
const ctx=vm.createContext({console,Map,Set,Date:Clock,AbortSignal,p,adapter,TextEncoder,TextDecoder,
 navigator:{locks:{request:async(n,o,fn)=>fn({name:n})}},setInterval(){},
 localStorage:{getItem:k=>cache.get(k)??null,setItem:(k,v)=>cache.set(k,v)},
 document:{getElementById:k=>elements[k]??=({innerHTML:'',textContent:'',focus(){},setSelectionRange(){}}),addEventListener(){},hidden:false},
 fetch:async(url,opts)=>{
  calls.push(url);assert.equal(opts.method,'GET');assert.equal(opts.credentials,'omit');assert.equal(opts.redirect,'error');
  const files=mode==='S01'?fixture(mode).documents:docs;
  let data;
  if(url.endsWith('/commits/main')){
   if(mode==='S06')return {ok:false,status:fixture(mode).events[1].status};
   data={sha,commit:{tree:{sha:tree}}};
  }else if(url.endsWith('/git/trees/'+tree+'?recursive=1')){
   data={sha:tree,truncated:mode==='truncated',tree:paths.filter(path=>mode!=='S02'||path!==fixture('S02').events[0].path)
    .map(path=>({path,type:'blob',mode:path==='roadmap.md'&&mode==='F03'?'120000':'100644',
      size:path==='roadmap.md'&&mode==='F04'?fixture('F04').events[0].sizeBytes:Buffer.byteLength(files[path])}))};
  }else if(/\/(issues|pulls)\?/.test(url))data=[];
  else{
   const prefix='https://raw.githubusercontent.com/'+p.repository+'/'+sha+'/';
   assert(url.startsWith(prefix));const path=url.slice(prefix.length);assert(paths.includes(path));data=files[path];
  }
  return {ok:true,json:async()=>data,text:async()=>data,arrayBuffer:async()=>new TextEncoder().encode(data).buffer};
 }});
const run=s=>vm.runInContext(s,ctx);
for(const f of ['ui/dashboard.js','core/storage.js','core/github.js','core/model.js','core/sync.js'])run(read(f));
run(read('core/bootstrap.js').replace(/boot\(\);\s*$/,''));
run('validProject(p,p.id);startSync(p,adapter,null)');
await new Promise(r=>setImmediate(r));
assert.equal(elements.syncState.textContent,'Aggiornato da GitHub',elements.syncWarnings.textContent);
const key=run('storage.key(p)'),good=cache.get(key);
assert.equal(calls.length,9);
assert.notEqual(key,run("storage.key({...p,pmds02:{...p.pmds02,requiredCapabilities:['E3']}})"));
assert.throws(()=>run("createGitHubReader({...p,privateLocal:true},undefined,adapter.acquireDocuments)"),/ACCESS_UNCERTAIN/);
assert.throws(()=>run("validProject({...p,adapter:'pmds'},p.id)"));
assert.equal(calls.length,9);
for(const [tab,phrase] of [['Grafo','Milestone'],['Roadmap','Primo'],['Backlog','GitHub'],['Pull request','GitHub'],['Fonti','Checkpoint documentato']]){
 run('switchTab('+JSON.stringify(tab)+')');assert(elements.view.innerHTML.includes(phrase),tab);
}
assert(elements.view.innerHTML.includes('roadmap.md'));
now+=61000;await run('refresh(true)');assert.equal(calls.length,12);
const saved=cache.get(key);
sha=base.sha;
for(mode of ['S01','S02','F03','F04','truncated','S06']){
 calls.length=0;now+=61000;await run('refresh(true)');
 assert.equal(cache.get(key),saved);assert.equal(run('snapshot.sha'),JSON.parse(good).sha);
 assert.match(elements.syncState.textContent,/Ultima fotografia valida/);
 if(['F03','F04','S02'].includes(mode))assert(!calls.some(x=>x.endsWith('/roadmap.md')));
 assert.match(elements.syncWarnings.textContent,new RegExp(({S01:'RECORD_INVALID',S02:'REQUIRED_SOURCE_UNAVAILABLE',F03:'PATH_INVALID',F04:'CAPABILITY_LIMIT',truncated:'CAPABILITY_LIMIT',S06:'503'})[mode]));
}
const wrong=JSON.parse(saved);wrong.identity.profileVersion=fixture('S04').events[0].profile.split('/')[1];
ctx.wrong=wrong;assert.throws(()=>run('validateSnapshot(wrong,p)'));
for(const [proj,a,d] of [[cv,legacy,json(cv.snapshot)],[pm,previous,json(pm.snapshot)],[p,adapter,JSON.parse(saved)],[cv,legacy,json(cv.snapshot)]]){
 Object.assign(ctx,{proj,d,a});run('mountModel(proj,d,validateModel(a.interpret(d,proj)))');
 assert.equal(run("records.has('demo:default:B')"),proj===p);
 assert.equal(elements.view.innerHTML.includes('demo:default:'),proj===p);
}
console.log('PASS v0.2 simulated GitHub, Git modes, quota cost, fallback S01/S02/S06, S04 cache rejection, five views, L05');
if(process.env.GITHUB_ACTIONS==='true')await import('./browser/pmds-v02.mjs');
// A01/A02 also exercise the existing local UI with a simulated authorized snapshot.
for(const id of ['A01','A02']){
 let callback,redirected=false,cleared=false,allowed=true;
 const events=fixture(id).events,fields={};
 const local=vm.createContext({
  window:{addEventListener(){}},location:{origin:'http://127.0.0.1:8765',replace(){redirected=true}},
  setInterval(){},document:{hidden:false,body:{replaceChildren(){cleared=true}},getElementById:k=>fields[k]??={},
    addEventListener(name,fn){if(name==='visibilitychange')callback=fn;}},
  validatePrivateSnapshot(){},validateModel:m=>m,adapter:{interpret(){return {warnings:[]}}},
  fetch:async path=>!allowed?new Response('{}',{status:403}):Response.json(path.endsWith('snapshot')?
   {snapshot:{sha,at:new Date().toISOString(),documentsAt:new Date().toISOString()}}:{projects:[]})
 });
 const evaluate=s=>vm.runInContext(s,local);
 evaluate(read('ui/dashboard.js'));
 evaluate('let refresh;mountModel=(p,d)=>{snapshot=d;records.set("private",{});nodes.push(["private"]);sourceList.push("private");aggregation={total:1}}');
 evaluate(read('core/private-ui.js').replace("await import('../adapters/home-assistant.mjs')","globalThis.adapter"));
 await evaluate("mountPrivateProject({id:'demo',sources:[]})");
 assert(evaluate('records.size===1&&snapshot!==null'));
 if(id==='A02'){local.document.hidden=events[0].hidden;await callback();local.document.hidden=events[2].hidden;}
 allowed=false;await callback();
 assert(cleared&&redirected&&evaluate('!snapshot&&!records.size&&!nodes.length&&!sourceList.length&&!aggregation'));
}
console.log('PASS A01/A02 local UI suppression after denial and tab return (synthetic)');
