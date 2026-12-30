import assert from 'node:assert/strict';
import {mkdtemp,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createLocalServer} from '../local/server.mjs';
import {createPrivateProject} from '../local/private-project.mjs';
const root=await mkdtemp(join(tmpdir(),'pm-api-'));let server;
try{
 const publicRoot=join(root,'public'),privateRoot=join(root,'private');await mkdir(publicRoot);await mkdir(privateRoot);
 let calls=0;
 const project=await createPrivateProject({publicRoot,privateRoot,identity:{projectId:'synthetic',repository:'example/private',branch:'master'},sources:['docs/a.md'],token:'synthetic-token',fetcher:async(url)=>{calls++;return new Response(url.includes('/commits/')?JSON.stringify({sha:'a'.repeat(40)}):'synthetic document')}});
 server=await createLocalServer({publicRoot,privateRoot,port:0,projects:[project]});
 const origin='http://127.0.0.1:'+server.address().port,base=origin+'/api/projects/synthetic';
 assert.deepEqual(await (await fetch(origin+'/api/projects')).json(),{projects:[{id:'synthetic'}]});
 assert.equal((await fetch(base+'/snapshot')).status,404);
 assert.equal((await fetch(base+'/refresh',{method:'POST'})).status,403);
 assert.equal((await fetch(base+'/refresh',{method:'POST',headers:{Origin:'https://evil.test','X-PM-Local':'refresh'}})).status,403);
 assert.equal(calls,0);
 const response=await fetch(base+'/refresh',{method:'POST',headers:{Origin:origin,'X-PM-Local':'refresh'}});
 assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');assert.equal(response.headers.get('access-control-allow-origin'),null);
 const raw=await response.text();assert.ok(!raw.includes('synthetic-token'));assert.equal(JSON.parse(raw).updated,true);assert.equal(calls,3);
 assert.equal((await fetch(base+'/snapshot')).status,200);assert.equal((await fetch(origin+'/api/projects/other/snapshot')).status,404);
 console.log('PASS local private API: registry, snapshot, protected refresh, no token, closed routes');
}finally{if(server)await new Promise(resolve=>server.close(resolve));await rm(root,{recursive:true,force:true})}
