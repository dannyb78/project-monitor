import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import * as pmds from '../adapters/pmds.mjs';
import * as cv from '../adapters/chords-viewer.mjs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const json=p=>JSON.parse(read(p));
const cases=[['chords-viewer',cv,3],['project-monitor',pmds,6]];
for(const [id,adapter,docCount] of cases){
 const p=json('projects/'+id+'.json'),fixture=json(p.snapshot),calls=[],cache=new Map();
 let now=Date.parse('2026-12-29T12:00:00Z'),head=fixture.sha,fail=null,change=false,headCount=0,extraIssue=false;
 class Clock extends Date{static now(){return now}}
 const ctx=vm.createContext({Date:Clock,AbortSignal,Map,Set,p,adapter,fixture,localStorage:{getItem:k=>cache.get(k)??null,setItem:(k,v)=>cache.set(k,v)},fetch:async(url,opts)=>{
  calls.push({url,method:opts.method});let data;
  if(fail&&url.includes(fail))return {ok:false,status:503};
  if(url.includes('/commits/'))data={sha:change&&++headCount%2===0?'f'.repeat(40):head,commit:{message:'fixture'}};
  else if(url.includes('/issues?'))data=extraIssue?[...fixture.issues,{number:999,title:'Nuova issue'}]:fixture.issues;
  else if(url.includes('/pulls?'))data=fixture.prs;
  else {const path=url.split('/'+head+'/')[1];data=fixture.docs[path];if(!data)return {ok:false,status:404}}
  return {ok:true,json:async()=>data,text:async()=>data};
 }});
 const run=s=>vm.runInContext(s,ctx);
 for(const f of ['core/storage.js','core/model.js','core/github.js']) run(read(f));
 run('let reader=createGitHubReader(p,()=>{},adapter.acquireDocuments??null),saved=fixture;async function cycle(forceLists=false){const next=await reader.acquire(saved,{forceLists});validateSnapshot(next,p);validateModel(adapter.interpret(next,p));saved=next;return reader.stats()}');
 const old=await run('cycle()');
 assert.equal(old.rest,4);assert.equal(old.raw,docCount);
 assert.throws(()=>run("validateSnapshot({...saved,freshness:{...saved.freshness,issuesAt:'invalid'}},p)"),/Freschezza/);
 const start=run('saved.freshness.documentsAt');
 let rest=0,raw=0;
 for(let tick=1;tick<=12;tick++){
  now+=300000;
  if(tick===4)head='b'.repeat(40);if(tick===8)head='c'.repeat(40);
  if(tick===3)extraIssue=true;
  const before=run('saved.freshness.documentsAt'),stats=await run('cycle()');
  const changed=tick===4||tick===8;
  assert.equal(stats.rest,1+(changed?1:0)+(tick%3===0?2:0));
  assert.equal(stats.raw,changed?docCount:0);
  assert.equal(run('saved.freshness.headAt'),new Date(now).toISOString());
  if(!changed)assert.equal(run('saved.freshness.documentsAt'),before);
  if(tick===1)assert.equal(run('saved.freshness.issuesAt'),start);
  if(tick===3)assert(run('saved.issues.some(x=>x.number===999)'));
  if(id==='project-monitor')assert(run('Object.values(saved.sourceResults).every(x=>x.revision===saved.sha)'));
  rest+=stats.rest;raw+=stats.raw;
 }
 assert.equal(rest,22);assert.equal(raw,docCount*2);
 // Manual checks both lists even if fresh but reuses SHA-pinned documents.
 now+=60000;let stats=await run('cycle(true)');assert.equal(stats.rest,3);assert.equal(stats.raw,0);
 // Issue and PR freshness are checked separately, including persisted timestamps.
 now+=60000;run("saved={...saved,freshness:{...saved.freshness,issuesAt:new Date(Date.now()-900000).toISOString()}}");
 stats=await run('cycle()');assert.equal(stats.rest,2);assert.equal(stats.raw,0);
 // Failure after successful head acquisition leaves entire previous snapshot intact.
 const cached=run('JSON.stringify(saved)');fail='/pulls?';await assert.rejects(run('cycle(true)'),/HTTP 503/);assert.equal(run('JSON.stringify(saved)'),cached);fail=null;
 // Unstable head during new document acquisition is rejected.
 head='d'.repeat(40);change=true;await assert.rejects(run('cycle()'),/Branch cambiato/);assert.equal(run('JSON.stringify(saved)'),cached);change=false;
 // A changed acquisition configuration cannot reuse old documents even at same SHA.
 head='c'.repeat(40);run("saved={...saved,freshness:{...saved.freshness,config:'old config'}}");
 stats=await run('cycle()');assert.equal(stats.rest,4);assert.equal(stats.raw,docCount);
 assert(calls.every(c=>c.method==='GET'));
 console.log('PASS '+id+': hour 22 REST / '+raw+' Raw vs 48 REST / '+docCount*12+' Raw; independent freshness, manual, failure, revision and config isolation.');
}
