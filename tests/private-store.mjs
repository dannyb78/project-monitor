import assert from 'node:assert/strict';
import {mkdtemp,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createPrivateStore} from '../local/private-store.mjs';
import {createPrivateAcquirer} from '../local/private-snapshot.mjs';
const root=await mkdtemp(join(tmpdir(),'pm-private-'));
try{
 const publicRoot=join(root,'public'),privateRoot=join(root,'private');await mkdir(publicRoot);await mkdir(privateRoot);
 const identity={projectId:'synthetic',repository:'example/private',branch:'master'},sources=['docs/a.md'],sha='a'.repeat(40);
 const cfg={publicRoot,privateRoot,identity,sources},store=await createPrivateStore(cfg);
 const acquire=createPrivateAcquirer({...identity,sources,reader:{head:async()=>({sha}),document:async()=> 'synthetic'}});
 assert.equal(await store.load(),null);
 const first=await store.refresh(acquire);assert.equal(first.updated,true);
 const reopened=await createPrivateStore(cfg);assert.deepEqual(await reopened.load(),JSON.parse(JSON.stringify(first.snapshot)));
 const failed=await reopened.refresh(async()=>{throw Error('secret')});assert.equal(failed.updated,false);assert.deepEqual(failed.snapshot,await reopened.load());
 const invalid=await reopened.refresh(async()=>({...first.snapshot,sha:'bad'}));assert.equal(invalid.updated,false);assert.deepEqual(await reopened.load(),JSON.parse(JSON.stringify(first.snapshot)));
 const other=await createPrivateStore({...cfg,identity:{...identity,projectId:'other'}});assert.equal(await other.load(),null);
 await assert.rejects(createPrivateStore({...cfg,privateRoot:publicRoot}));
 const p=reopened.refresh(acquire);assert.equal(p,reopened.refresh(acquire));assert.equal((await p).updated,true);
 console.log('PASS private store: restart, replacement, fallback, isolation, concurrent refresh');
}finally{await rm(root,{recursive:true,force:true})}
