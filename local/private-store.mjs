import {realpath,stat,readFile,open,rename,unlink} from 'node:fs/promises';
import {join,relative,isAbsolute,sep} from 'node:path';
import {randomUUID} from 'node:crypto';
function validPrivateLists(s){
 return ['issues','prs'].every(k=>{
  const status=s.availability?.[k], stamp=k+'At';
  if(status==='not_acquired')return !Object.hasOwn(s,k)&&!Object.hasOwn(s,stamp);
  if(status!=='acquired'||!Array.isArray(s[k])||!Number.isFinite(Date.parse(s[stamp]))||Date.parse(s[stamp])>Date.parse(s.at))return false;
  const seen=new Set();
  return s[k].every(row=>{
   if(!Number.isSafeInteger(row?.number)||row.number<1||seen.has(row.number)||typeof row.title!=='string'||(k==='prs'&&typeof row.draft!=='boolean'))return false;
   if(Object.keys(row).some(key=>!['number','title',...(k==='prs'?['draft']:[])].includes(key)))return false;
   seen.add(row.number);return true;
  });
 });
}
export async function createPrivateStore({publicRoot,privateRoot,identity,sources}){
 const pub=await realpath(publicRoot),root=await realpath(privateRoot);
 const inside=(a,b)=>{const r=relative(a,b);return r===''||(!isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+sep))};
 if(inside(pub,root)||inside(root,pub)||!(await stat(root)).isDirectory())throw Error('Archivio non isolato');
 if(!/^[a-z0-9][a-z0-9-]*$/.test(identity.projectId))throw Error('ID non valido');
 const expected={projectId:identity.projectId,repository:identity.repository,branch:identity.branch},paths=[...sources],config=JSON.stringify([1,expected,paths]),file=join(root,expected.projectId+'.snapshot.json');
 function validate(s){
  if(s?.schemaVersion!==1||s.kind!=='private-documents'||s.config!==config||!Object.entries(expected).every(([k,v])=>s.identity?.[k]===v)||!/^[a-f0-9]{40}$/.test(s.sha)||!Number.isFinite(Date.parse(s.at))||!Number.isFinite(Date.parse(s.documentsAt))||Date.parse(s.documentsAt)>Date.parse(s.at)||!validPrivateLists(s)||Object.keys(s.docs??{}).length!==paths.length||Object.keys(s.sourceResults??{}).length!==paths.length||!paths.every(p=>typeof s.docs?.[p]==='string'&&s.docs[p].trim()&&s.sourceResults?.[p]?.revision===s.sha&&s.sourceResults[p].status==='acquired'))throw Error('Snapshot privato non valido');
  return s;
 }
 async function load(){let raw;try{raw=await readFile(file,'utf8')}catch(e){if(e.code==='ENOENT')return null;throw Error('Lettura archivio non riuscita')}try{return validate(JSON.parse(raw))}catch{throw Error('Snapshot privato non valido')}}
 async function save(s){validate(s);const tmp=file+'.'+randomUUID()+'.tmp';let h;try{h=await open(tmp,'wx',0o600);await h.writeFile(JSON.stringify(s));await h.sync();await h.close();h=null;await rename(tmp,file)}catch{if(h)await h.close().catch(()=>{});await unlink(tmp).catch(()=>{});throw Error('Persistenza privata non riuscita')}return s}
 let pending=null;
 // The caller may supply an already validated in-memory prior. This keeps
 // a newly altered or unreadable archive out of the refresh/fallback path.
 function refresh(acquire,prior=undefined){if(pending)return pending;pending=(async()=>{const previous=prior===undefined?await load():prior===null?null:validate(prior);try{return {snapshot:await save(await acquire(previous)),updated:true}}catch{return {snapshot:previous,updated:false,error:'Aggiornamento privato non riuscito'}}})().finally(()=>{pending=null});return pending}
 return {load,refresh};
}
