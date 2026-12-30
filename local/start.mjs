import {fileURLToPath} from 'node:url';
import {readPrivateConfig} from './config.mjs';
import {createPrivateProject} from './private-project.mjs';
import {createLocalSession} from './session.mjs';
import {createLocalServer} from './server.mjs';
async function secret(){
 if(!process.stdin.isTTY||!process.stdout.isTTY)throw Error('Terminale interattivo richiesto');
 const input=process.stdin;process.stdout.write('Token GitHub (input nascosto): ');
 return new Promise((resolve,reject)=>{
  let value='';const cleanup=()=>{input.off('data',onData);input.setRawMode(false);input.pause();process.stdout.write('\n')};
  function onData(chunk){for(const c of chunk.toString('utf8')){
   if(c==='\u0003'){cleanup();reject(Error('Avvio annullato'));return}
   if(c==='\r'||c==='\n'){cleanup();resolve(value);return}
   if(c==='\u007f'||c==='\b')value=value.slice(0,-1);else if(/^[A-Za-z0-9_]$/.test(c))value+=c;
  }}
  input.setRawMode(true);input.on('data',onData);input.resume();
 });
}
try{
 if(process.argv.length!==3)throw Error('Specificare solo il percorso della configurazione privata');
 const cfg=await readPrivateConfig({publicRoot:fileURLToPath(new URL('../',import.meta.url)),configPath:process.argv[2]});
 const projects=[];
 for(const p of cfg.projects){
  process.stdout.write('Progetto: '+p.projectId+'\n');
  const {sources,...identity}=p;
  projects.push(await createPrivateProject({...cfg,identity,sources,token:await secret()}));
 }
 const session=createLocalSession();
 const server=await createLocalServer({...cfg,projects,session,serveStatic:true});
 console.log('Codice monouso locale (5 minuti): '+session.code);
 console.log('Servizio locale: http://127.0.0.1:8765/');
 process.once('SIGINT',()=>{session.revoke();server.close()});
}catch{console.error('Avvio locale non riuscito o annullato');process.exitCode=1}
