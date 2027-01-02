import {realpath,readFile,stat} from 'node:fs/promises';
import {join,relative,isAbsolute,sep} from 'node:path';
const allowed=new Set(['index.html','ui/styles.css','ui/dashboard.js','core/github.js','core/storage.js','core/model.js','core/source-inventory.mjs','core/semantic-model.mjs','core/structural-model.mjs','core/governance-profile.mjs','core/sync.js','core/bootstrap.js','core/private-ui.js','adapters/home-assistant.mjs','adapters/home-assistant-register.mjs','adapters/home-assistant-originals.mjs','adapters/home-assistant-dependencies.mjs','adapters/home-assistant-aggregation.mjs','core/pmds/acquire.mjs','core/pmds/interpreter.mjs','core/pmds/markdown.mjs','adapters/chords-viewer.mjs','adapters/pmds.mjs','config/projects.json','projects/chords-viewer.json','projects/chords-viewer.snapshot.json','projects/project-monitor.json','projects/project-monitor.snapshot.json']);
export async function readStatic(root,url){
 const path=/^\/(?:\?project=[a-z0-9][a-z0-9-]*)?$/.test(url)?'index.html':url.slice(1);
 if(!allowed.has(path))return null;
 const file=await realpath(join(root,path)),rel=relative(root,file);
 if(isAbsolute(rel)||rel==='..'||rel.startsWith('..'+sep)||rel!==path.split('/').join(sep)||!(await stat(file)).isFile())throw Error('Risorsa non autorizzata');
 const type=path.endsWith('.html')?'text/html':path.endsWith('.css')?'text/css':path.endsWith('.json')?'application/json':'text/javascript';
 return {body:await readFile(file),type:type+'; charset=utf-8'};
}
