import assert from 'node:assert/strict';
import {mkdtemp,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import http from 'node:http';
import {createLocalServer} from '../local/server.mjs';
const root=await mkdtemp(join(tmpdir(),'pm-test-'));let server;
try {
 const publicRoot=join(root,'public'),privateRoot=join(root,'private');await mkdir(publicRoot);await mkdir(privateRoot);
 await assert.rejects(createLocalServer({publicRoot,privateRoot:publicRoot,port:0}));
 server=await createLocalServer({publicRoot,privateRoot,port:0});assert.equal(server.address().address,'127.0.0.1');
 const request=(path='/api/health',headers={},method='GET')=>new Promise((resolve,reject)=>{const q=http.request({hostname:'127.0.0.1',port:server.address().port,path,headers,method},r=>{r.resume();r.on('end',()=>resolve(r))});q.on('error',reject);q.end()});
 const ok=await request();assert.equal(ok.statusCode,200);assert.equal(ok.headers['cache-control'],'no-store');assert.equal(ok.headers['access-control-allow-origin'],undefined);
 for(const headers of [{host:'evil.test'},{origin:'https://evil.test'},{'sec-fetch-site':'cross-site'}])assert.equal((await request('/api/health',headers)).statusCode,403);
 assert.equal((await request('/api/health',{},'POST')).statusCode,405);assert.equal((await request('/api/health',{},'OPTIONS')).statusCode,405);assert.equal((await request('/private/snapshot.json')).statusCode,404);assert.equal((await request('/api/projects')).statusCode,403);assert.equal((await request('/api/projects/unknown/snapshot')).statusCode,403);assert.equal((await request('/api/projects/unknown/refresh',{},'POST')).statusCode,403);assert.equal((await request('/api/session',{},'POST')).statusCode,403);
 console.log('PASS local server: loopback, directory isolation, host/origin, methods, no CORS, no-store, closed routes');
} finally {if(server)await new Promise(r=>server.close(r));await rm(root,{recursive:true,force:true})}
