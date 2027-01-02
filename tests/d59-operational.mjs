import assert from 'node:assert/strict';
import {lstat,mkdtemp,mkdir,readFile,readdir,realpath,rm,writeFile} from 'node:fs/promises';
import {join,relative,isAbsolute,sep} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';
import {readPrivateConfig} from '../local/config.mjs';
import {createPrivateProject} from '../local/private-project.mjs';
import {createPrivateStore} from '../local/private-store.mjs';
import {createLocalServer} from '../local/server.mjs';
import {createLocalSession} from '../local/session.mjs';
import {haE06Sources} from '../core/governance-profile.mjs';
import {checkHA,HAFieldError} from './d59-field.mjs';

const publicRoot=fileURLToPath(new URL('../',import.meta.url));
const index='knowledge/README.md',id='home-assistant';
const inside=(a,b)=>{const r=relative(a,b);return r===''||(!isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+sep))};
class OperationalError extends Error {
 constructor(code){super(code);this.code=code}
}
async function stage(code,fn){
 try{return await fn()}catch(e){if(e instanceof HAFieldError||e instanceof OperationalError)throw e;throw new OperationalError(code)}
}

// Explicit temporary configuration; no change to the original config or archive.
async function configure(originalPath,lab){
 const original=await readPrivateConfig({publicRoot,configPath:originalPath});
 const root=await realpath(lab),info=await lstat(lab);
 assert.ok(info.isDirectory()&&!info.isSymbolicLink());
 for(const other of [original.publicRoot,original.privateRoot]){
  assert.ok(!inside(root,other)&&!inside(other,root));
 }
 assert.deepEqual(await readdir(root),[]);
 // Windows ACLs are applied and checked by the PowerShell launcher before
 // any real private data is written. On POSIX reject non-private directories.
 if(process.platform!=='win32')assert.equal(info.mode&0o077,0);
 const p=original.projects.find(x=>x.projectId===id);assert.ok(p);
 const only={...p,sources:[...new Set([...p.sources,index,...haE06Sources])]};
 const configPath=join(root,'config.json');
 await writeFile(configPath,JSON.stringify({schemaVersion:1,projects:[only]}),{flag:'wx',mode:0o600});
 const cfg=await readPrivateConfig({publicRoot,configPath});
 assert.equal(cfg.privateRoot,root);assert.deepEqual(cfg.projects,[only]);
 return cfg;
}

