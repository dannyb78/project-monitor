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
  if(m.semantic?.projectId!==metadata.id||m.semantic?.revision!==d.sha||m.semantic?.structure?.projectId!==metadata.id||m.semantic?.structure?.revision!==d.sha||!m.records.has(m.defaultSelection)||!m.activitySummary.total||m.edges.some(e=>!m.records.has(e[0])||!m.records.has(e[1]))||m.diagnostics.some(x=>x.code==='dependency_cycle'))throw Error('Modello privato non valido');
 }:()=>{});
 let pending=null,last=-Infinity,lastValid=null,denied=false;
 // A session only authorizes bytes validated and successfully persisted by
 // this service instance. Never return arbitrary later contents of the file.
 const visible=()=>!denied&&lastValid?structuredClone(lastValid):null;
 async function load(){return visible()}
 function refresh(){
  if(denied)return Promise.resolve({denied:true});
  if(pending)return pending;
  if(now()-last<60000)return load().then(snapshot=>({snapshot,updated:false,deferred:true}));
  last=now();
  pending=store.refresh(async previous=>{
   try{
    const d=await acquire(previous);
    await validate(d);
    return d;
   }catch(error){
    if(error.accessDenied){lastValid=null;denied=true}
    throw error;
   }
  },lastValid).then(result=>{
   if(result.updated&&!denied)lastValid=structuredClone(result.snapshot);
   return {...result,updated:result.updated&&!denied,denied,snapshot:visible()};
  }).catch(()=>({updated:false,denied,snapshot:visible(),error:'Aggiornamento privato non riuscito'})).finally(()=>{pending=null});
  return pending;
 }
 return Object.freeze({id:identity.projectId,metadata,load,refresh});
}
