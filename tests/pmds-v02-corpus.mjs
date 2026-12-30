// Original documents are evaluated first. Supplemental projections never replace original verdicts.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {interpretV02} from '../core/pmds-v02/engine.mjs';
import {readerManifest} from '../core/pmds-v02/manifest.mjs';
import {triAnd,triOr} from '../core/pmds-v02/semantics.mjs';
import {acquireDocuments,interpret} from '../adapters/pmds-v02.mjs';
const root=new URL('../docs/standards/pmds-v0.2/corpus/',import.meta.url);
const d40=JSON.parse(readFileSync(new URL('../../../piani/pm02.05-d40-fixtures/oracoli-riconciliati.json',root),'utf8'));
const load=p=>JSON.parse(readFileSync(new URL(p+'.json',root)));
const ids=readdirSync(new URL('cases/',root)).filter(x=>x.endsWith('.json')).map(x=>x.slice(0,-5)).sort();
assert.equal(ids.length,110);
const key=x=>'demo:default:'+x;
const rows=[],counts={};
const list=s=>s.split(' ');
const supplements=list('C02 C03 C04 C05 C06 C07 E01 E02 I01 J01 J02 J04 J05 K01 K02 K03 K04 K05 P01 P02 P03 P04 R03 R04 R05 R06 R07 V04 V10 V12 V18 V19 V23 V24 V30');
const flow=list('L05 S01 S02 S04 S06 F03 F04');
const projection={
 'Condizioni':['conditions','dependencies','E3'],'Pronunce':['pronouncements','acceptance,authorization,verification','E4'],
 'Revisioni':['revisions','revisions','E5'],'Associazioni Issue':['issue_links','issue_links','E9'],
 'Priorità Issue':['issue_priority','issue_priority','E9'],'Relazioni avanzate':['relations','relations','E2'],
 'Deleghe':['delegations','advancement'],'Contributi':['contributions','priority'],'Mapping priorità':['priority_mapping','priority']
};
function supplement(id,d,events){
 let text=d.docs['roadmap.md'],index=d.docs['README.md'];
 const [a,b]=events,rev='git:example/demo@'+d.sha;
 const add=(name,head,lines)=>{text+='\n\n## '+name+'\n| '+head.join(' | ')+' |\n|'+'---|'.repeat(head.length)+'\n'+lines.map(x=>'| '+x.join(' | ')+' |').join('\n')+'\n';};
 const conditions=(predicate,scope)=>add('Condizioni',['ID','Attività','Passaggio','Gruppo','Oggetto','Predicato','Ambito','Revisione'],[['X1','B','start','g','A',predicate,scope,rev]]);
 const pron=lines=>add('Pronunce',['ID','Oggetto','Dimensione','Ambito','Revisione','Esito','Autorità','Data','Evidenza','Sostituisce'],lines);
 if(id==='C05')conditions('accepted','all');
 if(['C04','P04'].includes(id)){
  pron([['P1',a.object??'A','verification',a.scope,rev,a.result,'Tester','2026-12-30','proof','']]);
  conditions(b.predicate,b.scope);
 }
 if(id==='P02'||id==='P03')pron(events.map((e,i)=>[e.from??'P'+(i+1),e.object??'A','acceptance',e.scope??'build',
   'git:example/demo@'+(e.revision??d.sha),e.result??'accepted','Owner','2026-12-30','test',e.to??'']));
 if(id==='K01')add('Deleghe',['Riferimento','Proprietà','Documento','Sezione'],[[a.recordId,a.property,'[R]('+a.to.split('#')[0]+')',a.to.split('#')[1]]]);
 if(id==='K03'||id==='V30')add('Contributi concorrenti',['Riferimento','Proprietà','Valore'],[[a.record??a.recordId,a.property,'planned']]);
 if(id==='K04')for(const [from,to] of a.edges){
  add(from,['Riferimento','Proprietà','Documento','Sezione'],[['A',a.property,'[R](roadmap.md)',to]]);
  index+='| delegations | [R](roadmap.md) | default | '+from+' | advancement |\n';
 }
 if(id==='K05')add('Mapping priorità',['Valore locale','Valore canonico'],a.pairs);
 if(['V12','V24'].includes(id))text=text.replace('|---|---|---|---|---|---|---|---|---|','|---|---|---|---|---|---|---|');
 const caps=new Set();
 if(id==='I01'){
  const [base,table]=text.split('\n\n| ID');text=base+'\n';caps.add('E1');
  for(const ns of ['area.sub','area/sub']){
   const [header,sep,...lines]=table.split('\n');
   text+='\n## '+ns+'\n| ID'+header+'\n'+sep+'\n'+lines.filter(x=>x.includes('| '+ns+' |')).join('\n')+'\n';
   index+='| roadmap | [R](roadmap.md) | '+ns+' | '+ns+' | advancement |\n';
  }
 }
 for(const [section,[role,competence,cap]] of Object.entries(projection)){
  if(!text.includes('## '+section+'\n'))continue;
  index+='| '+role+' | [R](roadmap.md) | default | '+section+' | '+competence+' |\n';
  if(cap)caps.add(cap);
 }
 if(id==='K03'||id==='V30')index+='| contributions | [R](roadmap.md) | default | Contributi concorrenti | advancement |\n';
 if(caps.size)index+='\n## Capacità richieste\n| Capacità | Ambito | Necessaria |\n|---|---|---|\n'+[...caps].map(x=>'| '+x+' | project | true |').join('\n');
 d.docs['roadmap.md']=text;d.docs['README.md']=index;
}
for(const id of ids){
 const x=load('cases/'+id),o=load('attesi/'+id);
 assert.equal(id,x.scenarioId);assert.equal(id,o.scenarioId);
 const d={sha:x.sha,at:x.at,docs:structuredClone(x.documents)},p={id:x.projectId,...x.config},opts={};
 const raw=interpretV02(d,p),[a,b]=x.events;
 let kind='original';
 if(supplements.includes(id)){
  kind='supplement';supplement(id,d,x.events);
  const frozen=JSON.parse(readFileSync(new URL('../../../piani/pm02.05-d40-fixtures/normalized/'+id+'.json',root),'utf8'));
  assert.equal(frozen.scenarioId,id);
  assert.deepEqual(d.docs,frozen.docs,id+' materialized normalization drift');
  assert.deepEqual(x.events,frozen.events,id+' event provenance');
}
 else if(flow.includes(id))kind='flow';
 else if(['CT-ORG-01','A05','G02'].includes(id))kind='reserve';
 else if(x.events.length)kind='event';
 if(id==='I06')p.idMappings=a.candidates.map(canon=>({origin:a.origin,canon}));
 if(id==='S03'){
  opts.readerManifest=structuredClone(readerManifest);
  const c=opts.readerManifest.capabilities.find(c=>c.capabilityId===a.id);
  c.support=a.support;c.coverage.included=[];p.requiredCapabilities=a.required?[a.id]:[];
 }
 if(['S05','V33'].includes(id)){
  d.sourceResults=Object.fromEntries(Object.keys(d.docs).map(path=>[path,{status:'acquired',revision:x.events.find(e=>e.path===path)?.sha??x.sha}]));
  d.issuesAt=x.events.find(e=>e.kind==='issueList')?.acquiredAt;
 }
 if(id==='V29')d.observations=[{key:key(a.recordId),status:a.observedStatus,source:a.source,time:a.time}];
 if(id==='E04'){assert.equal(a.sha,d.sha);d.liveRevision=b.revision;}
 if(id==='P05')d.authorizationRequests=[{...a,key:key(a.activity)}];
 if(['P06','V27'].includes(id))d.operationalReferences=[key(a.target)];
 if(id==='J03')d.issueObservations=[{repository:a.repo,number:a.number,status:a.status}];
 if(o.candidatePromotion==='suppress'){
  p.accessClass='private';
  opts.policy={access:b?.access??(a.access==='allowed'||a.permission==='granted'),use:true,disclosure:false};
  if(id==='A02')assert.equal(b.status,'expired');
  if(id==='A01'||id==='A02')kind='policy+UI';
 }
 const r=interpretV02(d,p,opts),codes=res=>[...new Set(res.diagnostics.map(v=>v.code+'/'+v.severity))].sort();
 const rec=k=>r.records.get(key(k)),start=r.conditionResults.get(key('B'))?.start;
 const project={id:'demo',repository:'example/repo',adapter:'pmds-v02',branch:'main',pmds02:{projectId:'demo',indexPath:'README.md',allowedPaths:Object.keys(x.documents),contractVersion:'0.2',profileId:'markdown-git',profileVersion:'1'}};
 if(['F01','F02','V34','V31','A04','A06'].includes(id)){
  const calls=[];
  if(['V31','A04'].includes(id))project.privateLocal=true;
  const fetch=()=>acquireDocuments({project,sha:x.sha,read:async path=>{
   calls.push(path);const content=x.documents[path];return {kind:'blob',content,revision:x.sha,sizeBytes:Buffer.byteLength(content)};
  }});
  if(project.privateLocal){await assert.rejects(fetch(),/ACCESS_UNCERTAIN/);assert.equal(calls.length,0);}
  else if(id==='F01'){await assert.rejects(fetch(),/PATH_INVALID/);assert.deepEqual(calls,['README.md']);}
  else {await fetch();assert.deepEqual(calls.sort(),Object.keys(x.documents).sort());}
 }
 if(kind==='supplement'&&x.documents['roadmap.md'].includes('\n## '))assert(!raw.valid,id+' unexpected undeclared promotion');
 if(kind==='reserve'){
  if(id==='CT-ORG-01'){assert(!r.valid);assert.equal(p.productRevisions.length,3);assert.equal(p.aggregationPolicy,'not_defined');}
  if(id==='G02')assert(codes(r).includes('RECORD_INVALID/error'));
  if(id==='A05')assert(a.downloaded&&b.afterPublication);
 }else if(kind!=='flow'){
  const expected=o.candidatePromotion;
  const override=d40.cases[id]?.original?.verdict;
  const shouldPass=override==='reject'?false:!['suppress','reject'].includes(expected);
  assert.equal(r.valid,shouldPass,id+' '+codes(r));
  const change=d40.diagnosticAdjustments[id];
  const wanted=(change?.replace??[...o.diagnosticsExpected,...(change?.append??[])]).map(v=>v.code+'/'+v.severity);
  assert.deepEqual(codes(r),wanted.sort(),id);
  if(expected==='suppress'){assert.equal(r.records.size+r.fronts.length+r.sources.length,0);assert(!JSON.stringify(r).includes('private/repo'));}
 }
 if(['B00','G01','G04','G06','G09','G11','L03'].includes(id)){
  assert.deepEqual([...r.records.keys()],['M','A','B','D'].map(key));
  for(const v of ['A','B'])assert.equal(rec(v).references.parent[0].key,key('M'));
  assert.equal(rec('B').references.depends_on[0].key,key('A'));assert.equal(start,true);
  assert.equal(rec('B').status,'planned');assert(!rec('B').dimensions.authorization);assert.equal(r.checkpoint.current_work,'B');
 }
 if(id==='G05')assert.equal(rec('C').references.depends_on[0].key,key('B'));
 if(id==='C01')for(const [i,l] of [false,null,true].entries())for(const [j,h] of [false,null,true].entries()){
  assert.equal(triAnd([l,h]),[false,null,true][Math.min(i,j)]);assert.equal(triOr([l,h]),[false,null,true][Math.max(i,j)]);
 }
 if(['C03','C04','C05','P04','V19','V09','I05'].includes(id))assert.equal(start,null,id);
 if(id==='C06'){assert.equal(start,true);assert(!rec('B').dimensions.authorization);}
 if(id==='E01')assert.equal(r.revisions[0].revision.value,'git:example/demo@'+x.sha);
 if(id==='E04'){assert.equal(r.liveRevision,'unknown');assert.equal(r.revision,a.sha);}
 if(id==='I01')for(const k of ['area.sub:A','area.sub:a','area/sub:A'])assert(r.records.has('demo:'+k));
 if(id==='J01'){
  assert.deepEqual(r.issues.map(i=>i.activity.key),[key('A'),key('B')]);
  assert.equal(r.issues[0].provider.key,r.issues[1].provider.key);
  const observed=interpret({...d,issues:[{number:7,title:'Issue'}]},project);
  assert(observed.issueAssociations.every(x=>x.observation==='observed'));
  assert(interpret({...d,issues:[{number:7,title:'Issue'}]},{...project,repository:'other/demo'}).issueAssociations.every(x=>x.observation==='not_acquired'));
 }
 if(id==='J02'){assert.equal(r.records.size,4);assert.equal(r.issuePriorities[0].priority.value,'high');}
 if(id==='J03')assert.equal(r.availability.issues,'not_acquired');
 if(id==='J05')assert.deepEqual(r.issues.map(x=>x.scope),[null,'modulo']);
 if(id==='K01')assert.equal(rec('A').dimensions.priority.value,'high');
 if(['L01','L02'].includes(id)){
  const data=readFileSync(new URL('../'+a.path,import.meta.url));
  assert.equal(createHash('sha1').update('blob '+data.length+'\0').update(data).digest('hex'),a.blob);
 }
 if(id==='P01'){assert.equal(r.pronouncements.length,2);assert.equal([...r.effectivePronouncements.values()][0].outcome,'revoked');}
 if(['P02','V23'].includes(id))assert([...r.effectivePronouncements.values()][0].conflict);
 if(id==='R03')assert.deepEqual(r.relations.map(x=>[x.source.id,x.target.id]),[['A','B'],['B','A']]);
 if(id==='R04')assert.deepEqual(r.relations.map(x=>x.scope),['x','y']);
 if(id==='R05'){assert.equal(r.relations[0].qualification,'potential');assert.equal(rec('A').references.depends_on.length,0);}
 if(id==='R07'){assert.equal(r.relations[0].scope,'modulo');assert.equal(r.relations[0].coverage,'parte1');}
 if(id==='V12')assert.equal(rec('A').extra['proprietà locale'],'def');
 if(id==='V24')assert.equal(rec('M').dimensions.priority.classification,'unmapped');
 if(id==='V29'){assert.equal(rec('B').status,'planned');assert.equal(rec('B').observations[0].status,'completed');}
 counts[kind]=(counts[kind]??0)+1;
 rows.push([id,kind,raw.valid?'promote':'reject',codes(raw).join(','),o.candidatePromotion,codes(r).join(',')]);
}
if(process.argv.includes('--matrix'))console.table(rows);
console.log('D39 assertions by route (not a conformance count)',counts);
const truth=load('attesi/tri_state_truth_table'),values={true:true,false:false,unknown:null};
assert.equal(truth.length,9);
for(const t of truth){
 const pair=[values[t.a],values[t.b]];
 assert.equal(triAnd(pair),values[t.and]);assert.equal(triOr(pair),values[t.or]);
}
for(let n=1;n<=12;n++){
 const f=load('ft/FT'+String(n).padStart(2,'0'));
 assert(ids.includes(f.fixture)||f.fixture==='L-LEGACY');
}
