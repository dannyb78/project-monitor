import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const sha='a'.repeat(40),p={id:'one',repository:'example/one',branch:'main',adapter:'test',sources:[{id:'doc',path:'README.md'}]};
const other={...p,id:'two',repository:'example/two'};
const mem=new Map(),calls=[];
let now=Date.now(),scenario=null;
class Clock extends Date{static now(){return now}}
const context=vm.createContext({Date:Clock,AbortSignal,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},p,other,fetch:async(url,options)=>{
 calls.push({url,options});const raw=url.includes('raw.githubusercontent.com');
 if(scenario&&scenario.match(url)){if(scenario.network)throw TypeError('network');return {ok:false,status:scenario.status,headers:{get:k=>scenario.headers?.[k]??null},json:async()=>({message:scenario.message??''})}}
 return {ok:true,status:200,headers:{get:k=>raw?null:({'x-ratelimit-limit':'60','x-ratelimit-remaining':'51','x-ratelimit-used':'9','x-ratelimit-reset':String(Math.floor(now/1000)+3600)})[k]??null},json:async()=>url.includes('/commits/')?{sha,commit:{message:'test'}}:[],text:async()=>'document'};
}});
const run=s=>vm.runInContext(s,context);
run(read('core/storage.js'));run(read('core/github.js'));run('let r=createGitHubReader(p),o=createGitHubReader(other)');
await run('r.acquire()');assert.equal(run('r.stats().rest'),4);assert.equal(run('r.stats().raw'),1);assert.equal(run('r.stats().quota.remaining'),51);assert.equal(run('r.stats().failed'),0);
const head=url=>url.includes('/commits/');
const reset=()=>{mem.clear();scenario=null;run('r=createGitHubReader(p);o=createGitHubReader(other)');now+=3600000};
reset();scenario={match:head,status:403,headers:{'x-ratelimit-remaining':'0','x-ratelimit-reset':String(Math.floor(now/1000)+1200)}};await assert.rejects(run('r.acquire()'),/Quota primaria/);assert(run('o.waitUntil()')>=now+1199000);assert.equal(run('r.stats().rest'),1);assert.equal(run('r.stats().failed'),1);
reset();scenario={match:head,status:403,message:'You have exceeded a secondary rate limit',headers:{'retry-after':'120','x-ratelimit-remaining':'30','x-ratelimit-reset':String(Math.floor(now/1000)+3600)}};await assert.rejects(run('r.acquire()'),/Limite secondario/);assert.equal(run('o.waitUntil()'),now+120000);now+=121000;await assert.rejects(run('r.acquire()'),/Limite secondario/);assert.equal(run('o.waitUntil()'),now+120000);
reset();scenario={match:head,status:403,message:'Forbidden',headers:{'x-ratelimit-remaining':'40'}};await assert.rejects(run('r.acquire()'),/Accesso negato/);assert.equal(run('o.waitUntil()'),0);assert.equal(run('r.waitUntil()'),now+300000);
reset();scenario={match:head,status:403};await assert.rejects(run('r.acquire()'),/causa non determinata/);assert.equal(run('o.waitUntil()'),0);
reset();scenario={match:head,status:429,headers:{'retry-after':'90'}};await assert.rejects(run('r.acquire()'),/Limitazione REST non classificata/);assert.equal(run('o.waitUntil()'),now+90000);
reset();scenario={match:u=>u.includes('raw.githubusercontent.com'),status:403,headers:{'x-ratelimit-remaining':'0'}};await assert.rejects(run('r.acquire()'),/Raw/);assert.equal(run('o.waitUntil()'),0);
reset();scenario={match:head,network:true};await assert.rejects(run('r.acquire()'),/rete o CORS/);assert.equal(run('r.stats().failed'),1);assert.equal(run('r.stats().quota'),null);
reset();mem.set(run('storage.quotaKey'),JSON.stringify(now+10000));const n=calls.length;await assert.rejects(run('r.acquire()'),/Attesa prudenziale/);assert.equal(calls.length,n);assert.equal(run('r.stats().rest'),0);
assert(calls.every(c=>c.options.method==='GET'&&c.options.credentials==='omit'));
console.log('PASS C1: metrics, quota, primary/secondary, 403 unknown/denied/Raw, 429, network, legacy gate and project isolation.');
// Integration: a deferred attempt logs zero requests and preserves data.
reset();
const elements={};
Object.assign(context,{console,Map,Set,navigator:{locks:{request:async(n,o,fn)=>fn({name:n})}},setInterval:()=>{},document:{getElementById:k=>elements[k]??={innerHTML:'',textContent:'',disabled:false},addEventListener(){},hidden:false}});
run(read('core/model.js'));run(read('core/sync.js'));
run(`const $=id=>document.getElementById(id);const esc=s=>String(s);let mounted=null;
function mountModel(p,d,m){mounted=d}
const model={records:new Map([['A',{id:'A',name:'A',state:'In corso',url:'https://github.com/example/one'}]]),defaultSelection:'A',defaultGroup:'Test',groups:{Test:new Set(['A'])},children:{},nodes:[['A','A','Task','In corso','https://github.com/example/one',1,1]],warnings:[]};
const adapter={interpret(){return model}};
startSync(p,adapter,null)`);
await new Promise(r=>setImmediate(r));
assert.equal(elements.syncState.textContent,'Aggiornato da GitHub');
assert(elements.diagMeta.textContent.includes('REST 4 · Raw 1'));
assert(elements.diagMeta.textContent.includes('residua 51/60'));
assert(elements.syncMeta.textContent.includes('SHA verificato:'));assert(elements.syncMeta.textContent.includes('Documenti acquisiti:'));assert(elements.syncMeta.textContent.includes('Issue:'));assert(elements.syncMeta.textContent.includes('PR:'));
const snapshot=run('mounted.at');
scenario={match:head,status:403,headers:{'x-ratelimit-remaining':'0','x-ratelimit-reset':String(Math.floor(now/1000)+1200)}};
await run('refresh(true)');assert.equal(run('mounted.at'),snapshot);
const before=calls.length;await run('refresh(true)');assert.equal(calls.length,before);
const log=JSON.parse(mem.get(run("storage.key(p)+':log'")));
assert.equal(log[0].stats.rest,0);assert(log[0].result.startsWith('Differita: Quota primaria'));
assert.equal(log[1].stats.rest,1);assert.equal(log[1].stats.quota.remaining,0);
assert(elements.diagMeta.textContent.includes('residua 0/'));
console.log('PASS C1 sync: diagnostic display, persisted counters, deferred attempt, fallback.');
