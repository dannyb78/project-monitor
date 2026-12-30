import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createLocalServer} from '../local/server.mjs';
const root=await mkdtemp(join(tmpdir(),'pm-static-')),pub=join(root,'public'),priv=join(root,'private');
let server;
try{
 await mkdir(pub);await mkdir(priv);await writeFile(join(pub,'index.html'),'Synthetic');await writeFile(join(pub,'secret.txt'),'secret');
 server=await createLocalServer({publicRoot:pub,privateRoot:priv,port:0,serveStatic:true});
 const base='http://127.0.0.1:'+server.address().port;
 const r=await fetch(base+'/');assert.equal(r.status,200);assert.equal(await r.text(),'Synthetic');assert.ok(r.headers.get('content-security-policy').includes("script-src 'self'"));
 assert.ok(r.headers.get('content-security-policy').includes("style-src-attr 'unsafe-inline'"));assert.ok(r.headers.get('content-security-policy').includes("connect-src 'self' https://api.github.com https://raw.githubusercontent.com"));assert.equal((await fetch(base+'/?project=project-monitor')).status,200);
 for(const p of ['/?project=../secret','/?project=home-assistant&x=1','/secret.txt','/local/start.mjs','/docs/README.md','/index.html?x=1','/%69ndex.html'])assert.equal((await fetch(base+p)).status,404);
 console.log('PASS local static: explicit allowlist, CSP, private paths denied');
}finally{if(server)await new Promise(r=>server.close(r));await rm(root,{recursive:true,force:true})}
