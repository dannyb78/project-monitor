import {syntheticRuntime} from './synthetic.mjs';
import {createPrivateReader} from '../local/github-reader.mjs';
import {createPrivateAcquirer} from '../local/private-snapshot.mjs';
import {interpret} from '../adapters/home-assistant.mjs';

export const remoteHeaders={
 'Cache-Control':'private, no-store, max-age=0',
 'CDN-Cache-Control':'no-store',
 'Vercel-CDN-Cache-Control':'no-store',
 'Pragma':'no-cache',
 'Referrer-Policy':'no-referrer',
 'X-Content-Type-Options':'nosniff',
 'Cross-Origin-Resource-Policy':'same-origin',
 'Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'",
 'Vary':'Cookie',
 'X-Robots-Tag':'noindex, nofollow, noarchive'
};
const response=(status,body)=>({status,body,headers:remoteHeaders});
function config(env){
 const raw=env.PM_REMOTE_CONFIG_JSON,token=env.PM_GITHUB_READ_TOKEN;
 if(typeof raw!=='string'||raw.length>16384||typeof token!=='string'||!token.trim()||/[\r\n]/.test(token))throw Error('Missing configuration');
 let c;try{c=JSON.parse(raw)}catch{throw Error('Invalid JSON')}
 if(c?.schemaVersion!==1||!Array.isArray(c.projects)||c.projects.length!==1)throw Error('Invalid projects');
 const p=c.projects[0],source=/^[\w.-]+(?:\/[\w.-]+)*$/;
 if(!p||Object.keys(p).some(k=>!['projectId','repository','branch','sources'].includes(k))||p.projectId!=='home-assistant'||!/^[\w.-]+\/[\w.-]+$/.test(p.repository)||p.repository.split('/').some(s=>s==='.'||s==='..')||typeof p.branch!=='string'||!p.branch.trim()||p.branch.length>128||!Array.isArray(p.sources)||p.sources.length<3||p.sources.length>16||new Set(p.sources).size!==p.sources.length||!p.sources.every(s=>typeof s==='string'&&source.test(s)&&!s.split('/').some(x=>x==='.'||x==='..')))throw Error('Invalid project');
 if(!['knowledge/10_registro_interventi.md','knowledge/11_governo.md','knowledge/12_decisioni.md'].every(s=>p.sources.includes(s)))throw Error('Missing E06 sources');
 return {project:p,token};
}
export async function remoteRequest({method,url,headers={},env={},fetcher=globalThis.fetch}){
 let route;
 try{route=new URL(url,'https://remote.invalid')}catch{return response(404,{error:'Risorsa non disponibile'})}
 if(route.pathname!=='/api/remote'||route.hash||route.searchParams.size!==new Set(route.searchParams.keys()).size)return response(404,{error:'Risorsa non disponibile'});
 const op=route.searchParams.get('op'),id=route.searchParams.get('id');
 if(!((method==='GET'&&op==='projects'&&route.searchParams.size===1)||(method==='POST'&&op==='refresh'&&route.searchParams.size===2&&id)))return response(404,{error:'Risorsa non disponibile'});
 if(op==='refresh'){
  if(!headers.host||headers.origin!=='https://'+headers.host||!['same-origin','none',undefined].includes(headers['sec-fetch-site'])||headers['x-pm-remote']!=='refresh'||headers['transfer-encoding']||Number(headers['content-length']||0)!==0||headers['content-type'])return response(403,{error:'Accesso negato'});
 }else if(headers.origin&&headers.origin!=='https://'+headers.host)return response(403,{error:'Accesso negato'});
 let cfg,synthetic;try{const runtime=syntheticRuntime(env,fetcher);cfg=config(runtime.env);fetcher=runtime.fetcher;synthetic=runtime.synthetic}catch{return response(503,{error:'Configurazione privata non disponibile'})}
 const p=cfg.project;
 if(op==='projects')return response(200,{projects:[{id:p.projectId,name:synthetic?'Home Assistant — COLLAUDO SINTETICO':'Home Assistant',...(synthetic?{synthetic:true}:{}),repository:p.repository,branch:p.branch,adapter:'home-assistant',sources:p.sources.map(path=>({path}))}]});
 if(id!==p.projectId)return response(404,{error:'Progetto non disponibile'});
 let calls=0;
 const budget=async(u,opts)=>{if(++calls>16)throw Error('Budget');return fetcher(u,opts)};
 try{
  const identity={projectId:p.projectId,repository:p.repository,branch:p.branch};
  const reader=createPrivateReader({...identity,sources:p.sources,token:cfg.token,fetcher:budget});
  const snapshot=await createPrivateAcquirer({...identity,sources:p.sources,reader})();
  if(Object.values(snapshot.docs).reduce((n,s)=>n+Buffer.byteLength(s,'utf8'),0)>2*1024*1024||snapshot.issues?.length>500||snapshot.prs?.length>500)throw Error('Resource limit');
  const meta={id:p.projectId,repository:p.repository,branch:p.branch,sources:p.sources.map(path=>({path})),adapter:'home-assistant'};
  const model=interpret(snapshot,meta);
  if(model.semantic?.projectId!==meta.id||model.semantic?.revision!==snapshot.sha||model.semantic?.structure?.projectId!==meta.id||model.semantic?.structure?.revision!==snapshot.sha||!model.records.has(model.defaultSelection)||!model.activitySummary.total||model.edges.some(e=>!model.records.has(e[0])||!model.records.has(e[1]))||model.diagnostics.some(x=>x.code==='dependency_cycle'))throw Error('Validation');
  return response(200,{snapshot,updated:true,...(synthetic?{synthetic:true}:{})});
 }catch(e){return response(e?.accessDenied?403:503,{error:e?.accessDenied?'Accesso privato revocato o negato':'Acquisizione privata non riuscita'})}
}
