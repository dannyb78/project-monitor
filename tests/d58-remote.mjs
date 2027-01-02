import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {remoteRequest} from '../remote/handler.mjs';
const token='only-in-server-environment',sha='a'.repeat(40);
const header='| ID | ID originali | Intervento | Responsabile | Priorità | Beneficio | Rischio | Impegno | Tipo | Nuovo HW | Stato | Dipendenze | Accettazione / note |';
const row='| B01 | HA01-01 | Synthetic task | X00 | P1 | A | M | B | Test | No | Da avviare | — | Pending |';
const doc=['## Fase 0 — Baseline',header,row].join('\n');
const config={schemaVersion:1,projects:[{projectId:'home-assistant',repository:'example/private',branch:'main',sources:['knowledge/10_registro_interventi.md','knowledge/11_governo.md','knowledge/12_decisioni.md']}]};
const env={PM_REMOTE_CONFIG_JSON:JSON.stringify(config),PM_GITHUB_READ_TOKEN:token};
const get={host:'example.vercel.app'};
const post={...get,origin:'https://example.vercel.app','x-pm-remote':'refresh','sec-fetch-site':'same-origin'};
let calls=0;
const fetcher=async(url,options)=>{
 calls++;assert.equal(new URL(url).origin,'https://api.github.com');
 assert.equal(options.method,'GET');assert.equal(options.redirect,'error');
 assert.equal(options.headers.Authorization,'Bearer '+token);
 if(url.includes('/commits/'))return new Response(JSON.stringify({sha}));
 if(/\/(issues|pulls)\?/.test(url))return new Response('[]');
 assert.equal(new URL(url).searchParams.get('ref'),sha);
 return new Response(url.includes('/10_registro_interventi.md')?doc:'# Synthetic document');
};
const call=(method,url,headers,override=env,reader=fetcher)=>remoteRequest({method,url,headers,env:override,fetcher:reader});
assert.equal((await call('GET','/api/remote?op=projects',get,{})).status,503);
assert.equal((await call('GET','/api/remote?op=projects&op=refresh',get)).status,404);
assert.equal((await call('GET','/api/remote?op=projects&id=home-assistant',get)).status,404);
assert.equal((await call('POST','/api/remote?op=refresh&id=home-assistant',{...post,origin:'https://evil.invalid'})).status,403);
assert.equal((await call('POST','/api/remote?op=refresh&id=home-assistant',{...post,'x-pm-remote':undefined})).status,403);
assert.equal((await call('POST','/api/remote?op=refresh&id=home-assistant',{...post,'content-length':'1'})).status,403);
assert.equal(calls,0);
const projects=await call('GET','/api/remote?op=projects',get);
assert.equal(projects.status,200);assert.equal(projects.body.projects[0].id,'home-assistant');
assert.equal(JSON.stringify(projects).includes(token),false);
const result=await call('POST','/api/remote?op=refresh&id=home-assistant',post);
assert.equal(result.status,200);assert.equal(result.body.snapshot.sha,sha);
assert.equal(result.body.snapshot.availability.issues,'acquired');
assert.equal(result.headers['Cache-Control'].includes('no-store'),true);
assert.equal(JSON.stringify(result).includes(token),false);
assert.equal(calls,7);
assert.equal((await call('POST','/api/remote?op=refresh&id=other',post)).status,404);
const denied=await call('POST','/api/remote?op=refresh&id=home-assistant',post,env,async()=>new Response('',{status:401,headers:{'x-ratelimit-remaining':'10'}}));
assert.equal(denied.status,403);
const broken=await call('POST','/api/remote?op=refresh&id=home-assistant',post,env,async()=>new Response('invalid'));
assert.equal(broken.status,503);
console.log('PASS D58 remote: gated routes, configuration, GitHub GET, scope, snapshot, denial and no-store');

const deployed=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8'));
assert.equal(deployed.functions['api/remote.js'].maxDuration,60);
assert.match(deployed.ignoreCommand,/VERCEL_GIT_COMMIT_REF/);
assert.match(deployed.ignoreCommand,/VERCEL_ENV/);
assert.match(deployed.ignoreCommand,/preview/);
const entry=deployed.headers.find(x=>x.source==='/remote.html');
assert(entry);const csp=entry.headers.find(x=>x.key==='Content-Security-Policy')?.value;
assert(csp?.includes("script-src 'self'"));
assert(csp?.includes("frame-ancestors 'none'"));
assert(!csp.includes('unsafe-eval'));
assert(readFileSync(new URL('../remote.html',import.meta.url),'utf8').includes('core/remote-ui.js'));
console.log('PASS D58 preview configuration: branch-only preview, CSP, timeout, entry');

