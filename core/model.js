// Contract for snapshots and adapter outputs. No project-specific interpretation.
function validateSnapshot(d,p){
 if(!d||p.privateLocal||d.kind==='private-documents'||!/^[a-f0-9]{40}$/.test(d.sha)||!Number.isFinite(Date.parse(d.at))||!p.sources.every(s=>typeof d.docs?.[s.path]==='string'&&d.docs[s.path].trim())||!['issues','prs'].every(k=>Array.isArray(d[k])&&d[k].every(x=>Number.isSafeInteger(x?.number)&&x.number>0&&typeof x.title==='string')&&new Set(d[k].map(x=>x.number)).size===d[k].length))throw Error('Formato snapshot non valido');
 const publicIdentity={projectId:p.id,repository:p.repository,branch:p.branch,adapter:p.adapter};
 if(d.identity!==undefined&&!Object.entries(publicIdentity).every(([k,v])=>d.identity?.[k]===v))throw Error('Identità snapshot pubblico non valida');
 if(d.freshness!==undefined){
  const f=d.freshness;
  if(!f||typeof f.config!=='string'||!['headAt','documentsAt','issuesAt','prsAt'].every(k=>typeof f[k]==='string'&&Number.isFinite(Date.parse(f[k]))&&Date.parse(f[k])<=Date.parse(d.at))||Date.parse(f.documentsAt)>Date.parse(f.headAt))throw Error('Freschezza snapshot non valida');
 }
 if(p.adapter==='chords-viewer'){
  const required=p.sources.map(s=>s.path),optional=p.cvGovernance===true?['docs/25_governo.md','docs/05_decisions.md']:[];
  const paths=new Set([...required,...optional]),statusPath=p.sources.find(s=>s.id==='status')?.path;
  const current=optional.length&&/^## Checkpoint corrente\s*$/m.test(d.docs[statusPath]??'');
  // Historical embedded snapshots have no per-source metadata. Only the
  // three configured required documents may be used in that legacy form.
  if(!d.sourceResults){
   if(current||Object.keys(d.docs).some(path=>!required.includes(path)))throw Error('Metadati fonti CV mancanti');
  }else{
   if(current&&optional.some(path=>!Object.hasOwn(d.sourceResults,path)))throw Error('Copertura fonti CV incompleta');
   for(const [path,r] of Object.entries(d.sourceResults)){
    if(!paths.has(path)||r?.revision!==d.sha||!['acquired','missing'].includes(r.status)||(r.status==='acquired')!==Object.hasOwn(d.docs,path))throw Error('Revisione fonte CV incoerente');
   }
   for(const [path,content] of Object.entries(d.docs))if(!paths.has(path)||typeof content!=='string'||!content.trim()||d.sourceResults[path]?.status!=='acquired')throw Error('Fonte CV non valida');
  }
 }
 if(p.pmds02){
  const c=p.pmds02,expected={projectId:p.id,repository:p.repository,branch:p.branch,adapter:p.adapter,
    readerVersion:'D39-candidate-2',contractVersion:'0.2',profileId:'markdown-git',profileVersion:'1'};
  if(p.privateLocal||!Object.entries(expected).every(([k,v])=>d.identity?.[k]===v)||!d.sourceResults||Object.keys(d.sourceResults).length!==Object.keys(d.docs??{}).length||
    !Object.hasOwn(d.docs||{},c.indexPath)||Object.keys(d.docs).some(x=>!c.allowedPaths.includes(x)))
    throw Error('Identità snapshot PMDS v0.2 non valida');
  for(const [path,content] of Object.entries(d.docs))if(typeof content!=='string'||!content.trim()||
    d.sourceResults[path]?.revision!==d.sha||d.sourceResults[path]?.status!=='acquired')
    throw Error('Revisione PMDS v0.2 incoerente');
 }
 if(p.pmds){
  const expected={projectId:p.id,repository:p.repository,branch:p.branch,adapter:p.adapter};
  if(!Object.entries(expected).every(([k,v])=>d.identity?.[k]===v)||!d.sourceResults||typeof d.docs!=='object'||!d.docs||!Object.hasOwn(d.docs,p.pmds.indexPath??'README.md'))throw Error('Identità snapshot PMDS non valida');
  for(const [path,result] of Object.entries(d.sourceResults)){
   if(result?.revision!==d.sha||!['acquired','missing'].includes(result.status)||(result.status==='acquired')!==Object.hasOwn(d.docs,path))throw Error('Revisione fonte PMDS incoerente');
  }
  for(const [path,content] of Object.entries(d.docs))if(typeof content!=='string'||!content.trim()||d.sourceResults[path]?.status!=='acquired')throw Error('Fonte PMDS non valida');
 }
 return d;
}
function validateModel(m,project=null,snapshot=null){
 const id=m.mode==='pmds-v02'?/^[A-Za-z0-9][A-Za-z0-9_.-]*:[A-Za-z0-9][A-Za-z0-9_.-]*(?:\/[A-Za-z0-9][A-Za-z0-9_.-]*)*:[A-Za-z0-9][A-Za-z0-9_.-]*$/:m.mode==='pmds'?/^[A-Za-z0-9][A-Za-z0-9_.-]*:[A-Za-z0-9][A-Za-z0-9_.-]*:[A-Za-z0-9][A-Za-z0-9_.-]*$/:/^[#A-Za-z0-9_.-]+$/;
 const groupId=/^[#A-Za-z0-9_.:-]+$/;
 if(!(m.records instanceof Map)||!m.records.has(m.defaultSelection)||!m.groups[m.defaultGroup])throw Error('Modello adattatore non valido');
 if(m.semantic!==undefined){
  const semantic=m.semantic,fields=['advancement','authorization','operativity','verification','acceptance','delivery'];
  if(semantic.version!==1||! /^[a-f0-9]{40}$/.test(semantic.revision)||!(semantic.records instanceof Map)||semantic.records.size!==m.records.size||typeof semantic.projectId!=='string')throw Error('Modello semantico D59 non valido');
  if(project&&snapshot&&(semantic.projectId!==project.id||semantic.revision!==snapshot.sha))throw Error('Identità o revisione modello D59 incoerente');
  for(const [key,r] of semantic.records){
   if(!m.records.has(key)||r.id!==key||!r.dimensions||!fields.every(f=>{const c=r.dimensions[f];return c&&Object.hasOwn(c,'value')&&typeof c.classification==='string'&&Array.isArray(c.sources)&&c.sources.every(s=>s.revision===semantic.revision&&typeof s.path==='string'&&Number.isInteger(s.line)&&s.line>0&&(!snapshot||Object.hasOwn(snapshot.docs??{},s.path)))}))throw Error('Dimensione semantica D59 non valida');
  }
  const structure=semantic.structure;
  if(structure!==undefined){
   if(structure.version!==1||structure.projectId!==semantic.projectId||structure.revision!==semantic.revision||!(structure.records instanceof Map)||structure.records.size!==m.records.size||!(structure.aggregates instanceof Map)||structure.aggregates.size!==m.records.size)throw Error('Struttura D59 non valida');
   for(const [key,r] of structure.records){
    if(!m.records.has(key)||r.id!==key||r.identity?.projectId!==semantic.projectId||r.identity.key!==key||!Array.isArray(r.parents)||!Array.isArray(r.children)||[...r.parents,...r.children].some(id=>!m.records.has(id)))throw Error('Identità strutturale D59 non valida');
   }
   if([...structure.aggregates.keys()].some(id=>!m.records.has(id)))throw Error('Perimetro aggregazione D59 non valido');
   for(const a of [structure.total,...structure.aggregates.values()]){
    if(!Array.isArray(a?.ids)||a.ids.length!==a.total||new Set(a.ids).size!==a.total||a.ids.some(id=>!m.records.has(id)))throw Error('Aggregazione D59 non valida');
    for(const tally of [a.counts,a.acceptance])if(!tally||Object.values(tally).some(n=>!Number.isSafeInteger(n)||n<0)||Object.values(tally).reduce((a,b)=>a+b,0)!==a.total)throw Error('Conteggio strutturale D59 non valido');
   }
  }
  if(!['decisions','mandates','faculties','diagnostics'].every(f=>Array.isArray(semantic.governance?.[f]))||!Array.isArray(semantic.scopedPronouncements)||semantic.scopedPronouncements.some(p=>!semantic.records.has(p.subject)))throw Error('Governo D59 non valido');
 }

 for(const [k,v] of m.records){if(!id.test(k)||v.id!==k||typeof v.name!=='string'||typeof v.state!=='string'||!/^https:\/\/github\.com\/[A-Za-z0-9_./#-]+$/.test(v.url))throw Error('Record non valido: '+k)}
 for(const [parent,kids] of Object.entries(m.children)){if(!m.records.has(parent)||kids.some(x=>!m.records.has(x)))throw Error('Gerarchia non valida')}
 const visit=(x,seen=new Set())=>{if(seen.has(x))throw Error('Ciclo gerarchico');for(const kid of m.children[x]||[])visit(kid,new Set([...seen,x]))};for(const k of Object.keys(m.children))visit(k);
 for(const n of m.nodes)if(!m.records.has(n[0])||!Number.isFinite(n[5])||!Number.isFinite(n[6]))throw Error('Nodo non valido');
 for(const [g,ids] of Object.entries(m.groups))if(!groupId.test(g)||!ids.size||![...ids].every(x=>m.nodes.some(n=>n[0]===x)))throw Error('Gruppo grafo non valido');
 if(['pmds','pmds-v02'].includes(m.mode)&&m.edges.some(e=>!m.records.has(e[0])||!m.records.has(e[1])))throw Error('Relazione PMDS non valida');
 return m;
}

// Explicit local-only contract; public snapshot validation remains unchanged.
function validPrivateLists(s){
 return ['issues','prs'].every(k=>{
  const status=s.availability?.[k], stamp=k+'At';
  if(status==='not_acquired')return !Object.hasOwn(s,k)&&!Object.hasOwn(s,stamp);
  if(status!=='acquired'||!Array.isArray(s[k])||!Number.isFinite(Date.parse(s[stamp]))||Date.parse(s[stamp])>Date.parse(s.at))return false;
  const seen=new Set();
  return s[k].every(row=>{
   if(!Number.isSafeInteger(row?.number)||row.number<1||seen.has(row.number)||typeof row.title!=='string'||(k==='prs'&&typeof row.draft!=='boolean'))return false;
   if(Object.keys(row).some(key=>!['number','title',...(k==='prs'?['draft']:[])].includes(key)))return false;
   seen.add(row.number);return true;
  });
 });
}
function validatePrivateSnapshot(d,p){
 const fail=()=>{throw Error('Formato snapshot privato non valido')};
 if(!d||d.schemaVersion!==1||d.kind!=='private-documents'||!/^[a-f0-9]{40}$/.test(d.sha)||!Number.isFinite(Date.parse(d.at))||!Number.isFinite(Date.parse(d.documentsAt))||Date.parse(d.documentsAt)>Date.parse(d.at))fail();
 const identity={projectId:p.id,repository:p.repository,branch:p.branch};
 if(!Object.entries(identity).every(([k,v])=>d.identity?.[k]===v)||!validPrivateLists(d))fail();
 const paths=p.sources.map(s=>s.path);
 if(!paths.length||new Set(paths).size!==paths.length||!d.docs||!d.sourceResults||Object.keys(d.docs).length!==paths.length||Object.keys(d.sourceResults).length!==paths.length)fail();
 for(const path of paths)if(!Object.hasOwn(d.docs,path)||typeof d.docs[path]!=='string'||!d.docs[path].trim()||!Object.hasOwn(d.sourceResults,path)||d.sourceResults[path]?.revision!==d.sha||d.sourceResults[path]?.status!=='acquired')fail();
 return d;
}
