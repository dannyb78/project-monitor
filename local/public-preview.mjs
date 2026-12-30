import {fileURLToPath} from 'node:url';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createLocalServer} from './server.mjs';
const privateRoot=await mkdtemp(join(tmpdir(),'pm-public-preview-'));
try{
 const server=await createLocalServer({publicRoot:fileURLToPath(new URL('../',import.meta.url)),privateRoot,serveStatic:true,projects:[]});
 console.log('Anteprima pubblica: http://127.0.0.1:8765/');
 process.once('SIGINT',()=>server.close());
 server.once('close',()=>rm(privateRoot,{recursive:true,force:true}));
}catch{await rm(privateRoot,{recursive:true,force:true});console.error('Avvio anteprima non riuscito');process.exitCode=1}
