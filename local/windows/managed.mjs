import {fileURLToPath} from 'node:url';
import {readFile,writeFile,rename,unlink} from 'node:fs/promises';
import {join} from 'node:path';
import {createPrivateProject} from '../private-project.mjs';
import {readPrivateConfig} from '../config.mjs';
import {createLocalSession} from '../session.mjs';
import {createLocalServer} from '../server.mjs';
export async function startManaged(configPath,tokens){
 const cfg=await readPrivateConfig({publicRoot:fileURLToPath(new URL('../../',import.meta.url)),configPath});
 const projects=[];
 for(const p of cfg.projects){
  const {sources,...identity}=p;
  if(!Object.hasOwn(tokens,p.projectId)||typeof tokens[p.projectId]!=='string'||!tokens[p.projectId])throw Error('Credenziale mancante');
  projects.push(await createPrivateProject({...cfg,identity,sources,token:tokens[p.projectId]}));
 }
 const session=createLocalSession();
 const server=await createLocalServer({...cfg,projects,session,serveStatic:true});
 const path=join(cfg.privateRoot,'session-code'),tmp=path+'.tmp';
 try{
  await writeFile(tmp,session.code,{mode:0o600});await rename(tmp,path);
 }catch(e){server.close();throw e}
 server.once('close',()=>{unlink(path).catch(()=>{})});
 return server;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 try{
  if(process.argv.length!==3)throw Error('Configurazione richiesta');
  let raw='';for await(const chunk of process.stdin){raw+=chunk;if(raw.length>65536)throw Error('Input eccessivo')}
  const tokens=JSON.parse(raw);raw='';
  await startManaged(process.argv[2],tokens);
 }catch{console.error('Avvio gestito non riuscito');process.exitCode=1}
}
