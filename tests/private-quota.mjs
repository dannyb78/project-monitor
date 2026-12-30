import assert from 'node:assert/strict';
import {createPrivateReader} from '../local/github-reader.mjs';
for(const status of [403,429,200]){
 let calls=0;
 const reader=createPrivateReader({repository:'example/private',branch:'master',sources:['docs/a.md'],token:'synthetic',fetcher:async()=>{calls++;return new Response(JSON.stringify({sha:'a'.repeat(40)}),{status,headers:status===200?{'x-ratelimit-remaining':'0'}:{'retry-after':'60'}})}});
 if(status===200)await reader.head();else await assert.rejects(reader.head(),new RegExp(String(status)));
 await assert.rejects(reader.head(),/Attesa/);assert.equal(calls,1);
}
console.log('PASS private quota: 403, 429, exhausted quota, deferred requests');