// D58 P05: same reader/acquirer/interpreter, no external fetch or credentials.
const syntheticEnv={PM_D58_SYNTHETIC:'1',VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'pm02.09-d58-online-private'};
let external=0;
const noNetwork=async()=>{external++;throw Error('External fetch forbidden')};
const synth=(method,url,headers,override=syntheticEnv)=>call(method,url,headers,override,noNetwork);
const discovery=await synth('GET','/api/remote?op=projects',get);
assert.equal(discovery.status,200);
assert.equal(discovery.body.projects[0].synthetic,true);
assert.match(discovery.body.projects[0].name,/COLLAUDO SINTETICO/);
const fixture=await synth('POST','/api/remote?op=refresh&id=home-assistant',post);
assert.equal(fixture.status,200);
assert.equal(fixture.body.synthetic,true);
assert.equal(fixture.body.snapshot.docs['knowledge/10_registro_interventi.md'].includes('Diagnostica sintetica intenzionale'),true);
assert.equal(fixture.body.snapshot.issues.length,1);
assert.equal(fixture.body.snapshot.prs.length,1);
assert.equal(Object.keys(fixture.body.snapshot.docs).length,4);
assert.equal(fixture.body.snapshot.sha,'d58'.repeat(13)+'0');
assert.equal(JSON.stringify(fixture).includes('D58-FICTITIOUS-NOT-A-CREDENTIAL'),false);
assert.equal(fixture.headers['Cache-Control'].includes('no-store'),true);
for(const override of [
 {...syntheticEnv,VERCEL_ENV:'production'}, {...syntheticEnv,VERCEL_ENV:'development'},
 {...syntheticEnv,VERCEL_ENV:undefined}, {...syntheticEnv,VERCEL_GIT_COMMIT_REF:'main'},
 {...syntheticEnv,VERCEL_GIT_COMMIT_REF:undefined}, {...syntheticEnv,PM_D58_SYNTHETIC:'unexpected'},
 {...syntheticEnv,PM_REMOTE_CONFIG_JSON:''}, {...syntheticEnv,PM_GITHUB_READ_TOKEN:''},
 {...syntheticEnv,...env}, {...syntheticEnv,PM_D58_SYNTHETIC:'0'}, {}
]){
 assert.equal((await synth('GET','/api/remote?op=projects',get,override)).status,503);
 assert.equal((await synth('POST','/api/remote?op=refresh&id=home-assistant',post,override)).status,503);
}
assert.equal((await synth('POST','/api/remote?op=refresh&id=home-assistant',{...post,origin:'https://evil.invalid'})).status,403);
assert.equal((await synth('GET','/api/remote?op=projects&synthetic=1',get)).status,404);
assert.equal((await synth('POST','/api/remote?op=refresh&id=other',post)).status,404);
assert.equal(external,0);
const {interpret}=await import('../adapters/home-assistant.mjs');
const model=interpret(fixture.body.snapshot,discovery.body.projects[0]);
assert.equal(model.activitySummary.total,3);
assert.equal(model.diagnostics.filter(x=>x.code==='unmapped_state').length,1);
assert.ok(model.edges.some(e=>e[2]==='prerequisito'));
assert.equal(model.issues.length,1);assert.equal(model.prs.length,1);
console.log('PASS D58 synthetic Preview: full path, 4 documents, 3 tasks, 1 issue, 1 PR, diagnostic, fail-closed and zero external fetch');
const browserValidators=new Function(readFileSync(new URL('../core/model.js',import.meta.url),'utf8')+'\nreturn {validateModel,validatePrivateSnapshot};')();
const clientProject={...discovery.body.projects[0],privateLocal:true};
const wireSnapshot=JSON.parse(JSON.stringify(fixture.body.snapshot));
browserValidators.validatePrivateSnapshot(wireSnapshot,clientProject);
browserValidators.validateModel(interpret(wireSnapshot,clientProject),clientProject,wireSnapshot);
console.log('PASS D58 synthetic browser validators (serialized snapshot and D59 model)');
