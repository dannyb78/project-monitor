import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const env={Map,Set,Date,console};
const elements=new Map();
env.document={getElementById(id){if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',disabled:false});return elements.get(id)}};
const ctx=vm.createContext(env);
vm.runInContext(read('ui/dashboard.js'),ctx);
vm.runInContext(read('ui/fronts.js'),ctx);
vm.runInContext(read('ui/diagnostics.js'),ctx);
vm.runInContext(read('ui/portfolio.js'),ctx);
const project={id:'synthetic',name:'Progetto sintetico',repository:'example/repo'};
const snapshot={sha:'a'.repeat(40),at:'2026-12-31T08:00:00Z',freshness:{documentsAt:'2026-12-31T08:00:00Z',issuesAt:'2026-12-31T08:01:00Z',prsAt:'2026-12-31T08:01:00Z'}};
const mk=(id,type,status,extras={})=>({id,name:id,state:status,status,type,url:'https://github.com/example/repo/blob/main/README.md',...extras});
const records=new Map([
 ['P',mk('P','milestone','in_progress')],
 ['T1',mk('T1','task','in_progress',{dimensions:{priority:{value:'high'},acceptance:{value:'not_submitted'}}})],
 ['T2',mk('T2','task','blocked')],
 ['T3',mk('T3','task','in_review')],
 ['T4',mk('T4','task','completed')],
 ['D1',mk('D1','decision','pending',{dimensions:{authorization:{value:'pending'}}})]
]);
ctx.__fixture={project,snapshot,records,children:{P:['T1','T2','T3','T4']}};
vm.runInContext('project=__fixture.project;snapshot=__fixture.snapshot;records=__fixture.records;children=__fixture.children;',ctx);
vm.runInContext('renderFronts()',ctx);
const html=elements.get('view').innerHTML;
assert.match(html,/Fronti aperti/);
assert.match(html,/T1/);
assert.match(html,/T2/);
assert.match(html,/T3/);
assert.match(html,/D1/);
assert.match(html,/Priorità alte documentate/);
assert(!html.includes('T4</strong>'));
assert.equal(vm.runInContext('frontProjection().active.length',ctx),1);
assert.equal(vm.runInContext('frontProjection().pending.length',ctx),1);
assert.equal(vm.runInContext('frontProjection().high.length',ctx),1);
vm.runInContext('modelDiagnostics=[{code:"X_DIAGNOSTIC",severity:"error",path:"docs/roadmap.md"}];renderFronts()',ctx);
assert.match(elements.get('view').innerHTML,/Criticità diagnostiche/);
assert.match(elements.get('view').innerHTML,/X_DIAGNOSTIC/);
vm.runInContext('issueAssociations=[{activity:{key:"T1"},provider:{provider:"github",repository:"example/repo",number:42},observation:"not_acquired"}]',ctx);
assert(vm.runInContext('documentedIssues("T1")',ctx).includes('/issues/42'));
assert.match(vm.runInContext('documentedIssues("T1")',ctx),/Stato non determinabile/);
assert.equal(vm.runInContext('documentedIssues("T2")',ctx),'');
vm.runInContext("renderDiagnosticPanel([{code:'W',severity:'warning',path:'docs/roadmap.md',line:9,message:'Riserva'}],__fixture.snapshot,'')",ctx);
assert.match(elements.get('diagOverview').innerHTML,/W/);
assert.match(elements.get('diagOverview').innerHTML,/docs\/roadmap.md:9/);
assert.match(elements.get('diagOverview').innerHTML,/Documenti acquisiti/);
vm.runInContext("renderDiagnosticPanel([],__fixture.snapshot,'HTTP 503')",ctx);
assert.match(elements.get('diagOverview').innerHTML,/Ultima fotografia valida preservata/);
assert.match(elements.get('diagOverview').innerHTML,/SYNC_FAILED/);
vm.runInContext('portfolioConfigured=[__fixture.project,{id:"unavailable",name:"Non disponibile"}];registerPortfolioSnapshot(__fixture.project,__fixture.snapshot,{records:__fixture.records,children:__fixture.children});renderPortfolio()',ctx);
assert.match(elements.get('view').innerHTML,/Copertura: 1\/2/);
assert.match(elements.get('view').innerHTML,/Dati non determinabili/);
assert.equal(vm.runInContext('portfolioSnapshots.size',ctx),1);
vm.runInContext('registerPortfolioSnapshot({...__fixture.project,privateLocal:true,id:"secret"},__fixture.snapshot,{records:__fixture.records,children:__fixture.children})',ctx);
assert.equal(vm.runInContext('portfolioSnapshots.size',ctx),1);
assert(read('index.html').includes('ui/project-monitor.svg'));
assert(read('index.html').includes('ui/fronts.js'));
assert(read('index.html').includes('ui/portfolio.js'));
console.log('PASS PM03 D43: front projection, independent categories, diagnostic provenance, fallback, assets');
