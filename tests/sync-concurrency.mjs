import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import * as pmds from '../adapters/pmds.mjs';
import * as cv from '../adapters/chords-viewer.mjs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const json=p=>JSON.parse(read(p));
const cases=[['chords-viewer',cv,5],['project-monitor',pmds,6]];
const mem=new Map(),calls=[];
let now=Date.parse('2026-12-29T12:00:00Z'),held=false,block=null,fail=false,quota=false;
const locks={request:async(n,o,fn)=>{
 assert.equal(n,'project-monitor:v1:sync-lock');assert.equal(o.ifAvailable,true);
 if(held)return fn(null);
 held=true;try{return await fn({name:n})}finally{held=false}
}};
class Clock extends Date{static now(){return now}}
const settle=()=>new Promise(r=>setImmediate(r));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function open(id,adapter,{native=true,unavailable=false,hidden=false}={}){
 const p=json('projects/'+id+'.json'),fixture=json(p.snapshot),elements={},events={},doc={hidden,addEventListener:(k,fn)=>events[k]=fn};
 let tick;
 const ctx=vm.createContext({Date:Clock,AbortSignal,Map,Set,p,adapter,fixture,
  navigator:native?{locks}:{},setTimeout,
  localStorage:{getItem:k=>{if(unavailable)throw Error('disabled');return mem.get(k)??null},setItem:(k,v)=>{if(unavailable)throw Error('disabled');mem.set(k,v)}},
  document:doc,setInterval:fn=>{tick=fn},addEventListener:(k,fn)=>events[k]=fn,
  fetch:async(url,opts)=>{
   calls.push({url,method:opts.method});assert(url.includes(p.repository));
   if(block&&url.includes('/commits/'))await block.promise;
   if(quota)return {ok:false,status:403,headers:{get:k=>k==='x-ratelimit-remaining'?'0':k==='x-ratelimit-reset'?String(now/1000+600):null},json:async()=>({message:'rate limit'})};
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
 return {run,elements,doc,tick:async()=>{await tick();await settle()},event:key=>events.storage({key}),key:run('storage.key(p)')};
}
function pause(){let resolve;const promise=new Promise(r=>resolve=r);block={promise,resolve}}
function release(){const b=block;block=null;b.resolve()}
function counts(from,rest,raw){const recent=calls.slice(from);assert.equal(recent.filter(x=>x.url.includes('api.github.com')).length,rest);assert.equal(recent.filter(x=>x.url.includes('raw.githubusercontent.com')).length,raw);assert(recent.every(x=>x.method==='GET'))}
for(const [id,adapter,raw] of cases){
 mem.clear();now+=3600000;
 const n=calls.length;pause();
 const a=open(id,adapter),b=open(id,adapter);await settle();
 counts(n,1,0);assert(b.elements.syncState.textContent.includes('altra scheda'));assert(held);
 release();await settle();counts(n,4,raw);assert(!held);
 b.event(b.key);assert.equal(b.run('JSON.stringify(mounted)'),mem.get(b.key));assert(b.elements.syncState.textContent.includes('aggiornata da altra scheda'));
 await b.tick();counts(n,4,raw);
 // Simultaneous expiry: exactly one SHA verification and one shared history entry.
 now+=300000;let from=calls.length;await Promise.all([a.tick(),b.tick()]);counts(from,1,0);
 await b.tick();counts(from,1,0);assert.equal(a.run('mounted.at'),b.run('mounted.at'));
 assert.equal(JSON.parse(mem.get(a.key+':log')).length,2);
 // Manual cooldown persists across tabs/reloads, including failed attempts.
 from=calls.length;await a.run('refresh(true)');counts(from,3,0);
 await b.run('refresh(true)');counts(from,3,0);assert(b.elements.syncState.textContent.includes('manuale limitato'));
 const c=open(id,adapter);await settle();await c.run('refresh(true)');counts(from,3,0);
 now+=59999;await c.run('refresh(true)');counts(from,3,0);
 now++;await c.run('refresh(true)');counts(from,6,0);
 // Reject older and corrupt updates. Do not mask the currently mounted valid snapshot.
 const saved=mem.get(c.key),before=c.run('JSON.stringify(mounted)');
 mem.set(c.key,JSON.stringify({...JSON.parse(saved),sha:'x'}));c.event(c.key);assert.equal(c.run('JSON.stringify(mounted)'),before);
 const older=JSON.parse(saved);older.at=new Date(now-1).toISOString();older.freshness=Object.fromEntries(Object.entries(older.freshness).map(([k,v])=>[k,k==='config'?v:new Date(Math.min(Date.parse(v),now-1)).toISOString()]));
 mem.set(c.key,JSON.stringify(older));c.event(c.key);assert.equal(c.run('JSON.stringify(mounted)'),before);
 mem.set(c.key,saved);
 // Auto failure shared between tabs: no retry until 5 minutes, including reload.
 now+=300000;from=calls.length;fail=true;await c.tick();counts(from,1,0);
 assert.equal(mem.get(c.key),saved);
 fail=false;await b.tick();counts(from,1,0);
 const d=open(id,adapter);await settle();counts(from,1,0);
 now+=299999;await d.tick();counts(from,1,0);
 now++;await d.tick();assert(calls.length>from);assert(!held);
 now+=60000;from=calls.length;fail=true;await d.run('refresh(true)');counts(from,1,0);fail=false;
 await b.run('refresh(true)');counts(from,1,0);assert(b.elements.syncState.textContent.includes('manuale limitato'));
 console.log('PASS '+id+': one cold acquisition and one expiry check, shared valid snapshot/log, 60s manual and 5min failure cooldowns, no invalid replacement.');
}
// Global lock: different projects serialize, then each retains independent cache.
// A quota learned by one tab must prevent the next project acquiring.
mem.clear();now+=3600000;let from=calls.length;pause();
const a=open(...cases[0]),b=open(...cases[1]);await settle();counts(from,1,0);
 release();await settle();counts(from,4,5);
 await b.tick();counts(from,8,11);assert.notEqual(a.key,b.key);
 now+=300000;from=calls.length;quota=true;await a.tick();counts(from,1,0);quota=false;
 await b.tick();counts(from,1,0);
 assert(JSON.parse(mem.get('project-monitor:v1:github-retry-at')).until>now);
// Fallback lease: contention, tab abandonment, loss of ownership, and disabled storage.
mem.clear();now+=3600000;from=calls.length;
const f=open(cases[0][0],cv,{native:false}),g=open(cases[0][0],cv,{native:false});
await sleep(140);counts(from,4,5);await g.tick();counts(from,4,5);
assert.equal(g.run('JSON.stringify(mounted)'),mem.get(g.key));
const key='project-monitor:v1:sync-lock';
now+=300000;mem.set(key,JSON.stringify({token:'abandoned',until:now+1000}));from=calls.length;await f.tick();counts(from,0,0);
now+=1000;await f.tick();counts(from,1,0);assert.equal(JSON.parse(mem.get(key)),null);
now+=300000;from=calls.length;pause();const inFlight=f.tick();await sleep(140);counts(from,1,0);
const valid=mem.get(f.key);mem.set(key,JSON.stringify({token:'new-owner',until:now+600000}));release();await inFlight;
assert.equal(mem.get(f.key),valid);assert.equal(JSON.parse(mem.get(key)).token,'new-owner');
from=calls.length;const unavailable=open(cases[1][0],pmds,{native:false,unavailable:true});await settle();counts(from,0,0);assert(unavailable.elements.syncState.textContent.includes('sospesa'));
console.log('PASS global lock, independent project cache, shared quota; fallback lease, expiry, ownership loss, unavailable storage.');
