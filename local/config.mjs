import {realpath,readFile,stat} from 'node:fs/promises';
import {relative,isAbsolute,sep,dirname} from 'node:path';
export async function readPrivateConfig({publicRoot,configPath}){
 const pub=await realpath(publicRoot),file=await realpath(configPath),root=await realpath(dirname(file));
 const inside=(a,b)=>{const r=relative(a,b);return r===''||(!isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+sep))};
 if(inside(pub,root)||inside(root,pub)||!(await stat(file)).isFile())throw Error('Configurazione non isolata');
 let cfg;try{cfg=JSON.parse(await readFile(file,'utf8'))}catch{throw Error('Configurazione non leggibile')}
 const keys=(o,allowed)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>allowed.includes(k));
 if(!keys(cfg,['schemaVersion','projects'])||cfg.schemaVersion!==1||!Array.isArray(cfg.projects)||!cfg.projects.length)throw Error('Configurazione non valida');
 const ids=new Set();
 for(const p of cfg.projects){
  if(!keys(p,['projectId','repository','branch','sources'])||typeof p.projectId!=='string'||!/^[a-z0-9][a-z0-9-]*$/.test(p.projectId)||ids.has(p.projectId)||typeof p.repository!=='string'||!/^[\w.-]+\/[\w.-]+$/.test(p.repository)||p.repository.split('/').some(x=>x==='.'||x==='..')||typeof p.branch!=='string'||!p.branch.trim()||!Array.isArray(p.sources)||!p.sources.length||new Set(p.sources).size!==p.sources.length||!p.sources.every(s=>typeof s==='string'&&/^[\w.-]+(?:\/[\w.-]+)*$/.test(s)&&!s.split('/').some(x=>x==='.'||x==='..')))throw Error('Progetto non valido');
  ids.add(p.projectId);
 }
 return {publicRoot:pub,privateRoot:root,projects:cfg.projects};
}