async function operational({cfg,token,fetcher,now=Date.now,waitNext=()=>delay(61000),nextExpected}){
 const {sources,...identity}=cfg.projects[0],args={...cfg,identity,sources};
 const project=await stage('HA-PROJECT',()=>createPrivateProject({...args,token,fetcher,now}));
 const store=await stage('HA-STORE',()=>createPrivateStore(args));
 const session=createLocalSession();
 const server=await stage('HA-SERVER',()=>createLocalServer({...cfg,port:0,projects:[project],session}));
 const port=server.address().port,origin='http://127.0.0.1:'+port,base='/api/projects/'+id;
 const request=(path,options={})=>fetch(origin+path,{...options,redirect:'error',signal:AbortSignal.timeout(300000)});
 let cookie;
 const auth=()=>({Cookie:cookie});
 const exchange=(code,from=origin)=>request('/api/session',{method:'POST',headers:{Origin:from,'X-PM-Local':'session','Content-Type':'text/plain'},body:code});
 const refresh=(from=origin,headers=auth())=>request(base+'/refresh',{method:'POST',headers:{...headers,Origin:from,'X-PM-Local':'refresh'}});
 const getSnapshot=()=>request(base+'/snapshot',{headers:auth()});
 async function verifySnapshot(d){
  await stage('HA-FRESHNESS',()=>{const age=Date.now()-Date.parse(d.at);assert.ok(age>=0&&age<=15*60*1000)});
  await stage('HA-LISTS',()=>{assert.equal(d.availability.issues,'acquired');assert.equal(d.availability.prs,'acquired')});
  const m=checkHA(d,project.metadata);
  await stage('HA-E06-COMPETENCE',()=>{
   const g=m.semantic.governance,[faculty,decision]=haE06Sources;
   assert.ok(g.decisions.every(x=>x.source.path===decision&&x.source.revision===d.sha));
   assert.ok(g.mandates.every(x=>x.source.path===decision&&x.source.revision===d.sha));
   assert.ok(g.faculties.some(x=>x.source.path===faculty));
   assert.ok(g.faculties.every(x=>[faculty,decision].includes(x.source.path)&&x.source.revision===d.sha));
  });
  await stage('HA-PERSISTENCE',async()=>{
   const response=await getSnapshot();assert.equal(response.status,200);
   assert.deepEqual((await response.json()).snapshot,d);
   assert.deepEqual(await store.load(),d);
  });
 }
 async function synchronize(code){
  const d=await stage(code,async()=>{
   const response=await refresh();
   if(response.status===403)throw new OperationalError(code+'-DENIED');
   if(response.status===503)throw new OperationalError(code+'-ACQUISITION-OR-VALIDATION');
   assert.equal(response.status,200);
   assert.equal(response.headers.get('cache-control'),'no-store');
   const result=await response.json();assert.equal(result.updated,true);assert.equal(result.deferred,false);
   assert.ok(result.snapshot);return result.snapshot;
  });
  await verifySnapshot(d);return d;
 }
 try{
  await stage('HA-HEALTH',async()=>{
   assert.equal(server.address().address,'127.0.0.1');assert.notEqual(port,8765);
   const r=await request('/api/health');assert.equal(r.status,200);
   assert.deepEqual(await r.json(),{status:'ok',privateMode:true});
  });
  await stage('HA-ACCESS',async()=>{
   for(const path of ['/api/projects',base+'/snapshot'])assert.equal((await request(path)).status,403);
   assert.equal((await refresh(origin,{})).status,403);
   const code=session.code;assert.equal((await exchange(code,'https://invalid.example')).status,403);
   const login=await exchange(code);assert.equal(login.status,200);
   const setCookie=login.headers.get('set-cookie');assert.match(setCookie,/^pm_session=[a-f0-9]{64}; HttpOnly; SameSite=Strict; Path=\/api$/);
   cookie=setCookie.split(';')[0];assert.equal((await exchange(code)).status,403);
   assert.equal((await refresh('https://invalid.example')).status,403);
   const registry=await request('/api/projects',{headers:auth()});assert.equal(registry.status,200);
   assert.deepEqual(await registry.json(),{projects:[{id,repository:identity.repository,branch:identity.branch,sources:sources.map(path=>({path})),adapter:'home-assistant'}]});
   assert.equal((await request('/api/projects/other/snapshot',{headers:auth()})).status,404);
   assert.equal((await getSnapshot()).status,404);assert.equal(await store.load(),null);
  });
  const first=await synchronize('HA-SYNC-FIRST');
  await stage('HA-FIRST-DOCUMENTS-FRESH',()=>assert.equal(first.documentsAt,first.at));
  // The actual production rate limiter is checked if still inside its window.
  // A slow first refresh can legitimately use up that window; no false FAIL.
  const second=await stage('HA-SYNC-REPEAT',async()=>{
   const r=await refresh();
   if(r.status===429){
    const d=await r.json();assert.equal(d.updated,false);assert.equal(d.deferred,true);assert.deepEqual(d.snapshot,first);
    await waitNext();
    return synchronize('HA-SYNC-SECOND');
   }
   if(r.status===403)throw new OperationalError('HA-SYNC-SECOND-DENIED');
   if(r.status===503)throw new OperationalError('HA-SYNC-SECOND-ACQUISITION-OR-VALIDATION');
   assert.equal(r.status,200);
   const d=await r.json();assert.equal(d.updated,true);assert.equal(d.deferred,false);assert.ok(d.snapshot);
   await verifySnapshot(d.snapshot);return d.snapshot;
  });
  await stage('HA-SYNC-COHERENCE',()=>{
   assert.ok(Date.parse(second.at)>=Date.parse(first.at));
   if(first.sha===second.sha){
    assert.equal(first.documentsAt,second.documentsAt);
    assert.deepEqual(first.docs,second.docs);assert.deepEqual(first.sourceResults,second.sourceResults);
   }else assert.equal(second.documentsAt,second.at);
   if(nextExpected)assert.equal(second.sha,nextExpected);
  });
  await stage('HA-SESSION-REVOKE',async()=>{session.revoke();assert.equal((await getSnapshot()).status,403);assert.equal((await refresh()).status,403)});
 }finally{
  session.revoke();
  await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()));
 }
}

