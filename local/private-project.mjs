import {createPrivateReader} from './github-reader.mjs';
import {createPrivateAcquirer} from './private-snapshot.mjs';
import {createPrivateStore} from './private-store.mjs';
import {interpret} from '../adapters/home-assistant.mjs';
export async function createPrivateProject({publicRoot,privateRoot,identity,sources,token,fetcher,now=Date.now,validateCandidate}){
 const reader=createPrivateReader({...identity,sources,token,fetcher});
 const acquire=createPrivateAcquirer({...identity,sources,reader});
 const store=await createPrivateStore({publicRoot,privateRoot,identity,sources});
 const metadata={id:identity.projectId,repository:identity.repository,branch:identity.branch,sources:sources.map(path=>({path})),adapter:identity.projectId==='home-assistant'?'home-assistant':null};
 const validate=validateCandidate??(metadata.adapter==='home-assistant'?(d)=>{
  const m=interpret(d,metadata);
  if(!m.records.has(m.defaultSelection)||!m.activitySummary.total||m.edges.some(e=>!m.records.has(e[0])||!m.records.has(e[1]))||m.diagnostics.some(x=>x.code==='dependency_cycle'))throw Error('Modello privato non valido');
 }:()=>{});
 let pending=null,last=-Infinity;
 function refresh(){
  if(pending)return pending;
  if(now()-last<60000)return store.load().then(snapshot=>({snapshot,updated:false,deferred:true}));
  last=now();
  pending=store.refresh(async previous=>{const d=await acquire(previous);await validate(d);return d}).finally(()=>{pending=null});
  return pending;
 }
 return Object.freeze({id:identity.projectId,metadata,load:store.load,refresh});
}
