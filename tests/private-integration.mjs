import assert from 'node:assert/strict';
import {mkdtemp,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createPrivateReader} from '../local/github-reader.mjs';
import {createPrivateAcquirer} from '../local/private-snapshot.mjs';
import {createPrivateStore} from '../local/private-store.mjs';
const root=await mkdtemp(join(tmpdir(),'pm-integration-'));
try{
 const publicRoot=join(root,'public'),privateRoot=join(root,'private');await mkdir(publicRoot);await mkdir(privateRoot);
 const identity={projectId:'synthetic',repository:'example/private',branch:'master'},sources=['docs/a.md','docs/b.md'];
 let sha='a'.repeat(40),calls=0,limited=false;
 const reader=createPrivateReader({...identity,sources,token:'synthetic',fetcher:async(url,options)=>{
  calls++;assert.equal(options.method,'GET');assert.equal(options.redirect,'error');
  assert.equal(new URL(url).origin,'https://api.github.com');
  if(limited)return new Response('',{status:429,headers:{'retry-after':'60'}});
  if(url.includes('/commits/'))return new Response(JSON.stringify({sha}));
  if(/\/(issues|pulls)\?/.test(url))return new Response('[]');
  assert.equal(new URL(url).searchParams.get('ref'),sha);return new Response('synthetic '+sha);
 }});
 const acquire=createPrivateAcquirer({...identity,sources,reader});
 const cfg={publicRoot,privateRoot,identity,sources},store=await createPrivateStore(cfg);
 const first=await store.refresh(acquire);assert.equal(first.updated,true);assert.equal(calls,6);
 const second=await store.refresh(acquire);assert.equal(second.updated,true);assert.equal(calls,9);
 sha='b'.repeat(40);const third=await store.refresh(acquire);assert.equal(third.updated,true);assert.equal(calls,15);
 limited=true;const failed=await store.refresh(acquire);assert.equal(failed.updated,false);assert.equal(calls,16);
 assert.equal((await store.refresh(acquire)).updated,false);assert.equal(calls,16);
 const reopened=await createPrivateStore(cfg);assert.deepEqual(await reopened.load(),JSON.parse(JSON.stringify(third.snapshot)));
 console.log('PASS private integration: acquisition, reuse, revision change, quota, persistent fallback');
}finally{await rm(root,{recursive:true,force:true})}
