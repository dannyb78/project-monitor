import {visibleLines,section,tables,sheets,anchor} from './markdown.mjs';
const token=/^[A-Za-z0-9][A-Za-z0-9_.-]*$/;
const roles={identity:'identity',identità:'identity',status:'status','stato operativo':'status',roadmap:'roadmap',decisions:'decisions',decisioni:'decisions',instructions:'instructions',istruzioni:'instructions',architecture:'architecture',architettura:'architecture',requirements:'requirements',requisiti:'requirements',tests:'tests',test:'tests',interventions:'interventions',interventi:'interventions',sessions:'sessions',sessioni:'sessions',releases:'releases',release:'releases'};
const aliases=Object.fromEntries(Object.entries({id:'ID',title:'Titolo',type:'Tipo',status:'Stato',namespace:'Namespace',parent:'Genitore',depends_on:'Dipende da',priority:'Priorità',assigned_to:'Responsabile',contributors:'Collaboratori',acceptance:'Accettazione',authorization:'Autorizzazione',delivery:'Distribuzione',operativity:'Operatività',phase:'Fase',category:'Categoria',consolidates:'Consolida',includes:'Include',governed_by:'Governato da',satisfies:'Soddisfa',supersedes:'Sostituisce',evidenced_by:'Evidenza',related_to:'Correlato a',detail_source:'Piano di dettaglio',benefit:'Beneficio',execution_risk:'Rischio di esecuzione',effort:'Impegno',date:'Data',authority:'Autorità',content:'Contenuto'}).flatMap(([k,v])=>[[k,k],[v.toLowerCase(),k]]));
const norm=s=>String(s).trim().toLowerCase();
const dict=(en,it)=>Object.fromEntries(en.split(',').flatMap((x,i)=>[[x,x],[it.split(',')[i],x]]));
const advancement=dict('proposed,planned,in_progress,in_review,completed,suspended,cancelled,superseded','proposto,pianificato,in corso,in verifica,completato,sospeso,annullato,superato');
const decision=dict('proposed,approved,rejected,suspended,revoked,superseded','proposto,approvato,respinto,sospeso,revocato,superato');
const dimensions={
 acceptance:dict('not_required,not_submitted,pending,accepted_with_reservations,accepted,rejected,unknown','non richiesta,non sottoposta,in attesa,accettata con riserva,accettata,respinta,non determinabile'),
 authorization:dict('not_required,pending,granted,denied,revoked,unknown','non richiesta,in attesa,concessa,negata,revocata,non determinabile'),
 delivery:dict('local,remote_branch,pull_request,integrated,published,unknown','locale,branch remoto,pull request,integrato,pubblicato,non determinabile'),
 operativity:dict('clear,at_risk,blocked,unknown','libero,a rischio,bloccato,non determinabile'),
 priority:dict('very_high,high,medium,low,very_low','molto alta,alta,media,bassa,molto bassa')
};
const types=new Set('project milestone task requirement decision risk blocker checkpoint evidence workstream session issue pull_request'.split(' '));
const missing=v=>v===undefined||v.trim()==='';
const sentinel=v=>missing(v)?'missing':v==='—'?'not_applicable':norm(v)==='nessuno'?'none':norm(v)==='non determinabile'||v==='unknown'?'unknown':null;
const link=/^\[[^\]]+\]\(([^\s()]+)\)$/;
const own=(o,k)=>Object.hasOwn(o,k)?o[k]:undefined;
function diag(list,severity,code,source={},record){list.push({severity,code,path:source.path??null,line:source.line??null,revision:source.revision??null,record:record??null})}
export function resolveLocal(from,href){
  if(typeof href!=='string'||/^[\/\\]|[\\%?:]|[\u0000-\u0020]/.test(href))return null;
  const [file,fragment,...extra]=href.split('#');if(extra.length||fragment==='')return null;
  const parts=file?from.split('/').slice(0,-1):from.split('/');
  if(file)for(const p of file.split('/')){if(!p||p==='.')continue;if(p==='..'){if(!parts.length)return null;parts.pop()}else if(/^[\w.-]+$/.test(p))parts.push(p);else return null}
  const path=parts.join('/');return /\.md$/i.test(path)?{path,section:fragment||null}:null;
}
function fieldTable(lines){
 const t=tables(lines).find(t=>['campo','field'].includes(norm(t.header[0]))&&['valore','value'].includes(norm(t.header[1])));
 return t?Object.fromEntries(t.body.filter(r=>r.values.length===2).map(r=>[norm(r.values[0]),r.values[1]])):null;
}
export function discover(indexText,{projectId,indexPath='README.md',sections={},revision}={}){
 const diagnostics=[],src={path:indexPath,revision},lines=visibleLines(indexText);
 const identity=fieldTable(section(lines,'Standard documentale').lines);
 if(!identity||norm(identity.standard??'')!=='pmds'||identity['versione standard']!=='0.1'){diag(diagnostics,'critical','VERSION_UNSUPPORTED',src);return {diagnostics,sources:[]}}
 if(identity['identificativo progetto']!==projectId||!token.test(projectId))diag(diagnostics,'error','IDENTITY_MISMATCH',src);
 const s=section(lines,'Fonti ufficiali'), table=tables(s.lines).find(t=>norm(t.header[0])==='ruolo'&&norm(t.header[1])==='documento'&&norm(t.header[2])==='namespace');
 const sources=[{path:indexPath,role:'identity',namespace:'default',section:null,required:true}];
 if(!table)diag(diagnostics,'critical','SOURCE_INDEX_MISSING',src);
 for(const row of table?.body??[]){
  const [r,doc,ns]=row.values,role=own(roles,norm(r)),href=doc?.match(link)?.[1],loc=resolveLocal(indexPath,href);
  const at={...src,line:row.line};
  if(!role||!loc||!token.test(ns??'')){diag(diagnostics,'error','SOURCE_INVALID',at);continue}
  const source={...loc,role,namespace:ns,section:loc.section??sections[role]??null,required:['identity','roadmap','decisions','status'].includes(role)};
  if(sources.some(x=>x.role===role&&x.path===source.path&&x.namespace===ns&&x.section===source.section))diag(diagnostics,'error','SOURCE_DUPLICATE',at);else sources.push(source);
 }
 for(const role of ['roadmap','decisions','status'])if(!sources.some(x=>x.role===role))diag(diagnostics,'critical','SOURCE_REQUIRED',src,role);
 return {identity,sources,diagnostics};
}
function extract(lines,source,diagnostics){
 const raw=[];
 for(const t of tables(lines)){
  const fields=t.header.map(x=>own(aliases,norm(x))??x);
  if(!fields.includes('id')&&!fields.includes('type'))continue;
  if(!fields.includes('id')||!fields.includes('type')||new Set(fields).size!==fields.length){diag(diagnostics,'error','TABLE_INVALID',{...source,line:t.line});continue}
  for(const row of t.body){if(row.values.length!==fields.length){diag(diagnostics,'error','TABLE_ROW_INVALID',{...source,line:row.line});continue}raw.push({entries:t.header.map((k,i)=>[k,row.values[i]]),line:row.line})}
 }
 return [...raw,...sheets(lines)].map(x=>{
  const fields=Object.create(null),extra=Object.create(null);
  for(const [k,v] of x.entries){const key=own(aliases,norm(k));if(!key){extra[k]=v;diag(diagnostics,'warning','FIELD_UNSUPPORTED',{...source,line:x.line});continue}if(Object.hasOwn(fields,key))diag(diagnostics,'error','FIELD_DUPLICATE',{...source,line:x.line});fields[key]=v}
  return {fields,extra,source:{...source,line:x.line}};
 });
}
export function interpretPMDS(snapshot,config){
 const {projectId,indexPath='README.md',sections={},historicalDecisionExceptions=[]}=config;
 const revision=snapshot.sha,documents=snapshot.docs??{},diagnostics=[],records=new Map(),sources=[],checkpoint=[];
 const found=discover(own(documents,indexPath)??'',{projectId,indexPath,sections,revision});diagnostics.push(...found.diagnostics);
 const visited=new Set(),active=new Set();
 const walk=(descriptor,depth=0)=>{
  const source={...descriptor,revision},key=JSON.stringify([source.path,source.section?anchor(source.section):null,source.namespace,source.role]);
  if(active.has(key)){diag(diagnostics,'error','DELEGATION_CYCLE',source);return}
  if(visited.has(key))return;
  if(depth>16||visited.size>=128){diag(diagnostics,'critical','SOURCE_LIMIT',source);return}
  visited.add(key);active.add(key);sources.push(source);
  const doc=own(documents,source.path);
  if(typeof doc!=='string'||!doc.trim()){diag(diagnostics,source.required?'critical':'warning',source.required?'SOURCE_REQUIRED':'SOURCE_OPTIONAL_MISSING',source);active.delete(key);return}
  let lines=visibleLines(doc);
  if(source.section){const hit=section(lines,source.section);if(hit.count!==1){diag(diagnostics,'error',hit.count?'ANCHOR_AMBIGUOUS':'SECTION_MISSING',source);active.delete(key);return}lines=hit.lines}
  if(source.role==='status'){
   const fields=fieldTable(lines);
   if(!fields)diag(diagnostics,'error','CHECKPOINT_INVALID',source);else checkpoint.push({fields,source});
  }
  if(['roadmap','decisions','requirements','tests','interventions','sessions','releases'].includes(source.role)){
   if(!source.section){diag(diagnostics,'error','SECTION_REQUIRED',source);active.delete(key);return}
   for(const entry of extract(lines,source,diagnostics)){
    const {fields:f,extra,source:at}=entry,id=f.id,ns=f.namespace??source.namespace,type=f.type;
    if(!token.test(id??'')||!token.test(ns??'')){diag(diagnostics,'error','ID_INVALID',at,id);continue}
    const k=projectId+':'+ns+':'+id;
    if(records.has(k)){diag(diagnostics,'error','RECORD_DUPLICATE',at,k);continue}
    if(!types.has(type)||missing(f.title)||missing(f.status)){diag(diagnostics,'error','FIELD_REQUIRED',at,k);continue}
    const state=own(type==='decision'?decision:advancement,norm(f.status));
    if(!state){diag(diagnostics,'error','STATUS_INVALID',at,k)}
    const record={key:k,id,namespace:ns,type,title:f.title,status:state??'unknown',raw:f,extra,source:at,classification:'documented',rule:'declared-record',dimensions:{},references:{}};
    records.set(k,record);
    if(!sentinel(f.evidenced_by))record.evidence={raw:f.evidenced_by,classification:'documented',verification:'unknown',source:at};
    for(const [name,map] of Object.entries(dimensions)){
     const value=f[name],special=sentinel(value);if(special){if(special!=='missing')record.dimensions[name]={value:special,raw:value};continue}
     const canonical=own(map,norm(value));
     if(canonical)record.dimensions[name]={value:canonical,raw:value};
     else{record.dimensions[name]={value:'unknown',raw:value};diag(diagnostics,name==='priority'?'warning':'error',name==='priority'?'PRIORITY_UNMAPPED':'DIMENSION_UNSUPPORTED',at,k)}
    }
    if(type==='decision'){
     if(sentinel(f.content))diag(diagnostics,'error','DECISION_CONTENT_REQUIRED',at,k);
     if(state==='approved'&&(!/^\d{4}-\d{2}-\d{2}$/.test(f.date??'')||!Number.isFinite(Date.parse(f.date))||new Date(f.date).toISOString().slice(0,10)!==f.date||sentinel(f.authority))){
      const historical=historicalDecisionExceptions.includes(k)&&sentinel(f.date)==='unknown'&&!sentinel(f.authority);
      diag(diagnostics,historical?'warning':'error',historical?'HISTORICAL_DATE_UNKNOWN':'DECISION_RATIFICATION_INVALID',at,k);
     }
    }
    if(f.detail_source&&!sentinel(f.detail_source)){
     const loc=resolveLocal(source.path,f.detail_source.match(link)?.[1]);
     if(!loc){diag(diagnostics,'error','DELEGATION_INVALID',at,k)}else walk({...loc,section:loc.section??sections[source.role]??null,role:source.role,namespace:ns,required:true},depth+1);
    }
    for(const name of ['consolidates','includes'])if(f[name]&&!sentinel(f[name]))diag(diagnostics,'warning','ADVANCED_FIELD_UNSUPPORTED',at,k);
   }
  }
  active.delete(key);
 };
 for(const s of found.sources)walk(s);
 for(const r of records.values()){
  for(const name of ['parent','depends_on','governed_by','satisfies','supersedes','related_to']){
   const raw=r.raw[name];if(sentinel(raw)){r.references[name]={kind:sentinel(raw),keys:[]};continue}
   const keys=[],unresolved=[];
   const refs=raw.split(',').map(x=>x.trim());
   if(name==='parent'&&refs.length>1)diag(diagnostics,'error','PARENT_MULTIPLE',r.source,r.key);
   for(const ref of refs){
    const p=ref.split(':'),parts=p.length===1?[projectId,r.namespace,p[0]]:p.length===2?[projectId,...p]:p;
    if(parts.length!==3||!parts.every(x=>token.test(x))){diag(diagnostics,'error','REFERENCE_INVALID',r.source,r.key);continue}
    if(parts[0]!==projectId){diag(diagnostics,'warning','CROSS_PROJECT_UNSUPPORTED',r.source,r.key);unresolved.push(ref);continue}
    const k=parts.join(':');if(!records.has(k)){diag(diagnostics,'warning','REFERENCE_UNRESOLVED',r.source,r.key);unresolved.push(ref);continue}
    if(name==='depends_on'&&records.get(k).type==='decision'){diag(diagnostics,'error','DEPENDENCY_TYPE_INVALID',r.source,r.key);continue}
    if(!keys.includes(k))keys.push(k);
   }
   r.references[name]={kind:'explicit',keys,unresolved};
  }
 }
 for(const name of ['parent','depends_on']){
  const visiting=new Set(),done=new Set();
  const dfs=k=>{if(visiting.has(k)){diag(diagnostics,'error',name==='parent'?'HIERARCHY_CYCLE':'DEPENDENCY_CYCLE',records.get(k).source,k);return}if(done.has(k))return;visiting.add(k);for(const n of records.get(k).references[name].keys)dfs(n);visiting.delete(k);done.add(k)};
  for(const k of records.keys())dfs(k);
 }
 // The check is derived, never overwrites documented advancement or authorization.
 for(const r of records.values()){
  const d=r.references.depends_on;
  r.dependencyCheck={classification:'inferred',rule:'simple-all-completed',value:d.kind==='none'||d.kind==='not_applicable'?'satisfied':d.kind!=='explicit'||d.unresolved?.length?'unknown':d.keys.every(k=>records.get(k).status==='completed')?'satisfied':'unsatisfied'};
 }
 const valid=!diagnostics.some(d=>d.severity==='error'||d.severity==='critical');
 return {valid,identity:found.identity,records,sources,checkpoint,diagnostics,revision,acquiredAt:snapshot.at};
}
