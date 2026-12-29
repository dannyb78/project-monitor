import {discover,interpretPMDS,resolveLocal} from './interpreter.mjs';

// Dependency-injected read(path) resolves against the single SHA chosen by the
// reader. Discover iteratively using the same interpreter (no second grammar).
// Optional unavailable sources are represented as missing, not empty documents.
export async function acquirePMDSDocuments({sha,project,read}){
 const config=project.pmds;
 if(!config||config.projectId!==project.id)throw Error('PMDS_CONFIG_INVALID');
 const indexPath=config.indexPath??'README.md';
 const safe=path=>resolveLocal('README.md',path)?.path===path&&!path.includes('#');
 if(!safe(indexPath))throw Error('PMDS_INDEX_PATH_INVALID');
 const docs=Object.create(null), attempted=new Set(), sourceResults=Object.create(null);
 async function load(path,required){
  if(attempted.has(path))return;
  if(!safe(path)||attempted.size>=128)throw Error('PMDS_SOURCE_LIMIT_OR_PATH');
  attempted.add(path);
  try{
   const content=await read(path);
   if(typeof content!=='string'||!content.trim())throw Error('PMDS_SOURCE_EMPTY');
   if(content.length>2_000_000)throw Error('PMDS_SOURCE_TOO_LARGE');
   docs[path]=content;sourceResults[path]={revision:sha,status:'acquired'};
  }catch(e){
   // Optional missing is restricted to 404. Rate limits and network errors
   // remain fatal because a complete acquisition cannot be established.
   if(required||e.status!==404)throw e;
   sourceResults[path]={revision:sha,status:'missing'};
  }
 }
 await load(indexPath,true);
 const initial=discover(docs[indexPath],{...config,revision:sha});
 if(initial.diagnostics.some(d=>['error','critical'].includes(d.severity)))throw Error('PMDS_INDEX_INVALID: '+initial.diagnostics.map(d=>d.code).join(', '));
 while(true){
  const interpretation=interpretPMDS({sha,docs},config);
  const needed=new Map();
  for(const s of interpretation.sources)if(!attempted.has(s.path))needed.set(s.path,Boolean(needed.get(s.path)||s.required));
  if(!needed.size){
   // Acquisition is separate from semantic acceptance. Required paths must
   // exist, including a path previously attempted as optional.
   if(interpretation.sources.some(s=>s.required&&!Object.hasOwn(docs,s.path)))throw Error('PMDS_REQUIRED_SOURCE_MISSING');
   break;
  }
  for(const [path,required] of needed)await load(path,required);
 }
 return {docs,sourceResults,identity:{projectId:project.id,repository:project.repository,branch:project.branch,adapter:project.adapter}};
}
