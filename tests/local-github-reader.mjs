import assert from 'node:assert/strict';
import {createPrivateReader} from '../local/github-reader.mjs';
const sha='a'.repeat(40),token='synthetic-token',calls=[];
const config={repository:'example/private',branch:'master',sources:['docs/status.md'],token};
const reader=createPrivateReader({...config,fetcher:async(url,options)=>{calls.push({url,options});return new Response(url.includes('/commits/')?JSON.stringify({sha}):'synthetic document')}});
assert.deepEqual(await reader.head(),{sha});
assert.equal(await reader.document('docs/status.md',sha),'synthetic document');
assert.equal(calls[1].url,'https://api.github.com/repos/example/private/contents/docs/status.md?ref='+sha);
for(const c of calls){assert.equal(c.options.method,'GET');assert.equal(c.options.redirect,'error');assert.equal(c.options.headers.Authorization,'Bearer '+token)}
for(const path of ['../secret','docs/other.md','https://evil.test'])await assert.rejects(reader.document(path,sha),/non autorizzata/);
await assert.rejects(reader.document('docs/status.md','master'),/non autorizzata/);
assert.equal(calls.length,2);
assert.throws(()=>createPrivateReader({...config,token:''}));
assert.throws(()=>createPrivateReader({...config,repository:'evil.test/a/b'}));
assert.throws(()=>createPrivateReader({...config,sources:['../secret']}));
for(const status of [301,401,403,404,429,500]){
 const r=createPrivateReader({...config,fetcher:async()=>new Response(token,{status})});
 await assert.rejects(r.head(),e=>e.message==='GitHub HTTP '+status&&!e.message.includes(token));
}
const bad=createPrivateReader({...config,fetcher:async()=>{throw Error(token)}});
await assert.rejects(bad.head(),e=>e.message==='Errore trasporto GitHub');
const timeout=createPrivateReader({...config,fetcher:async()=>{throw Object.assign(Error(token),{name:'TimeoutError'})}});
await assert.rejects(timeout.head(),/Timeout GitHub/);
console.log('PASS private reader: allowlist, SHA, GET, redirect policy, sanitized errors');
