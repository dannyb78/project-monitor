import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {acquirePMDSDocuments} from '../core/pmds/acquire.mjs';
import {interpretPMDS} from '../core/pmds/interpreter.mjs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const sha='a'.repeat(40),next='b'.repeat(40);
const cfg={projectId:'example',sections:{roadmap:'Records',decisions:'Decisions',status:'Checkpoint'}};
const p={id:'example',name:'Example',repository:'example/public',branch:'main',adapter:'pmds',pmds:cfg,sources:[{id:'index',label:'Indice',path:'README.md'}]};
const index=`## Standard documentale
| Campo | Valore |
|---|---|
| Identificativo progetto | example |
| Standard | PMDS |
| Versione standard | 0.1 |
## Fonti ufficiali
| Ruolo | Documento | Namespace |
|---|---|---|
| Roadmap | [R](road.md) | default |
| Decisioni | [D](dec.md) | default |
| Stato operativo | [S](status.md) | default |
| Istruzioni | [I](optional.md) | default |
`;
const roadmap=`## Records
| ID | Titolo | Tipo | Stato | Genitore | Piano di dettaglio | Evidenza |
|---|---|---|---|---|---|---|
| M | Root | milestone | in_progress | — | [Plan](plans/next.md#records) | [E](https://other.invalid/private.md) |
`;
const docs={'README.md':index,'road.md':roadmap,'plans/next.md':'## Records\n### A – Task\n- Tipo: task\n- Stato: planned\n- Genitore: M\n','dec.md':'## Decisions\n| ID | Titolo | Tipo | Stato | Data | Autorità | Contenuto |\n|---|---|---|---|---|---|---|\n| D | Scelta | decision | approved | 2026-12-29 | Daniele | Test |','status.md':'## Checkpoint\n| Campo | Valore |\n|---|---|\n| Data | 2026-12-29 |\n| Baseline applicativa | main |\n| Prossimo punto di ripresa | A |'};
let currentDocs={...docs},head=sha,changeHead=false,headCount=0,failPath=null,failStatus=503;
const storageMap=new Map(),elements={},calls=[];
let now=Date.now();
class Clock extends Date{static now(){return now}}
const ctx=vm.createContext({console,Map,Set,Date:Clock,navigator:{locks:{request:async(n,o,fn)=>fn({name:n})}},AbortSignal,setInterval:()=>{},localStorage:{getItem:k=>storageMap.get(k)||null,setItem:(k,v)=>storageMap.set(k,v)},document:{getElementById:k=>elements[k]??=({innerHTML:'',textContent:'',disabled:false}),addEventListener(){},hidden:false},fetch:async(url,opts)=>{
 calls.push({url,method:opts.method,credentials:opts.credentials,redirect:opts.redirect});let data;
 if(url.includes('/commits/main'))data={sha:changeHead&&++headCount%2===0?sha:head,commit:{message:'fixture'}};
 else if(url.includes('/issues?')||url.includes('/pulls?'))data=[];
 else {const path=url.split('/'+head+'/')[1];if(path===failPath)return{ok:false,status:failStatus};if(!Object.hasOwn(currentDocs,path))return{ok:false,status:404};data=currentDocs[path]}
 return{ok:true,json:async()=>data,text:async()=>data};
},p,acquirePMDSDocuments,interpretPMDS});
const run=s=>vm.runInContext(s,ctx);
for(const f of ['core/storage.js','core/github.js','core/model.js','core/sync.js'])run(read(f));
// The test bridge deliberately has no project-specific logic or real UI.
run(`const $=id=>document.getElementById(id); const esc=s=>String(s); let mounted=null;
function mountModel(p,d,m){mounted={p,d,m}}
const adapter={acquireDocuments:acquirePMDSDocuments,interpret(d,p){
 const result=interpretPMDS(d,p.pmds);if(!result.valid)throw Error(result.diagnostics.map(x=>x.code).join(', '));
 const record={id:'A',name:'Task',state:result.records.get(p.id+':default:A').status,url:'https://github.com/'+p.repository+'/blob/'+d.sha+'/road.md'};
 return {records:new Map([['A',record]]),defaultSelection:'A',defaultGroup:'Test',groups:{Test:new Set(['A'])},children:{},nodes:[['A','Task','Attività',record.state,record.url,100,100]],warnings:result.diagnostics.filter(d=>d.severity==='warning').map(d=>d.code)};
}};
startSync(p,adapter,null)`);
await new Promise(r=>setImmediate(r));
assert.equal(elements.syncState.textContent,'Aggiornato da GitHub');
assert(elements.syncWarnings.textContent.includes('SOURCE_OPTIONAL_MISSING'));
assert(elements.diagSources.innerHTML.includes('plans/next.md'));
const original=run('mounted.d.sha'),cacheKey=run('storage.key(p)'),initial=storageMap.get(cacheKey);
assert.equal(original,sha);
assert(calls.every(c=>c.method==='GET'&&c.credentials==='omit'&&c.redirect==='error'));
const raws=calls.filter(c=>c.url.includes('raw.githubusercontent.com'));
assert.equal(raws.length,6);assert(raws.every(c=>c.url.includes('/'+sha+'/')&&c.url.includes('/example/public/')));
assert(!calls.some(c=>c.url.includes('other.invalid')));
assert.deepEqual(JSON.parse(initial).sourceResults['optional.md'],{revision:sha,status:'missing'});
assert.equal(run('mounted.m.records.get("A").state'),'planned');
// FT11 semantic invalidity: acquisition succeeds, snapshot unchanged.
head=next;currentDocs['plans/next.md']=docs['plans/next.md'].replace('planned','INVALID');
now+=60000;await run('refresh(true)');
assert.equal(run('mounted.d.sha'),sha);assert.equal(storageMap.get(cacheKey),initial);
assert(elements.syncWarnings.textContent.includes('STATUS_INVALID'));
assert(elements.syncMeta.textContent.includes('bbbbbbbb'));assert(elements.syncMeta.textContent.includes('aaaaaaaa'));
// HTTP required failure and head change leave cache untouched.
currentDocs={...docs};failPath='road.md';now+=60000;await run('refresh(true)');assert.equal(storageMap.get(cacheKey),initial);
failPath=null;head=next;changeHead=true;now+=60000;await run('refresh(true)');assert.equal(storageMap.get(cacheKey),initial);assert(elements.syncWarnings.textContent.includes('Branch cambiato'));
changeHead=false;head=next;now+=60000;await run('refresh(true)');assert.equal(run('mounted.d.sha'),next);assert.equal(JSON.parse(storageMap.get(cacheKey)).sha,next);
// Invalid cached source revision or wrong identity rejected; project keys isolated.
const saved=JSON.parse(storageMap.get(cacheKey));ctx.bad={...saved,identity:{...saved.identity,projectId:'other'}};
assert.throws(()=>run('validateSnapshot(bad,p)'),/Identità/);
ctx.bad={...saved,sourceResults:{...saved.sourceResults,'README.md':{revision:sha,status:'acquired'}}};
assert.throws(()=>run('validateSnapshot(bad,p)'),/Revisione/);
assert.notEqual(cacheKey,run("storage.key({...p,id:'other'})"));
assert.notEqual(cacheKey,run("storage.key({...p,branch:'dev'})"));
assert.notEqual(cacheKey,run("storage.key({...p,repository:'other/public'})"));
assert.notEqual(cacheKey,run("storage.key({...p,adapter:'other'})"));
// Optional 503 is not a successful acquisition; no snapshot yet => unavailable.
failPath='optional.md';failStatus=503;
storageMap.delete(cacheKey);storageMap.delete(cacheKey+':acquisition');
run('mounted=null;startSync(p,adapter,null)');
await new Promise(r=>setImmediate(r));assert(elements.syncState.textContent.startsWith('Nessuna fotografia disponibile'));assert(elements.syncWarnings.textContent.includes('HTTP 503'));assert.equal(run('mounted'),null);assert(!storageMap.has(cacheKey));
console.log('PASS PMDS sync: FT02/08/10/11; SHA pinning, optional 404, semantic/HTTP/head-change fallback, recovery and identity validation.');
