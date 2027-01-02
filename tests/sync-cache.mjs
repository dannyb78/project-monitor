import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import * as pmds from '../adapters/pmds.mjs';
import * as cv from '../adapters/chords-viewer.mjs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const json=p=>JSON.parse(read(p));
const cases=[['chords-viewer',cv,5],['project-monitor',pmds,6]];
const mem=new Map(),calls=[];
let now=Date.parse('2026-12-29T12:00:00Z'),fail=false;
class Clock extends Date{static now(){return now}}
const settle=()=>new Promise(r=>setImmediate(r));
async function open(id,adapter,{hidden=false,changeConfig=false}={}){
 const p=json('projects/'+id+'.json'),fixture=json(p.snapshot);
 if(changeConfig)p.sources[0].label+=' modified';
 const elements={},events={},doc={hidden,addEventListener:(k,fn)=>events[k]=fn};
 let tick;
 const ctx=vm.createContext({Date:Clock,AbortSignal,Map,Set,p,adapter,fixture,navigator:{locks:{request:async(n,o,fn)=>fn({name:n})}},
  localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},
  document:doc,setInterval:(fn,ms)=>{assert.equal(ms,15000);tick=fn},
  fetch:async(url,opts)=>{
   calls.push({url,method:opts.method});assert(url.includes(p.repository));
   if(fail)return {ok:false,status:503};
   let data;
   if(url.includes('/commits/'))data={sha:fixture.sha,commit:{message:'fixture'}};
   else if(url.includes('/issues?'))data=fixture.issues;
   else if(url.includes('/pulls?'))data=fixture.prs;
   else{data=fixture.docs[url.split('/'+fixture.sha+'/')[1]];if(!data)return {ok:false,status:404}}
   return{ok:true,json:async()=>data,text:async()=>data};
  },
  $:k=>elements[k]??={innerHTML:'',textContent:'',disabled:false},esc:String,
 });
 const run=s=>vm.runInContext(s,ctx);
 for(const f of ['core/storage.js','core/model.js','core/github.js','core/sync.js'])run(read(f));
 run('let mounted=null;function mountModel(p,d){mounted=d};startSync(p,adapter,fixture)');
 await settle();
 return {run,elements,doc,tick:async()=>{await tick();await settle()},visible:async()=>{doc.hidden=false;await events.visibilitychange();await settle()},key:run('storage.key(p)')};
}
function counted(from,rest,raw){const recent=calls.slice(from);assert.equal(recent.filter(x=>x.url.includes('api.github.com')).length,rest);assert.equal(recent.filter(x=>x.url.includes('raw.githubusercontent.com')).length,raw);assert(recent.every(x=>x.method==='GET'))}
const original=new Map();
for(const [id,adapter,raw] of cases){
 const n=calls.length,page=await open(id,adapter);counted(n,4,raw);
 original.set(id,{key:page.key,data:mem.get(page.key),log:mem.get(page.key+':log'),acq:mem.get(page.key+':acquisition')});
}
now+=60000;
// Actual new page context on each switch, shared storage only.
for(const [id,adapter] of [cases[0],cases[1],cases[0]]){
 const n=calls.length,page=await open(id,adapter),saved=original.get(id);
 counted(n,0,0);assert(page.elements.syncState.textContent.includes('Cache recente'));
 assert.equal(page.run('JSON.stringify(mounted)'),saved.data);
 assert.equal(mem.get(page.key+':log'),saved.log);assert.equal(mem.get(page.key+':acquisition'),saved.acq);
}
for(const [id,adapter,raw] of cases){
 const saved=original.get(id),start=Date.parse(JSON.parse(saved.data).at);
 now=start+299000;let n=calls.length,page=await open(id,adapter);counted(n,0,0);
 await page.tick();counted(n,0,0);now+=1000;await page.tick();counted(n,1,0);
 assert.equal(page.run('mounted.freshness.headAt'),new Date(now).toISOString());
 // A single expired list is sufficient even with fresh head and other list.
 const d=JSON.parse(mem.get(page.key));d.freshness.issuesAt=new Date(now-900000).toISOString();mem.set(page.key,JSON.stringify(d));
 n=calls.length;page=await open(id,adapter);counted(n,2,0);
 assert.equal(page.run('mounted.freshness.prsAt'),d.freshness.prsAt);
 // Manual checks both lists even with fresh cache.
 n=calls.length;await page.run('refresh(true)');counted(n,3,0);
 // Hidden opening with stale data waits until visible.
 now+=300000;n=calls.length;page=await open(id,adapter,{hidden:true});await page.tick();counted(n,0,0);
 await page.visible();counted(n,1,0);
 // Error retains snapshot; 15-second ticks must not retry on every tick.
 now+=300000;const before=mem.get(page.key);fail=true;n=calls.length;await page.tick();counted(n,1,0);
 assert.equal(mem.get(page.key),before);assert(page.elements.syncState.textContent.includes('non riuscito'));
 fail=false;now+=15000;await page.tick();counted(n,1,0);now+=285000;await page.tick();counted(n,4,0);
 // Expired snapshot + active quota: no network or new log on repeated ticks.
 now+=300000;mem.set('project-monitor:v1:github-retry-at',JSON.stringify(now+60000));n=calls.length;
 page=await open(id,adapter);counted(n,0,0);assert(page.elements.syncState.textContent.includes('Attesa GitHub'));
 const log=mem.get(page.key+':log');now+=15000;await page.tick();counted(n,0,0);assert.equal(mem.get(page.key+':log'),log);
 now+=45000;await page.tick();assert(calls.length>n);mem.delete('project-monitor:v1:github-retry-at');
 // Configuration change, future timestamp, legacy metadata and corrupt cache.
 n=calls.length;page=await open(id,adapter,{changeConfig:true});counted(n,4,raw);
 n=calls.length;page=await open(id,adapter);counted(n,4,raw);
 const fresh=JSON.parse(mem.get(page.key));
 const future={...fresh,at:new Date(now+3600000).toISOString()};
 mem.set(page.key,JSON.stringify(future));n=calls.length;await open(id,adapter);counted(n,4,raw);
 const legacy={...fresh};delete legacy.freshness;mem.set(page.key,JSON.stringify(legacy));n=calls.length;await open(id,adapter);counted(n,4,raw);
 mem.set(page.key,JSON.stringify({...fresh,sha:'invalid'}));n=calls.length;page=await open(id,adapter);counted(n,4,raw);
 assert.equal(page.run('mounted.sha'),fresh.sha);
 console.log('PASS '+id+': fresh switching 0 REST/0 Raw; expiry, manual, hidden, failure backoff, gate, config, clock, legacy and corrupt cache.');
}
