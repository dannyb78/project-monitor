import assert from 'node:assert/strict';
import {mkdtemp,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createPrivateProject} from '../local/private-project.mjs';
const root=await mkdtemp(join(tmpdir(),'pm-semantic-'));
try{
 const publicRoot=join(root,'public'),privateRoot=join(root,'private');await mkdir(publicRoot);await mkdir(privateRoot);
 let now=0,sha='a'.repeat(40),calls=0,invalid=false;
 const p=await createPrivateProject({publicRoot,privateRoot,identity:{projectId:'synthetic',repository:'example/private',branch:'master'},sources:['docs/a.md'],token:'synthetic',now:()=>now,validateCandidate:d=>{if(invalid)throw Error('invalid model')},fetcher:async url=>{calls++;return new Response( /\/(issues|pulls)\?/.test(url)?'[]':url.includes('/commits/')?JSON.stringify({sha}):'synthetic')}});
 const a=p.refresh();assert.equal(a,p.refresh());assert.equal((await a).updated,true);assert.equal(calls,5);
 assert.equal((await p.refresh()).deferred,true);assert.equal(calls,5);
 now=60000;sha='b'.repeat(40);invalid=true;assert.equal((await p.refresh()).updated,false);assert.equal((await p.load()).sha,'a'.repeat(40));
 now=120000;invalid=false;assert.equal((await p.refresh()).updated,true);assert.equal((await p.load()).sha,sha);
 console.log('PASS private semantic fallback and shared cooldown');
}finally{await rm(root,{recursive:true,force:true})}
