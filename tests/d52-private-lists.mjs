import assert from 'node:assert/strict';
import {createPrivateReader} from '../local/github-reader.mjs';
const calls=[];
const reader=createPrivateReader({repository:'example/private',branch:'main',sources:['README.md'],token:'synthetic',fetcher:async(url,options)=>{
 calls.push(url);assert.equal(options.method,'GET');assert.equal(options.redirect,'error');
 const u=new URL(url),page=Number(u.searchParams.get('page'));
 const rows=u.pathname.endsWith('/issues')?(page===1?Array.from({length:100},(_,i)=>({number:i+1,title:'synthetic',...(i===0?{pull_request:{}}:{})})):[]):[{number:101,title:'synthetic PR',draft:true}];
 return new Response(JSON.stringify(rows),{status:200});
}});
assert.equal((await reader.issues()).length,99);
assert.deepEqual(await reader.prs(),[{number:101,title:'synthetic PR',draft:true}]);
assert.equal(calls.length,3);
const bad=createPrivateReader({repository:'example/private',branch:'main',sources:['README.md'],token:'synthetic',fetcher:async()=>new Response('{}',{status:403})});
await assert.rejects(bad.issues(),e=>e.accessDenied===true);
console.log('PASS D52 private lists');