async function synthetic(){
 const root=await mkdtemp(join(tmpdir(),'d59-operational-'));
 try{
  const original=join(root,'original'),lab=join(root,'lab');await mkdir(original,{mode:0o700});await mkdir(lab,{mode:0o700});
  const registration='register.md',road='knowledge/09_roadmap_master.md',[faculty,decision]=haE06Sources;
  const config={schemaVersion:1,projects:[{projectId:id,repository:'example/private',branch:'master',sources:[registration,road]},{projectId:'other',repository:'example/other',branch:'main',sources:['README.md']}]};
  const configPath=join(original,'config.json'),archive=join(original,id+'.snapshot.json'),credential=join(original,id+'.dpapi');
  await writeFile(configPath,JSON.stringify(config));await writeFile(archive,'original archive');await writeFile(credential,'original credential');
  const before=await Promise.all([configPath,archive,credential].map(p=>readFile(p)));
  await assert.rejects(()=>configure(configPath,original));await assert.rejects(()=>configure(configPath,root));
  const nonempty=join(root,'nonempty');await mkdir(nonempty,{mode:0o700});await writeFile(join(nonempty,'marker'),'keep');
  await assert.rejects(()=>configure(configPath,nonempty));assert.equal(await readFile(join(nonempty,'marker'),'utf8'),'keep');
  const cfg=await configure(configPath,lab);
  assert.deepEqual(cfg.projects,[{...config.projects[0],sources:[registration,road,index,faculty,decision]}]);
  const docs={
   [registration]:'## Fase 1 — Synthetic\n| ID | ID originali | Intervento | Responsabile | Priorità | Beneficio | Rischio | Impegno | Tipo | Nuovo HW | Stato | Dipendenze | Accettazione / note |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|\n| M01 | A01 | Test | X01 | alta | - | - | - | - | - | completata | - | - |',
   [road]:'# Synthetic historical roadmap',
   [index]:'# Synthetic index\n- [Governo](11_governo.md)\n- [Decisioni](12_decisioni.md)',
   [faculty]:'### Facoltà vigenti e ricostruibilità — synthetic\n**Permanenti per ruolo, non autorizzazioni di scrittura:** synthetic.',
   [decision]:'## Decisioni consolidate (registro Master)\n| ID | Decisione |\n|---|---|\n| DEC-002 | Synthetic current |\n## Baseline autorizzativa D47 — synthetic\nSola lettura.'
  };
  let clock=0,sha='a'.repeat(40),calls=[];
  const fetcher=async(url,options)=>{
   assert.equal(options.method,'GET');assert.equal(options.headers.Authorization,'Bearer synthetic-only');
   const u=new URL(url);assert.equal(u.origin,'https://api.github.com');assert.ok(u.pathname.startsWith('/repos/example/private/'));
   calls.push(url);
   if(u.pathname.endsWith('/commits/master'))return new Response(JSON.stringify({sha}));
   if(u.pathname.includes('/contents/')){
    const path=u.pathname.split('/contents/')[1];assert.ok(Object.hasOwn(docs,path));assert.equal(u.searchParams.get('ref'),sha);
    return new Response(docs[path]);
   }
   assert.match(u.pathname,/\/(issues|pulls)$/);return new Response('[]');
  };
  // Same-SHA ordinary repeat proves cache reuse; real clock is not faked
  // in the actual field test. Synthetic time advances only the rate gate.
  await operational({cfg,token:'synthetic-only',fetcher,now:()=>clock,waitNext:async()=>{assert.equal(calls.length,Object.keys(docs).length+4);clock+=60001},nextExpected:sha});
  assert.equal(calls.filter(u=>u.includes('/contents/')).length,Object.keys(docs).length);
  assert.equal(calls.length,Object.keys(docs).length+7);
  const newLab=join(root,'new-revision');await mkdir(newLab,{mode:0o700});
  const newCfg=await configure(configPath,newLab);
  clock=0;calls=[];sha='a'.repeat(40);
  await operational({cfg:newCfg,token:'synthetic-only',fetcher,now:()=>clock,waitNext:async()=>{clock+=60001;sha='b'.repeat(40)},nextExpected:'b'.repeat(40)});
  assert.equal(calls.filter(u=>u.includes('/contents/')).length,Object.keys(docs).length*2);
  const badLab=join(root,'bad');await mkdir(badLab,{mode:0o700});
  const badCfg=await configure(configPath,badLab);
  const correct=docs[decision];docs[decision]='# Unsupported synthetic format';
  await assert.rejects(()=>operational({cfg:badCfg,token:'synthetic-only',fetcher}),e=>e.code==='HA-GOVERNANCE-DECISIONS-UNINTERPRETED');
  docs[decision]=correct;
  const absentLab=join(root,'absent');await mkdir(absentLab,{mode:0o700});
  const absentCfg=await configure(configPath,absentLab);
  const absentFetcher=async(url,options)=>url.includes('/contents/'+decision+'?')?new Response('',{status:404}):fetcher(url,options);
  await assert.rejects(()=>operational({cfg:absentCfg,token:'synthetic-only',fetcher:absentFetcher}),e=>e.code==='HA-SYNC-FIRST-DENIED');
  assert.deepEqual(await readdir(absentLab),['config.json']);
  assert.deepEqual(await Promise.all([configPath,archive,credential].map(p=>readFile(p))),before);
  assert.deepEqual((await readdir(original)).sort(),['config.json',id+'.dpapi',id+'.snapshot.json'].sort());
  assert.deepEqual((await readdir(lab)).sort(),['config.json',id+'.snapshot.json'].sort());
  console.log('PASS D59 HA/E06 operational synthetic: explicit isolated config, HTTP session, same/new-revision refreshes, model, persistence, negative E06 checks, original files unchanged');
 }finally{await rm(root,{recursive:true,force:true})}
}

if(process.argv.length===2){
 await synthetic();
}else{
 // This mode is local only. Fixed codes only, including on failure.
 try{
  await stage('HA-ARGUMENTS',()=>{assert.equal(process.argv.length,6);assert.equal(process.argv[2],'--private-config');assert.equal(process.argv[4],'--isolated-root')});
  const cfg=await stage('HA-CONFIG-ISOLATION',()=>configure(process.argv[3],process.argv[5]));
  const token=await stage('HA-CREDENTIAL',async()=>{
   let raw='';for await(const chunk of process.stdin){raw+=chunk;if(raw.length>65536)throw Error('input')}
   const t=JSON.parse(raw);assert.ok(typeof t==='string'&&t.trim());return t;
  });
  await operational({cfg,token});
  console.log('PASS D59 HA/E06 operational: isolated configuration, protected HTTP, acquisition, interpretation, synchronization, persistence');
 }catch(e){console.log('FAIL D59 HA/E06 operational '+(e instanceof OperationalError||e instanceof HAFieldError?e.code:'HA-UNEXPECTED'));process.exitCode=1}
}
