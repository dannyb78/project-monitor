// Run with Node 24 and Chrome on the CI runner. No external test dependencies.
import {createServer} from 'node:http';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import assert from 'node:assert/strict';
const read=path=>readFileSync(new URL('../../'+path,import.meta.url),'utf8');
const x=JSON.parse(read('docs/standards/pmds-v0.2/corpus/cases/B00.json'));
const docs=x.documents,sha=x.sha,tree='c'.repeat(40);
const project={schemaVersion:1,id:'demo',name:'Demo',repository:'example/demo',branch:'main',adapter:'pmds-v02',
 sources:[{id:'index',label:'Index',path:'README.md'}],snapshot:'projects/demo.snapshot.json',
 pmds02:{projectId:'demo',indexPath:'README.md',contractVersion:'0.2',profileId:'markdown-git',profileVersion:'1',allowedPaths:Object.keys(docs)}};
const registry={schemaVersion:1,projects:[]};
registry.projects.push({id:'demo',config:'projects/demo.json'});
function install({docs,sha,tree,project,registry}){
 const requests=[];
 // A headless tab may start hidden. Simulate foreground and exercise the lease path.
 Object.defineProperty(document,'hidden',{value:false});
 Object.defineProperty(navigator,'locks',{value:undefined});
 window.fetch=async(path,options={})=>{
  if(path==='config/projects.json')return Response.json(registry);
  if(path==='projects/demo.json')return Response.json(project);
  if(path==='projects/demo.snapshot.json')return new Response(null,{status:404});
  requests.push(path);
  if(options.method!=='GET'||options.credentials!=='omit')throw Error('request');
  if(path.endsWith('/commits/main'))return Response.json({sha,commit:{tree:{sha:tree}}});
  if(path.endsWith('/git/trees/'+tree+'?recursive=1'))return Response.json({sha:tree,truncated:false,
   tree:Object.entries(docs).map(([path,value])=>({path,type:'blob',mode:'100644',size:new TextEncoder().encode(value).length}))});
  if(path.includes('/pulls?')||path.includes('/issues?'))return Response.json([]);
  const prefix='https://raw.githubusercontent.com/example/demo/'+sha+'/';
  if(path.startsWith(prefix)&&Object.hasOwn(docs,path.slice(prefix.length)))return new Response(docs[path.slice(prefix.length)]);
  throw Error('unexpected path');
 };
 const fail=reason=>document.documentElement.dataset.failure=String(reason);
 window.addEventListener('error',e=>fail(e.message));
 window.addEventListener('unhandledrejection',e=>fail(e.reason));
 window.addEventListener('load',()=>{
  let stage=0;document.documentElement.dataset.stage='loaded';
  const timer=setInterval(()=>{
   try{
    document.documentElement.dataset.stage=stage+'-'+requests.length;
    if(document.getElementById('syncState').textContent!=='Aggiornato da GitHub'||document.getElementById('refresh').disabled)return;
    if(!stage){
     if(requests.length!==9)throw Error('initial count '+requests.length);
     if(!document.querySelector('[data-tab="Panoramica"].active'))throw Error('initial overview');
     document.querySelector('[data-tab="Grafo"]').click();
     document.querySelector('[data-graph-node="demo:default:M"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));
     for(const [tab,text] of [['Panoramica','Milestone concluse'],['Fronti aperti','Fronti aperti'],['Roadmap','Primo'],['Decisioni','Decisioni documentate'],['Backlog','GitHub'],['Pull request','GitHub'],['Fonti','Checkpoint documentato']]){
      document.querySelector('[data-tab="'+tab+'"]').click();
      if(!document.getElementById('view').textContent.includes(text))throw Error(tab);
     }
     stage++;document.getElementById('refresh').click();return;
    }
    if(requests.length!==12)throw Error('refresh count '+requests.length);
    clearInterval(timer);document.documentElement.dataset.smoke='passed';
   }catch(e){clearInterval(timer);fail(e);}
  },50);
 });
}
const script='('+install.toString()+')('+JSON.stringify({docs,sha,tree,project,registry}).replaceAll('<','\\u003c')+');';
const server=createServer((req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname.slice(1);
 res.setHeader('Content-Security-Policy',"default-src 'self'; connect-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'");
 if(!path){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(read('index.html').replace('<script','<script src="fixture.js"></script><script'));}
 if(path==='fixture.js'){res.setHeader('Content-Type','text/javascript');return res.end(script);}
 if(/^(ui|core|adapters)\/(pmds-v02\/)?[a-z0-9-]+\.(m?js|css)$/.test(path)){
  try{res.setHeader('Content-Type',path.endsWith('.css')?'text/css':'text/javascript');return res.end(read(path));}catch{}
 }
 res.writeHead(404);res.end();
});
const dir=mkdtempSync(join(tmpdir(),'d39-'));
await new Promise(r=>server.listen(0,'127.0.0.1',r));
try{
 const {stdout}=await promisify(execFile)(process.env.CHROME_BIN||'google-chrome',[
  '--headless','--disable-gpu','--disable-background-networking','--user-data-dir='+dir,
  '--virtual-time-budget=12000','--dump-dom','http://127.0.0.1:'+server.address().port+'/?project=demo'
 ],{timeout:30000});
 assert(!stdout.includes('data-failure='),stdout.match(/data-failure="[^"]*"/)?.[0]);
 assert(stdout.includes('data-smoke="passed"'),stdout.slice(0,160)+stdout.match(/id="sync(?:State|Warnings)"[^>]*>[^<]*/g)?.join(' '));
 console.log('PASS Chrome DOM: bootstrap, dynamic adapter, seven views, manual refresh and reuse');
}finally{server.close();rmSync(dir,{recursive:true,force:true});}
