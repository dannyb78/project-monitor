// D59 P04 — additive, project-local structure; never effects a transition.
const kinds=new Set(['project','milestone','task','workstream','session','requirement','decision','risk','blocker','checkpoint','evidence','issue','pull_request']);
const strategic=new Set(['version','line','phase','activity_group']);
const current=(s,revision)=>s?.path&&Number.isInteger(s.line)&&s.line>0&&s.revision===revision;
const refs=(r,revision,field)=>[...new Map([r.source,...(r.propertyProvenance?.[field]?.sources??[])].filter(s=>current(s,revision)).map(s=>[JSON.stringify([s.path,s.line,s.revision]),{path:s.path,line:s.line,revision}])).values()];
const claim=(value,raw,sources,classification='documented')=>({value,raw,sources,classification:value==null?'unknown':classification});
const historical=r=>r.propertyProvenance?.state?.validity==='historical';
const cvTypes={Milestone:'milestone',Attività:'task',Decisione:'decision',Issue:'issue'};
function describe(r,profile,nodeType,revision){
 const id=r.displayId??r.id, source=refs(r,revision,profile==='cv'?'name':'type');
 if(profile==='cv'&&!source.length&&['cv-phase-table','cv-task-table'].includes(r.propertyProvenance?.state?.rule)&&r.propertyProvenance.state.reason!=='conflict')source.push(...refs(r,revision,'state'));
 const type=kinds.has(r.type)?r.type:profile==='cv'?(cvTypes[nodeType]??(/^I\d+(?:bis|\.\d+[a-z]?)?$/.test(id)?'task':null)):null;
 // A version identifier is not a title, nor proof that versions form a hierarchy.
 const typedCategory=typeof r.raw?.category==='string'&&strategic.has(r.raw.category)?r.raw.category:null;
 const strat=profile==='cv'&&type==='milestone'&&/^v\d+(?:\.\d+)+[a-z]?$/.test(id)&&source.length?'version':
  profile==='ha'&&type==='milestone'?'phase':profile==='ha'&&type==='task'?'activity_group':typedCategory;
 const version=strat==='version'&&/^v\d+(?:\.\d+)+[a-z]?$/.test(id)?id:null;
 const declarations=[];
 if(profile==='cv'&&r.condition&&source.length&&r.propertyProvenance?.state?.reason!=='conflict')declarations.push({kind:'exit_note',raw:r.condition,sources:source});
 if(profile==='ha'&&r.raw?.dependenciesRaw&&source.length)declarations.push({kind:'dependency_note',raw:r.raw.dependenciesRaw,sources:source});
 // Additional PMDS fields are preserved, not reinterpreted as standard grammar.
 for(const [key,raw] of Object.entries(r.extra??{}))if(/condition|condizion|recurr|ricorren|residu/i.test(key))declarations.push({kind:'uninterpreted_field',field:key,raw,sources:source});
 const recurrence=profile==='ha'&&/^(?:attività )?ricorrente$/i.test(r.raw?.type??'')&&source.length?
  claim('definition',r.raw.type,source):claim(null,null,[]);
 return {id:r.id,identity:{projectId:null,key:r.id,localId:id,title:r.name??null,namespace:null},line:claim(null,null,[]),type:claim(type,r.type??nodeType??null,source,source.length?'derived':'legacy'),
  strategicType:claim(strat,strat==='version'?id:r.raw?.type??null,source,'derived'),version:claim(version,version,source,'derived'),
  referenceOnly:!!r.referenceOnly,historical:historical(r),recurrence,conditions:declarations,residuals:[]};
}
// Only a complete, bounded and explicitly included version range is expanded.
// Do not derive a parent from a shared prefix alone.
function cvRange(raw){
 const m=/^Include\s+(v\d+\.\d+)\.(\d+)\s*[–—-]\s*(v\d+\.\d+)\.(\d+)(?=\s*[;.]|\s*$)/i.exec(raw??'');
 if(!m||!Number.isSafeInteger(+m[2])||!Number.isSafeInteger(+m[4])||m[1]!==m[3]||+m[4]<+m[2]||+m[4]-+m[2]>100)return [];
 return Array.from({length:+m[4]-+m[2]+1},(_,i)=>m[1]+'.'+(+m[2]+i));
}
export function structuralModel(records,dimensions,{profile,projectId,revision,children={},nodes=[],edges=[],nativeRecords,relations=[],conditions=[],conditionResults=new Map(),declarations=[],closureGroups=[]}){
 const entries=new Map(),diagnostics=[],hierarchy=[],parents=new Map(),kids=new Map(),links=new Set();
 const nodeTypes=new Map(nodes.map(n=>[n[0],n[2]]));
 for(const [key,r] of records){
  const n=describe(r,profile,nodeTypes.get(key),revision),native=nativeRecords?.get(key);
  n.identity.projectId=projectId;n.identity.namespace=native?.namespace??(profile==='ha'?key.slice(projectId.length+1).split(':')[0]:profile);
  n.identity.localId=native?.id??n.identity.localId;
  entries.set(key,n);parents.set(key,new Set());kids.set(key,new Set());
 }
 function link(parent,child,classification,sources=[]){
  const tuple=JSON.stringify([parent,child]);
  if(links.has(tuple))return;
  links.add(tuple);
  const known=entries.has(parent)&&entries.has(child);
  hierarchy.push({parent,child,classification,sources,resolved:known&&classification!=='unknown'});
  if(!known||classification==='unknown'){diagnostics.push({code:'STRUCTURE_UNRESOLVED_PARENT',parent,child});return}
  if(classification==='historical'||classification==='unknown')return;
  parents.get(child).add(parent);kids.get(parent).add(child);
 }
 for(const [parent,ids] of Object.entries(children))for(const child of ids){
  const r=records.get(child),src=r?refs(r,revision,profile==='cv'?'name':'type'):[];
  let classification='documented';
  if(profile==='cv'){
   const p=r?.propertyProvenance?.state;
   // M02 phase outcome table and M03 hierarchy table, not a hardcoded detail.
   const explicit=parent==='M03'&&r?.propertyProvenance?.name?.rule==='cv-task-table'||
    parent==='M02'&&p?.rule==='cv-phase-table'&&!child.includes('.');
   const statusSources=r?refs(r,revision,'state'):[];
   if(explicit&&statusSources.length&&p?.reason!=='conflict'){link(parent,child,'documented',statusSources);continue}
   classification='historical';
  }else if(!src.length)classification='unknown';
  link(parent,child,classification,src);
 }
 // Unresolved native parent declarations remain visible.
 for(const [key,r] of nativeRecords??[]){
  const p=r.references?.parent, unresolved=Array.isArray(p)?p.filter(x=>!x.resolved):p?.unresolved??[];
  for(const u of unresolved)link(typeof u==='string'?u:u.key??u.raw??'(unknown)',key,'unknown',refs(records.get(key),revision,'type'));
 }
 if(profile==='cv')for(const [id,r] of records){
  const source=refs(r,revision,'name');
  if(!source.length||r.propertyProvenance?.state?.reason==='conflict')continue;
  for(const child of cvRange(r.condition))link(id,child,'documented',source);
  // Preserve explicit unallocated residues, without inventing target or closure.
  for(const match of (r.condition??'').matchAll(/(#\d+)\s+resta da collocare\b/gi)){
   entries.get(id).residuals.push({reference:match[1],target:null,kind:'unallocated',raw:match[0],sources:source,transfer:'unknown'});
  }
 }
 // E2 relations are distinct from hierarchy, including scoped consolidation.
 const nativeTuples=new Set(relations.map(r=>JSON.stringify([r.source.key,r.target.key,r.predicate])));
 const relationships=edges.filter(e=>!['include','gerarchia'].includes(e[2])&&!nativeTuples.has(JSON.stringify(e))).map(([from,to,predicate])=>({from,to,predicate,classification:'legacy_projection',resolved:entries.has(from)&&entries.has(to)}));
 for(const r of relations)relationships.push({id:r.id,from:r.source.key,to:r.target.key,predicate:r.predicate,scope:r.scope,qualification:r.qualification,effective:r.effective,coverage:r.coverage,validFrom:r.validFrom,validUntil:r.validUntil,source:r.sourceRef,resolved:r.source.resolved&&r.target.resolved});
 for(const c of conditions)if(entries.has(c.activity.key)&&current(c.source,revision))entries.get(c.activity.key).conditions.push({kind:'declared_condition',id:c.id,transition:c.transition,group:c.group,subject:c.subject.key,resolved:c.subject.resolved,predicate:c.predicate,scope:c.scope,subjectRevision:c.revisionRef?.value??null,raw:c.note,sources:[c.source]});
 // Typed declarations are internal profile outputs, not new PMDS tokens.
 // Validate scope and provenance before admitting them; preserve unresolved targets.
 for(const d of declarations){
  if(!entries.has(d.subject)||!current(d.source,revision))continue;
  const n=entries.get(d.subject),sources=[d.source];
  if(d.kind==='strategic_type'&&strategic.has(d.value))n.strategicType=claim(d.value,d.raw,sources);
  if(d.kind==='version'&&typeof d.value==='string')n.version=claim(d.value,d.raw,sources);
  if(d.kind==='line'&&typeof d.value==='string')n.line=claim(d.value,d.raw,sources);
  if(d.kind==='recurrence'&&['definition','execution'].includes(d.value)){
   n.recurrence={...claim(d.value,d.raw,sources),definition:d.definition??null,period:d.period??null,
    resolved:d.value==='definition'||entries.has(d.definition)};
  }
  if(d.kind==='residual'){
   const resolved=typeof d.target==='string'&&entries.has(d.target);
   n.residuals.push({kind:'residual',reference:d.reference??null,target:resolved?d.target:null,targetReference:d.target??null,
    transfer:d.transfer==='declared'?'declared':'unknown',resolved,scope:d.scope??null,raw:d.raw??null,sources,authorityEffect:'not_determined'});
  }
  if(d.kind==='condition')n.conditions.push({kind:'declared_note',raw:d.raw??null,transition:d.transition??null,sources});
 }
 for(const [id,n] of entries){
  n.parents=[...parents.get(id)];n.children=[...kids.get(id)];
  n.conditionResults={...(conditionResults.get(id)??{})};
  const d=records.get(id).dependencyCheck;
  n.prerequisiteState=profile==='pmds'?d?.value??null:null;
 }
 // Kahn detects cycles (and descendants whose ordering depends on them).
 const degrees=new Map([...parents].map(([id,p])=>[id,p.size])),queue=[...degrees].filter(([,n])=>n===0).map(([id])=>id);
 for(let i=0;i<queue.length;i++)for(const child of kids.get(queue[i])){const d=degrees.get(child)-1;degrees.set(child,d);if(d===0)queue.push(child)}
 const invalid=new Set([...degrees].filter(([,n])=>n>0).map(([id])=>id));
 if(invalid.size)diagnostics.push({code:'STRUCTURE_CYCLE_OR_DEPENDENT',ids:[...invalid]});
 const nonterminal=new Set();
 for(const [id,n] of entries)if(['task','milestone','workstream'].includes(n.type.value)){
  const pending=[...parents.get(id)],seen=new Set();
  while(pending.length){const p=pending.pop();if(seen.has(p))continue;seen.add(p);nonterminal.add(p);pending.push(...parents.get(p))}
 }
 const unit=profile==='ha'?'intervention_group':'terminal_task';
 function aggregate(root=null){
  const reached=new Set(),pending=root===null?[...entries.keys()]:[root];
  while(pending.length){const id=pending.pop();if(reached.has(id)||!entries.has(id))continue;reached.add(id);pending.push(...kids.get(id))}
  const ids=[],excluded=[],counts=Object.create(null),acceptance=Object.create(null);
  for(const id of reached){
   const n=entries.get(id),d=dimensions.get(id)?.dimensions;
   if(n.type.value!=='task'||nonterminal.has(id))continue;
   const state=d?.advancement.value??'unknown';
   const reason=invalid.has(id)?'invalid_hierarchy':n.referenceOnly?'reference_only':n.historical?'historical':!n.type.sources.length?'unverified_identity':n.recurrence.value==='definition'?'recurring_definition':['proposed','cancelled','superseded'].includes(state)?state:null;
   if(reason){excluded.push({id,reason});continue}
   ids.push(id);counts[state]=(counts[state]??0)+1;
   const a=d?.acceptance.value??'unknown';acceptance[a]=(acceptance[a]??0)+1;
  }
  return {unit,ids,total:ids.length,counts,acceptance,excluded,classification:'derived',coverage:hierarchy.some(h=>(!h.resolved||h.classification==='historical'||h.classification==='unknown')&&(root===null||reached.has(h.parent)||reached.has(h.child)))||[...reached].some(k=>invalid.has(k))?'partial':'interpreted_scope',progress:null};
 }
 const closures=closureGroups.filter(g=>current(g.decisionSource,revision)&&g.subjects.every(id=>entries.has(id))).map(g=>({
  ...g,transfers:g.transfers.filter(t=>current(t.source,revision)).map(t=>({...t,target:entries.has(t.target)?t.target:null,authorityEffect:'not_determined'})),authorityEffect:'not_determined'
 }));
 const aggregates=new Map([...entries.keys()].map(id=>[id,aggregate(id)]));
 return {version:1,projectId,revision,records:entries,hierarchy,relationships,closures,roots:[...parents].filter(([id,p])=>!p.size&&!invalid.has(id)).map(([id])=>id),aggregates,total:aggregate(),diagnostics};
}
