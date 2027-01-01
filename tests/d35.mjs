import assert from 'node:assert/strict';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createLocalServer} from '../local/server.mjs';
import {createLocalSession} from '../local/session.mjs';
import {createPrivateProject} from '../local/private-project.mjs';

const publicRoot=fileURLToPath(new URL('../',import.meta.url));
const privateRoot=await mkdtemp(join(tmpdir(),'d35-'));
const opts={publicRoot,privateRoot,serveStatic:true,port:0};
let server;
try{
 assert.doesNotMatch(await readFile(join(publicRoot,'index.html'),'utf8'),/private-ui\.js/);
 for(const action of ['snapshot','refresh']){
  const session=createLocalSession();
  const cookie='pm_session='+session.exchange(session.code);
  const revoke=async()=>{session.revoke();return {snapshot:'confidential'}};
  server=await createLocalServer({...opts,session,projects:[{id:'sample',load:revoke,refresh:revoke}]});
  const origin='http://127.0.0.1:'+server.address().port;
  assert.match(await (await fetch(origin)).text(),/private-ui\.js.*bootstrap\.js/);
  const r=await fetch(origin+'/api/projects/sample/'+action,{
   method:action==='refresh'?'POST':'GET',headers:{cookie,origin,'X-PM-Local':'refresh'}});
  assert.equal(r.status,403);
  assert.doesNotMatch(await r.text(),/confidential/);
  await new Promise(resolve=>server.close(resolve));
  server=null;
 }
 for(const status of [401,403,404,429]){
  let time=0;
  const cfg={publicRoot,privateRoot,identity:{projectId:'test',repository:'example/test',branch:'main'},
   sources:['test.md'],token:'synthetic',now:()=>time,
   fetcher:async url=>time?new Response('',{status}):new Response( /\/(issues|pulls)\?/.test(url)?'[]':url.includes('/commits/')?JSON.stringify({sha:'a'.repeat(40)}):'Synthetic')};
  const project=await createPrivateProject(cfg);
  assert.equal(await project.load(),null);
  assert.ok((await project.refresh()).updated);
  time=60000;
  const result=await project.refresh();
  assert.equal(Boolean(result.snapshot),status===429);
  assert.equal(Boolean(await project.load()),status===429);
  assert.equal(Boolean(result.denied),status!==429);
 }
 for(const endpoint of ['issues','pulls']){
  let time=0;
  const project=await createPrivateProject({publicRoot,privateRoot,identity:{projectId:'list-denial-'+endpoint,repository:'example/test',branch:'main'},sources:['test.md'],token:'synthetic',now:()=>time,fetcher:async url=>{
   if(time&&url.includes('/'+endpoint+'?'))return new Response('',{status:403});
   return new Response(/\/(issues|pulls)\?/.test(url)?'[]':url.includes('/commits/')?JSON.stringify({sha:'a'.repeat(40)}):'Synthetic');
  }});
  assert.ok((await project.refresh()).updated);
  time=60000;
  const result=await project.refresh();
  assert.equal(result.denied,true);assert.equal(result.snapshot,null);assert.equal(await project.load(),null);
 }
 console.log('PASS D52 denial during list acquisition');
 console.log('PASS D35 local HTML, in-flight revocation, restart, permission loss and quota');
}finally{
 server?.close();
 await rm(privateRoot,{recursive:true,force:true});
}

import vm from 'node:vm';
import * as adapter from '../adapters/home-assistant.mjs';
let cleared=false,redirected=false,check,requests=0;
const elements={};
const ctx=vm.createContext({
 adapter,window:{addEventListener(){}},setInterval(fn){check=fn},
 location:{origin:'https://example.test',replace(){redirected=true}},
 document:{hidden:false,body:{replaceChildren(){cleared=true}},addEventListener(){},
  getElementById:id=>elements[id]??={}},
 fetch:async()=>{requests++;return new Response('{}',{status:403})}
});
const run=code=>vm.runInContext(code,ctx);
for(const file of ['ui/dashboard.js','core/sync.js','core/private-ui.js']){
 const code=await readFile(join(publicRoot,file),'utf8');
 run(code.replace("await import('../adapters/home-assistant.mjs')","globalThis.adapter"));
}
await run('discoverPrivateProjects()');
assert.equal(requests,0);
await run("snapshot={};records.set('test',{});mountPrivateProject({id:'sample'})");
assert.ok(cleared&&redirected);
assert.ok(run('snapshot===null&&records.size===0'));
console.log('PASS D35 public discovery disabled and private UI cleared on denial');
