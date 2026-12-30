// Acquisition for PMDS v0.2 only. The caller pins a SHA and controls authentication.
import {readIndex,indexSources,canonicalPath} from './grammar.mjs';
function fail(code){const e=Error(code);e.code=code;return e;}
function bytes(s){return new TextEncoder().encode(s).length;}
export async function acquireV02Documents({sha,project,read}){
  const cfg=project?.pmds02;
  if(project?.privateLocal||[project?.accessClass,cfg?.accessClass].some(x=>x!==undefined&&x!=='public'))throw fail('ACCESS_UNCERTAIN');
  if(!cfg||cfg.projectId!==project.id||cfg.contractVersion!=='0.2'||
    cfg.profileId!=='markdown-git'||cfg.profileVersion!=='1'||!/^[a-f0-9]{40}$/.test(sha)||typeof read!=='function')
    throw fail('PMDS_CONFIG_INVALID');
  const indexPath=cfg.indexPath??'README.md';
  if(canonicalPath('README.md',indexPath)!==indexPath)throw fail('PATH_INVALID');
  const allowed=new Set(cfg.allowedPaths);
  if(!Array.isArray(cfg.allowedPaths)||!cfg.allowedPaths.length||!allowed.has(indexPath))throw fail('PATH_INVALID');
  for(const path of allowed)if(canonicalPath('README.md',path)!==path)throw fail('PATH_INVALID');
  if(allowed.size>128)throw fail('CAPABILITY_LIMIT');
  const docs=Object.create(null),sourceResults=Object.create(null),requested=[];
  async function load(path){
    if(Object.hasOwn(docs,path))return;
    if(!allowed.has(path))throw fail('PATH_INVALID');
    if(requested.length>=128)throw fail('CAPABILITY_LIMIT');
    requested.push(path);
    let response;
    try{response=await read(path);}
    catch(e){if(e.status===404)throw fail('REQUIRED_SOURCE_UNAVAILABLE');throw e;}
    if(!response||response.kind!=='blob')throw fail('PATH_INVALID');
    if(response.revision!==sha)throw fail('REVISION_INCONSISTENT');
    if(!Number.isSafeInteger(response.sizeBytes)||response.sizeBytes<0||response.sizeBytes>2097152)throw fail('CAPABILITY_LIMIT');
    const content=response.content;
    if(typeof content!=='string'||!content.trim())throw fail('REQUIRED_SOURCE_UNAVAILABLE');
    if(bytes(content)>2097152)throw fail('CAPABILITY_LIMIT');
    if(bytes(content)!==response.sizeBytes)throw fail('REVISION_INCONSISTENT');
    docs[path]=content;sourceResults[path]={revision:sha,status:'acquired'};
  }
  await load(indexPath);
  const index=readIndex(docs[indexPath],indexPath);
  if(index.contractVersion!=='0.2')throw fail('VERSION_UNSUPPORTED');
  if(index.projectId!==project.id)throw fail('RECORD_INVALID');
  const sources=indexSources(index);
  for(const s of sources)if(!allowed.has(s.path))throw fail('PATH_INVALID');
  for(const s of sources){
    try{await load(s.path);}
    catch(e){
      if(e.code!=='REQUIRED_SOURCE_UNAVAILABLE'||s.role!=='tests'||s.competence.join()!=='evidence')throw e;
    }
  }
  return {docs,sourceResults,identity:{projectId:project.id,repository:project.repository,
    branch:project.branch,adapter:project.adapter,readerVersion:'D39-candidate-2',contractVersion:'0.2',
    profileId:'markdown-git',profileVersion:'1'},acquisition:{revision:sha,requested}};
}
