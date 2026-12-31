// PMDS 0.2 interpreter: immutable source documents -> semantic candidate.
// Independent of the v0.1 parser. Never fetches, changes documents or grants access.
import {documentSections,readIndex,indexSources,selectedTables,tablesInSection,FIELD_ALIASES,canonicalPath,markdownLink,TOKEN,NS} from './grammar.mjs';
import {STATES,ENUMS,SCALAR_FIELDS,normalizeEnum,isDate,canonicalRevision,canonicalIssue,triAnd,triOr,validRef,parseRefList,semanticDiagnostic} from './semantics.mjs';
import {readerManifest,capabilityStatus,validateReaderManifest} from './manifest.mjs';
const requiredFamilies={
  roadmap:{must:['id','title','type','status'],discriminator:['id'],competence:'advancement'},
  decisions:{must:['id','title','type','status','content'],discriminator:['id'],competence:'decision'},
  status:{must:['field','value'],discriminator:['field','value'],competence:'checkpoint'},
  relations:{must:['id','source','predicate','target'],discriminator:['id','predicate','target'],competence:'relations',cap:'E2'},
  conditions:{must:['id','activity','transition','group','subject','predicate'],discriminator:['id','activity','predicate'],competence:'dependencies',cap:'E3'},
  pronouncements:{must:['id','subject','dimension','scope','revision','outcome','authority','date'],discriminator:['id','dimension','outcome'],competence:'verification',cap:'E4'},
  revisions:{must:['id','subject','local_revision','evidence'],discriminator:['id','local_revision'],competence:'revisions',cap:'E5'},
  issue_links:{must:['id','activity','repository','issue'],discriminator:['id','repository','issue'],competence:'issue_links',cap:'E9'},
  issue_priority:{must:['repository','issue','priority'],discriminator:['repository','issue'],competence:'issue_priority',cap:'E9'},
  priority_mapping:{must:['local_value','canonical_value'],discriminator:['local_value','canonical_value'],competence:'priority'},
  contributions:{must:['reference','property','value'],discriminator:['reference','property'],competence:null},
  delegations:{must:['reference','property','document','section'],discriminator:['reference','property'],competence:null}
};
const advancedPredicates=new Set(['related_to','governed_by','contributes_to','supersedes','consolidates']);
const transitions=new Set(['start','implement','verify','accept','integrate','publish','close']);
const outcomeEnums={
  verification:['passed','failed','inconclusive'],
  acceptance:['accepted','accepted_with_reservations','rejected'],
  authorization:['granted','denied','revoked'],
  delivery:['local','remote_branch','pull_request','integrated','published']
};
function rowKey(f,s,projectId){if(!TOKEN.test(f.id||''))throw Error('RECORD_INVALID');return projectId+':'+s.namespace+':'+f.id;}
function checkDate(v){if(v&&!isDate(v))throw Error('RECORD_INVALID');}
function normalizePriority(v,mapping){
  if(!v)return {raw:null,value:null,classification:'not_documented'};
  const known=normalizeEnum(v,ENUMS.priority.split(' '));
  if(known!==undefined)return {raw:v,value:known==='unknown'?null:known,classification:known==='unknown'?'documented_unknown':'documented'};
  const mapped=mapping?.get(v);
  return {raw:v,value:mapped??null,classification:mapped?'mapped':'unmapped'};
}
function relationEffective(from,to,acquiredAt){
  if(!from&&!to)return true;
  if(!acquiredAt||!Number.isFinite(Date.parse(acquiredAt)))return null;
  const compare=(bound,lower)=>{
    if(!bound)return true;
    if(/^\d{4}-\d{2}-\d{2}$/.test(bound)){
      // Date-only and timestamp have different precision: exact boundary day is unknown.
      const day=acquiredAt.slice(0,10);
      if(day===bound)return null;
      return lower?day>bound:day<bound;
    }
    const value=Date.parse(bound),at=Date.parse(acquiredAt);
    return Number.isFinite(value)?lower?at>=value:at<=value:null;
  };
  return triAnd([compare(from,true),compare(to,false)]);
}
function processCandidate(snapshot,project,options={}){
  const diagnostics=[],revision=snapshot?.sha;
  const report=(code,severity='error',where={},category='semantic')=>diagnostics.push(semanticDiagnostic(code,
    ['REVISION_INCONSISTENT','VERSION_UNSUPPORTED','REQUIRED_SOURCE_UNAVAILABLE'].includes(code)?'critical':severity,{...where,revision},category));
  const result={valid:false,contractVersion:'0.2',profileId:'markdown-git',profileVersion:'1',
    identity:null,revision,acquiredAt:snapshot?.at??null,
    records:new Map(),relations:[],conditions:[],conditionResults:new Map(),pronouncements:[],
    effectivePronouncements:new Map(),revisions:[],issues:[],issuePriorities:[],
    checkpoint:null,sources:[],provenance:new Map(),diagnostics,fronts:[],
    availability:{issues:'not_acquired',prs:'not_acquired'},coverage:{},modelVersion:'PMDS-v0.2/1'};
  const fail=(e,where={})=>{report(String(e?.message||e).match(/^[A-Z_]+$/)?.[0]??'RECORD_INVALID','error',where,'structural');};
  try{
    if(!/^[a-fA-F0-9]{40}$/.test(revision||''))throw Error('REVISION_INCONSISTENT');
    if(!snapshot.docs||typeof snapshot.docs!=='object'||!project||!project.id||!TOKEN.test(project.id))throw Error('RECORD_INVALID');
    if(project.accessClass==='private'&&options.policy?.access==='revoked'){
      report('ACCESS_REVOKED','critical',{},'security');return result;
    }
    if(project.accessClass==='private'&&options.policy&&options.policy.access!==true){
      report('ACCESS_UNCERTAIN','critical',{},'security');return result;
    }
    if(project.accessClass==='private'&&(!options.policy||options.policy.access!==true||options.policy.use!==true||options.policy.disclosure!==true)){
      report('DISCLOSURE_UNAUTHORIZED','critical',{},'security');return result;
    }
    if(project.accessClass!==undefined&&!['public','private'].includes(project.accessClass))throw Error('ACCESS_UNCERTAIN');
    const manifest=validateReaderManifest(options.readerManifest??readerManifest);
    if(!['supported','partial'].includes(capabilityStatus(manifest,'N0')))throw Error('CAPABILITY_LIMIT');
    for(const id of project.requiredCapabilities??[]){
      if(!['supported','partial'].includes(capabilityStatus(manifest,id)))throw Error('CAPABILITY_LIMIT');
    }
    const originals=new Map(),canonical=new Map();
    for(const {origin,canon} of project.idMappings??[]){
      if(!TOKEN.test(origin??'')||!TOKEN.test(canon??''))throw Error('RECORD_INVALID');
      if(originals.has(origin)&&originals.get(origin)!==canon)throw Error('REFERENCE_AMBIGUOUS');
      if(canonical.has(canon)&&canonical.get(canon)!==origin)throw Error('MAPPING_COLLISION');
      originals.set(origin,canon);canonical.set(canon,origin);
    }
    if([...originals].some(([a,b])=>a!==b))throw Error('CAPABILITY_LIMIT');
    const indexPath=project.indexPath??'README.md';
    if(canonicalPath('README.md',indexPath)!==indexPath)throw Error('PATH_INVALID');
    if(!Object.hasOwn(snapshot.docs,indexPath))throw Error('REQUIRED_SOURCE_UNAVAILABLE');
    if(new TextEncoder().encode(snapshot.docs[indexPath]).length>2097152)throw Error('CAPABILITY_LIMIT');
    if(snapshot.sourceResults)for(const path of Object.keys(snapshot.docs)){
      const meta=snapshot.sourceResults[path];
      if(meta?.revision!==revision||meta.status!=='acquired')throw Error('REVISION_INCONSISTENT');
    }
    const index=readIndex(snapshot.docs[indexPath],indexPath);
    if(index.contractVersion!=='0.2')throw Error('VERSION_UNSUPPORTED');
    if(index.projectId!==project.id)throw Error('RECORD_INVALID');
    result.identity={projectId:index.projectId,contractVersion:'0.2',profileId:'markdown-git',profileVersion:'1'};
    const sources=indexSources(index);
    if(new Set([indexPath,...sources.map(s=>s.path)]).size>128)throw Error('CAPABILITY_LIMIT');
    const required=new Set(['roadmap','decisions','status']);
    const documents=new Map([[indexPath,index.document]]);
    for(const s of sources){
      if(s.role==='tests'&&s.competence.length===1&&s.competence[0]==='evidence'&&!Object.hasOwn(snapshot.docs,s.path)){
        report('OPTIONAL_SOURCE_UNAVAILABLE','warning',{path:s.path});continue;
      }
      if(s.role==='tests'&&s.competence.join()==='evidence'){
        report('CAPABILITY_LIMIT','warning',{path:s.path,scope:'evidence'});continue;
      }
      if(!Object.hasOwn(requiredFamilies,s.role)){report('CAPABILITY_LIMIT','error',{path:s.path,line:s.line});continue;}
      if(!s.competence.includes(requiredFamilies[s.role].competence)&&requiredFamilies[s.role].competence){
        if(!(s.role==='pronouncements'&&s.competence.some(c=>['acceptance','authorization','delivery'].includes(c))))
          report('PRIMARY_CONFLICT','error',{path:s.path,line:s.line});
      }
      if(!Object.hasOwn(snapshot.docs,s.path)){report('REQUIRED_SOURCE_UNAVAILABLE','error',{path:s.path});continue;}
      if(typeof snapshot.docs[s.path]!=='string'||new TextEncoder().encode(snapshot.docs[s.path]).length>2*1024*1024){
        report('CAPABILITY_LIMIT','error',{path:s.path});continue;
      }
      if(snapshot.sourceResults?.[s.path]&&(snapshot.sourceResults[s.path].revision!==revision||snapshot.sourceResults[s.path].status!=='acquired')){
        report('REVISION_INCONSISTENT','error',{path:s.path});continue;
      }
      if(!documents.has(s.path))documents.set(s.path,documentSections(snapshot.docs[s.path]));
      required.delete(s.role);
    }
    if(diagnostics.some(d=>d.severity==='critical'))return result;
    for(const role of required)report('SECTION_MISSING','error',{scope:role});
    result.sources=sources;
    // Declared documents cannot silently hide an advanced signed table in an
    // undeclared section. Ordinary unrelated tables remain ignored.
    const declaredSections=new Set(sources.map(x=>x.path+'|'+x.section));
    const aliasNames=new Map();
    for(const [field,label] of Object.entries(FIELD_ALIASES)){
      aliasNames.set(field.toLowerCase(),field);aliasNames.set(label.toLowerCase(),field);
    }
    const advancedRoles=['relations','conditions','pronouncements','revisions','issue_links',
      'issue_priority','priority_mapping','contributions','delegations'];
    for(const [path,doc] of documents){
      for(const line of doc.lines){
        for(const [,target] of line.text.matchAll(/\]\(([^()\s]+)\)/g)){
          if(!target.startsWith('.')&&!target.startsWith('/'))continue;
          try{canonicalPath(path,target);}catch{report('LINK_OUT_OF_SCOPE','warning',{path,line:line.line});}
        }
      }
      for(const heading of doc.heads){
        if(heading.title==='Requisiti di autorizzazione'||heading.title==='Evidenze'){
          // Advisory observations only. Never grant authorization or dereference a link.
          for(const table of tablesInSection(doc,heading.title)){
            const fields=table.header.map(x=>x.toLowerCase());
            const auth=fields.indexOf('autorizzazione necessaria'),verification=fields.indexOf('verifica');
            for(const row of table.body){
              if(auth>=0&&row.values[auth]==='unknown')report('AUTHORIZATION_UNKNOWN','warning',{path,line:row.line});
              if(verification>=0&&row.values[verification]==='not_acquired')report('EVIDENCE_UNVERIFIABLE','warning',{path,line:row.line});
            }
          }
        }
        if(heading.title==='Aggregazioni'&&tablesInSection(doc,heading.title).some(t=>t.header.includes('Gruppo')&&t.header.includes('Include')))
          report('CAPABILITY_LIMIT','error',{path,scope:'E6'});
        if(declaredSections.has(path+'|'+heading.title))continue;
        let found=[];
        try{found=tablesInSection(doc,heading.title);}catch{continue;}
        for(const table of found){
          const fields=new Set(table.header.map(h=>aliasNames.get(h.trim().toLowerCase())||h.trim().toLowerCase()));
          for(const role of advancedRoles){
            const signature=requiredFamilies[role].must;
            if(signature.every(k=>fields.has(k))){
              report('CAPABILITY_LIMIT','error',{path,line:table.line,scope:'undeclared:'+role});
              break;
            }
          }
        }
      }
    }

    const requiredCaps=new Map();
    if(index.document.heads.some(h=>h.title==='Capacità richieste')){
      for(const row of selectedTables(index.document,'Capacità richieste',['capability','scope','required'],['capability'])){
        const f=row.fields;
        if(!/^(N0|E[1-9]|E10)$/.test(f.capability)||!['true','false'].includes(f.required))throw Error('RECORD_INVALID');
        const key=f.capability+'|'+f.scope;
        if(requiredCaps.has(key))throw Error('RECORD_INVALID');
        requiredCaps.set(key,{capability:f.capability,scope:f.scope,required:f.required==='true'});
      }
    }

    for(const declaration of requiredCaps.values()){
      const support=capabilityStatus(manifest,declaration.capability);
      if(!['supported','partial'].includes(support))
        report('CAPABILITY_LIMIT',declaration.required?'error':'warning',{scope:declaration.capability});
    }
    const capUsed=new Set(['N0']);
    const read=(s)=>{
      try{return selectedTables(documents.get(s.path),s.section,requiredFamilies[s.role].must,requiredFamilies[s.role].discriminator)}
      catch(e){fail(e,{path:s.path,line:s.line,scope:s.section});return [];}
    };
    const tables=sources.map(s=>({s,rows:documents.has(s.path)&&Object.hasOwn(requiredFamilies,s.role)?read(s):[],enabled:true}));
    for(const item of tables){
      const {s,rows}=item;
      if(!rows.length||!requiredFamilies[s.role]?.cap)continue;
      const cap=requiredFamilies[s.role].cap;capUsed.add(cap);
      const declarations=[...requiredCaps.values()].filter(x=>x.capability===cap&&
        (x.scope==='project'||x.scope===s.path||x.scope===s.path+'#'+s.section));
      if(!declarations.length){report('CAPABILITY_LIMIT','error',{path:s.path,line:s.line,scope:cap});item.enabled=false;continue;}
      const support=capabilityStatus(manifest,cap);
      if(!['supported','partial'].includes(support)){
        report('CAPABILITY_LIMIT',declarations.some(x=>x.required)?'error':'warning',
          {path:s.path,line:s.line,scope:cap});item.enabled=false;
      }
    }
    for(const s of sources)if(s.namespace.includes('/')){
      capUsed.add('E1');
      if(![...requiredCaps.values()].some(x=>x.capability==='E1'))
        report('CAPABILITY_LIMIT','error',{path:s.path,line:s.line,scope:'E1'});
      if(!['supported','partial'].includes(capabilityStatus(manifest,'E1')))
        report('CAPABILITY_LIMIT','error',{path:s.path,line:s.line,scope:'E1'});
    }
    const rowsByRole=role=>tables.filter(x=>x.enabled&&x.s.role===role).flatMap(x=>x.rows.map(row=>({s:x.s,row})));
    const IDregister=new Set();
    function unique(f,s,line){const key=rowKey(f,s,project.id);if(IDregister.has(key))throw Error('ID_DUPLICATE');IDregister.add(key);return key;}
    for(const role of ['roadmap','decisions']){
      for(const {s,row} of rowsByRole(role)){
        const f=row.fields,where={path:s.path,line:row.line,scope:s.section};try{
          const key=unique(f,s,row.line);
          if(!f.title?.trim()||!f.type||!f.status)throw Error('RECORD_INVALID');
          if(role==='roadmap'&&!['task','milestone'].includes(f.type)||role==='decisions'&&f.type!=='decision')throw Error('RECORD_INVALID');
          const status=normalizeEnum(f.status,STATES[f.type].split(' '));
          if(!status)throw Error('RECORD_INVALID');
          if(f.namespace&&f.namespace!==s.namespace)throw Error('RECORD_INVALID');
          if(role==='decisions'&&(!f.content?.trim()||['approved','revoked','superseded'].includes(status)&&(!f.date||!f.authority)))throw Error('RECORD_INVALID');
          checkDate(f.date);
          const dimensions={};
          for(const d of SCALAR_FIELDS){
            if(!f[d])continue;
            dimensions[d]=d==='priority'?normalizePriority(f[d],null):{raw:f[d],value:normalizeEnum(f[d],ENUMS[d].split(' ')),classification:'documented'};
            if(dimensions[d].value===undefined)throw Error('RECORD_INVALID');
          }
          const extra=Object.fromEntries(row.unknown.map(k=>[k,f[k]]));
          for(const k of row.unknown)report('FIELD_UNKNOWN','info',where);
          const references={parent:[],depends_on:[]};
          for(const name of ['parent','depends_on']){
            if(f[name])references[name]=parseRefList(f[name],project.id,s.namespace);
            if(name==='parent'&&references[name].length>1)throw Error('HIERARCHY_INVALID');
          }
          result.records.set(key,{key,id:f.id,namespace:s.namespace,title:f.title,type:f.type,status,
            dimensions,raw:f,extra,references,source:{path:s.path,line:row.line,revision},
            provenance:Object.fromEntries(Object.keys(f).map(p=>[p,{path:s.path,line:row.line,revision,namespace:s.namespace,section:s.section,competence:s.competence}]))});
        }catch(e){fail(e,where);}
      }
    }
    if(!result.records.size)report('RECORD_INVALID','error',{scope:'records'});
    for(const {s,row} of rowsByRole('status')){
      const f=row.fields,where={path:s.path,line:row.line,scope:s.section};
      if(result.checkpoint?.hasOwnProperty(f.field))report('RECORD_INVALID','error',where);
      if(!result.checkpoint)result.checkpoint={};
      const aliases={data:'date',date:'date',baseline:'baseline','attività correnti':'current_work',current_work:'current_work','prossimo punto di ripresa':'next_step',next_step:'next_step',criticità:'findings',findings:'findings','autorizzazioni pendenti':'pending_authorizations',pending_authorizations:'pending_authorizations',risultati:'results',results:'results'};
      const key=aliases[f.field?.trim().toLowerCase()];
      if(!key){report('FIELD_UNKNOWN','info',where);continue;}
      if(Object.hasOwn(result.checkpoint,key))report('RECORD_INVALID','error',where);
      else result.checkpoint[key]=f.value;
    }
    if(!result.checkpoint||!['date','baseline','current_work','next_step'].every(k=>result.checkpoint[k]))report('RECORD_INVALID','error',{scope:'checkpoint'});
    else if(!isDate(result.checkpoint.date))report('RECORD_INVALID','error',{scope:'checkpoint.date'});
    const resolve=(raw,s,where,expected=null)=>{
      const ref=validRef(raw,project.id,s.namespace);
      if(ref.external){report('REFERENCE_UNRESOLVED','warning',where);return {...ref,resolved:false};}
      const record=result.records.get(ref.key);
      if(!record){report('REFERENCE_UNRESOLVED','warning',where);return {...ref,resolved:false};}
      if(expected&&!expected.includes(record.type))throw Error('CONDITION_TYPE_INVALID');
      return {...ref,resolved:true,type:record.type};
    };
    for(const record of result.records.values()){
      for(const name of ['parent','depends_on']){
        const arr=record.references[name];
        for(const ref of arr){
          const where={path:record.source.path,line:record.source.line,record:record.key};
          if(!ref.external&&!result.records.has(ref.key)){
            report('REFERENCE_UNRESOLVED','warning',where);continue;
          }
          if(ref.external){report('REFERENCE_UNRESOLVED','warning',where);continue;}
          if(!['task','milestone'].includes(result.records.get(ref.key).type))report('HIERARCHY_INVALID','error',where);
          if(name==='parent'&&ref.key===record.key)report('HIERARCHY_INVALID','error',where);
        }
      }
    }
    for(const [rel,code] of [['parent','HIERARCHY_INVALID'],['depends_on','DEPENDENCY_CYCLE']]){
      const done=new Set(),stack=new Set();
      const dfs=key=>{
        if(stack.has(key)){report(code,'error',{record:key});return;}
        if(done.has(key))return;
        stack.add(key);
        for(const ref of result.records.get(key)?.references[rel]||[])if(result.records.has(ref.key))dfs(ref.key);
        stack.delete(key);done.add(key);
      };
      for(const key of result.records.keys())dfs(key);
    }
    // Local priority vocabulary and explicit delegated property contributions.
    const mappings=new Map();
    for(const {s,row} of rowsByRole('priority_mapping')){
      const f=row.fields,where={path:s.path,line:row.line,scope:s.namespace};
      const key=s.namespace+'|'+f.local_value;
      const canonical=normalizeEnum(f.canonical_value,ENUMS.priority.split(' '));
      if(!f.local_value||!canonical||canonical==='unknown'||mappings.has(key)&&mappings.get(key)!==canonical)report('PRIORITY_UNMAPPED','error',where);
      else mappings.set(key,canonical);
    }
    for(const rec of result.records.values()){
      const raw=rec.raw.priority;
      if(raw){
        const map=new Map();
        for(const [key,val] of mappings)if(key.startsWith(rec.namespace+'|'))map.set(key.slice(rec.namespace.length+1),val);
        rec.dimensions.priority=normalizePriority(raw,map);
        if(rec.dimensions.priority.classification==='unmapped')report('PRIORITY_UNMAPPED','warning',{path:rec.source.path,line:rec.source.line,record:rec.key});
      }
    }
    // Detect loops per property before checking whether a transfer is supported.
    const transfers=new Map();
    for(const {s,row:{fields:f}} of rowsByRole('delegations')){
      const k=validRef(f.reference,project.id,s.namespace).key+'|'+f.property;
      if(!transfers.has(k))transfers.set(k,new Map());
      const graph=transfers.get(k),from=s.path+'#'+s.section,to=canonicalPath(s.path,markdownLink(f.document))+'#'+f.section;
      if(graph.has(from))throw Error('PRIMARY_CONFLICT');
      graph.set(from,to);
    }
    for(const graph of transfers.values()){
      const done=new Set();
      for(const start of graph.keys()){
        const seen=new Set();
        for(let k=start;graph.has(k)&&!done.has(k);k=graph.get(k)){
          if(seen.has(k))throw Error('DELEGATION_CYCLE');
          seen.add(k);
        }
        for(const k of seen)done.add(k);
      }
    }
    const claims=new Set();
    for(const {s,row} of rowsByRole('contributions')){
      const f=row.fields,k=validRef(f.reference,project.id,s.namespace).key+'|'+f.property;
      if(['id','title','type','status'].includes(f.property))throw Error('PRIMARY_CONFLICT');
      if(claims.has(k))throw Error('REFERENCE_AMBIGUOUS');
      claims.add(k);
    }
    const delegates=new Map();
    for(const {s,row} of rowsByRole('delegations')){try{
      const f=row.fields,ref=validRef(f.reference,project.id,s.namespace),path=canonicalPath(s.path,markdownLink(f.document));

      const owner=result.records.get(ref.key);
      if(!owner||owner.source.path!==s.path||!s.competence.includes('advancement')||f.property!=='priority'||owner.raw.priority||
        !sources.some(t=>t.role==='contributions'&&t.path===path&&t.section===f.section&&t.namespace===s.namespace&&t.competence.includes('priority')))throw Error('PRIMARY_CONFLICT');
      const key=ref.key+'|'+f.property;
      if(delegates.has(key))throw Error('PRIMARY_CONFLICT');
      delegates.set(key,{source:s,recipientPath:path,recipientSection:f.section,property:f.property,line:row.line});
    }catch(e){fail(e,{path:s.path,line:row.line});}}
    for(const {s,row} of rowsByRole('contributions')){try{
      const f=row.fields,ref=validRef(f.reference,project.id,s.namespace),rec=result.records.get(ref.key);
      const deleg=delegates.get(ref.key+'|'+f.property);
      if(!rec||!deleg||deleg.source.namespace!==s.namespace||deleg.recipientPath!==s.path||deleg.recipientSection!==s.section||!s.competence.includes(f.property)||!f.value)throw Error('PRIMARY_CONFLICT');
      if(['id','title','type','status'].includes(f.property)||rec.raw[f.property])throw Error('PRIMARY_CONFLICT');
      rec.raw[f.property]=f.value;rec.provenance[f.property]={path:s.path,line:row.line,revision,namespace:s.namespace,section:s.section,competence:s.competence,delegatedFrom:deleg.source.path};
      if(f.property==='priority')rec.dimensions.priority=normalizePriority(f.value,null);
    }catch(e){fail(e,{path:s.path,line:row.line});}}
    // E5: revision identity is scoped to an explicit subject, never lexical order.
    const revisionById=new Map(),revisionBySubject=new Set();
    for(const {s,row} of rowsByRole('revisions')){const f=row.fields;try{
      const id=unique(f,s,row.line),subject=resolve(f.subject,s,{path:s.path,line:row.line});
      if(!f.local_revision||!f.evidence)throw Error('RECORD_INVALID');
      const rev=canonicalRevision(f.local_revision),pair=subject.key+'|'+rev.value;
      if(revisionBySubject.has(pair))throw Error('ID_DUPLICATE');
      revisionBySubject.add(pair);
      const value={id,subject,revision:rev,original:f.local_revision,evidence:f.evidence,source:{path:s.path,line:row.line,revision}};
      result.revisions.push(value);revisionById.set(id,value);
    }catch(e){fail(e,{path:s.path,line:row.line});}}
    // E2: only predicates with a defined initial domain are executable.
    const relationTuples=new Set();
    for(const {s,row} of rowsByRole('relations')){const f=row.fields;try{
      const id=unique(f,s,row.line);
      if(['parent','depends_on'].includes(f.predicate))throw Error('RECORD_INVALID');
      if(!advancedPredicates.has(f.predicate))throw Error('CAPABILITY_LIMIT');
      const a=resolve(f.source,s,{path:s.path,line:row.line}),b=resolve(f.target,s,{path:s.path,line:row.line});
      if(a.resolved&&b.resolved){
        const source=result.records.get(a.key),dest=result.records.get(b.key);
        const work=t=>['task','milestone'].includes(t);
        if((f.predicate==='governed_by'&&(!work(source.type)||dest.type!=='decision'))||
          (['contributes_to','consolidates'].includes(f.predicate)&&(!work(source.type)||!work(dest.type)))||
          (f.predicate==='supersedes'&&(source.type!==dest.type||!f.scope)))throw Error('CONDITION_TYPE_INVALID');
      }
      if(f.qualification&&!['declared','inferred','potential','excluded'].includes(f.qualification))throw Error('RECORD_INVALID');
      if(f.qualification==='inferred'&&(!f.origin||!f.rule))throw Error('RECORD_INVALID');
      checkDate(f.valid_from);checkDate(f.valid_until);
      if(f.valid_from&&f.valid_until&&
        ((f.valid_from.length===10&&f.valid_until.length===10&&f.valid_from>f.valid_until)||
         (f.valid_from.includes('T')&&f.valid_until.includes('T')&&Date.parse(f.valid_from)>Date.parse(f.valid_until))))
        throw Error('RECORD_INVALID');
      const tuple=JSON.stringify([a.key,f.predicate,b.key,f.scope||null,f.valid_from||null,f.valid_until||null,f.qualification||'declared',f.coverage||null]);
      if(relationTuples.has(tuple)){report('RELATION_DUPLICATE','warning',{path:s.path,line:row.line});continue;}
      relationTuples.add(tuple);
      result.relations.push({id,source:a,target:b,predicate:f.predicate,scope:f.scope||null,
        qualification:f.qualification||'declared',validFrom:f.valid_from||null,validUntil:f.valid_until||null,
        effective:relationEffective(f.valid_from||null,f.valid_until||null,snapshot.at),
        coverage:f.coverage||null,origin:f.origin||null,rule:f.rule||null,sourceRef:{path:s.path,line:row.line,revision}});
    }catch(e){fail(e,{path:s.path,line:row.line});}}
    // The E2 consolidation graph is not a hierarchy and never computes an
    // aggregate, but its explicit directed cycles are structurally invalid.
    const consolidationGraph=new Map();
    for(const rel of result.relations)if(rel.predicate==='consolidates'&&
      rel.source.resolved&&rel.target.resolved){
      if(!consolidationGraph.has(rel.source.key))consolidationGraph.set(rel.source.key,[]);
      consolidationGraph.get(rel.source.key).push(rel.target.key);
    }
    const visiting=new Set(),visited=new Set();
    function visitConsolidation(key){
      if(visiting.has(key)){report('CONSOLIDATION_CYCLE','error',{record:key});return;}
      if(visited.has(key))return;
      visiting.add(key);
      for(const to of consolidationGraph.get(key)||[])visitConsolidation(to);
      visiting.delete(key);visited.add(key);
    }
    for(const key of consolidationGraph.keys())visitConsolidation(key);
    // E9 links and direct Issue priority never create or modify task records.
    const issueTuples=new Set(),issuePriorityKeys=new Set();
    for(const {s,row} of rowsByRole('issue_links')){const f=row.fields;try{
      const id=unique(f,s,row.line),activity=resolve(f.activity,s,{path:s.path,line:row.line},['task','milestone']);
      const provider=canonicalIssue(f.repository,f.issue),scope=f.scope||null,tuple=activity.key+'|'+provider.key+'|'+JSON.stringify(scope);
      if(issueTuples.has(tuple))throw Error('ID_DUPLICATE');
      issueTuples.add(tuple);
      const sameRepo=x=>x.number===provider.number&&String(x.repository||project.repository).toLowerCase()===provider.repository;
      const observed=(snapshot.issues||[]).find(sameRepo);
      const observedPR=(snapshot.prs||[]).find(sameRepo);
      const status=observed?'observed':observedPR?'wrong_type':'not_acquired';
      if(status==='wrong_type')report('ISSUE_TYPE_INVALID','warning',{path:s.path,line:row.line});
      result.issues.push({id,activity,provider,scope,observation:status,
        priorityFromActivity:result.records.get(activity.key)?.dimensions.priority||null,source:{path:s.path,line:row.line,revision}});
    }catch(e){fail(e,{path:s.path,line:row.line});}}
    for(const {s,row} of rowsByRole('issue_priority')){const f=row.fields;try{
      const provider=canonicalIssue(f.repository,f.issue),scope=f.scope||null,key=provider.key+'|'+JSON.stringify(scope);
      if(issuePriorityKeys.has(key))throw Error('PRIMARY_CONFLICT');issuePriorityKeys.add(key);
      const priority=normalizePriority(f.priority,null);
      if(priority.classification==='unmapped')report('PRIORITY_UNMAPPED','warning',{path:s.path,line:row.line});
      result.issuePriorities.push({provider,scope,priority,source:{path:s.path,line:row.line,revision}});
    }catch(e){fail(e,{path:s.path,line:row.line});}}
    // E4 pronouncements are scoped to one subject/dimension/scope/exact revision.
    const pronById=new Map();
    for(const {s,row} of rowsByRole('pronouncements')){const f=row.fields;try{
      const id=unique(f,s,row.line),subject=resolve(f.subject,s,{path:s.path,line:row.line});
      if(!s.competence.includes(f.dimension))throw Error('PRIMARY_CONFLICT');
      if(!f.scope||!f.revision||!isDate(f.date)||!f.authority||!outcomeEnums[f.dimension]?.includes(f.outcome))throw Error('RECORD_INVALID');
      if(f.dimension==='verification'&&!f.evidence||f.outcome==='accepted_with_reservations'&&!f.reservations)throw Error('RECORD_INVALID');
      const rev=canonicalRevision(f.revision);
      if(rev.kind==='local'){
        const ref=validRef(f.revision,project.id,s.namespace),record=revisionById.get(ref.key);
        if(!record||record.subject.key!==subject.key)throw Error('RECORD_INVALID');
        rev.value=record.revision.value;
      }
      const key=JSON.stringify([subject.key,f.dimension,f.scope,rev.value]);
      const value={id,subject,dimension:f.dimension,scope:f.scope,revision:rev,outcome:f.outcome,
        authority:f.authority,date:f.date,evidence:f.evidence??null,reservations:f.reservations??null,
        supersedes:f.supersedes?validRef(f.supersedes,project.id,s.namespace).key:null,key,
        source:{path:s.path,line:row.line,revision}};
      result.pronouncements.push(value);pronById.set(id,value);
    }catch(e){fail(e,{path:s.path,line:row.line});}}
    const superseded=new Set();
    for(const p of result.pronouncements)if(p.supersedes){
      const prev=pronById.get(p.supersedes);
      if(!prev||prev.key!==p.key||p.id===prev.id||(p.outcome==='revoked'&&prev.outcome!=='granted'))report('RECORD_INVALID','error',{path:p.source.path,line:p.source.line});
      else superseded.add(p.supersedes);
    }else if(p.outcome==='revoked')report('RECORD_INVALID','error',{path:p.source.path,line:p.source.line});
    for(const p of result.pronouncements){
      const visited=new Set();let cursor=p;
      while(cursor?.supersedes){if(visited.has(cursor.id)){report('RECORD_INVALID','error',{record:p.id});break;}visited.add(cursor.id);cursor=pronById.get(cursor.supersedes);}
    }
    for(const p of result.pronouncements)if(!superseded.has(p.id)){
      const prev=result.effectivePronouncements.get(p.key);
      if(prev&&prev.outcome!==p.outcome){report('PRONOUNCEMENT_CONFLICT','error',{path:p.source.path,line:p.source.line});result.effectivePronouncements.set(p.key,{outcome:'unknown',conflict:true});}
      else if(!prev)result.effectivePronouncements.set(p.key,p);
    }
    // E3 OR-of-AND, no transition is an authorization.
    const conditionsByActivity=new Map(),condKeys=new Set();
    for(const {s,row} of rowsByRole('conditions')){const f=row.fields;try{
      const id=unique(f,s,row.line),activity=resolve(f.activity,s,{path:s.path,line:row.line},['task','milestone']);
      if(!transitions.has(f.transition)||!TOKEN.test(f.group||''))throw Error('RECORD_INVALID');
      const subject=resolve(f.subject,s,{path:s.path,line:row.line});
      if(!['completed','approved','accepted','authorized','verified','integrated','published','manual'].includes(f.predicate))throw Error('CAPABILITY_LIMIT');
      if(['accepted','authorized','verified','integrated','published'].includes(f.predicate)&&(!f.scope||!f.revision))throw Error('RECORD_INVALID');
      if(['completed','approved'].includes(f.predicate)&&(f.scope||f.revision))throw Error('RECORD_INVALID');
      if(f.predicate==='manual'&&!f.note)throw Error('RECORD_INVALID');
      if(subject.resolved){
        const type=result.records.get(subject.key).type;
        if(f.predicate==='approved'&&type!=='decision'||!['manual','approved'].includes(f.predicate)&&!['task','milestone'].includes(type))throw Error('CONDITION_TYPE_INVALID');
      }
      const revisionRef=canonicalRevision(f.revision);
      if(revisionRef?.kind==='local'){
        const local=revisionById.get(validRef(f.revision,project.id,s.namespace).key);
        if(!local||local.subject.key!==subject.key)throw Error('RECORD_INVALID');
        revisionRef.value=local.revision.value;
      }
      const tuple=JSON.stringify([activity.key,f.transition,f.group,subject.key,f.predicate,f.scope||null,revisionRef?.value]);
      if(condKeys.has(tuple))throw Error('RECORD_INVALID');condKeys.add(tuple);
      const c={id,activity,revisionRef,transition:f.transition,group:f.group,subject,predicate:f.predicate,scope:f.scope||null,revision:f.revision||null,note:f.note||null,source:{path:s.path,line:row.line,revision}};
      result.conditions.push(c);
      if(!conditionsByActivity.has(activity.key))conditionsByActivity.set(activity.key,new Map());
      const passes=conditionsByActivity.get(activity.key);
      if(!passes.has(c.transition))passes.set(c.transition,new Map());
      const groups=passes.get(c.transition);if(!groups.has(c.group))groups.set(c.group,[]);groups.get(c.group).push(c);
    }catch(e){fail(e,{path:s.path,line:row.line});}}
    function evaluate(c){
      if(c.predicate==='manual'||!c.subject.resolved)return null;
      const subject=result.records.get(c.subject.key);
      if(c.predicate==='completed')return subject.status==='completed'?true:subject.status==='unknown'?null:false;
      if(c.predicate==='approved')return subject.status==='approved'?true:subject.status==='proposed'?null:false;
      const dimension={accepted:'acceptance',authorized:'authorization',verified:'verification',integrated:'delivery',published:'delivery'}[c.predicate];
      const rev=c.revisionRef;
      const p=result.effectivePronouncements.get(JSON.stringify([c.subject.key,dimension,c.scope,rev.value]));
      if(!p||p.conflict)return null;
      return p.outcome===({accepted:'accepted',authorized:'granted',verified:'passed',integrated:'integrated',published:'published'}[c.predicate])?true:
        p.outcome==='inconclusive'||p.outcome==='accepted_with_reservations'?null:false;
    }
    for(const [key,record] of result.records)if(record.references.depends_on.length&&!conditionsByActivity.has(key))
      conditionsByActivity.set(key,new Map());
    for(const [key,passes] of conditionsByActivity){
      const evaluations={};
      for(const [pass,groups] of passes){
        const groupResults=[...groups.values()].map(g=>triAnd(g.map(evaluate)));
        evaluations[pass]=triOr(groupResults);
        if(evaluations[pass]===null)report('CONDITION_UNKNOWN','warning',{record:key,scope:pass});
      }
      const rec=result.records.get(key);if(!rec)continue;
      const deps=rec.references.depends_on;
      const prereq=deps.length?triAnd(deps.map(ref=>result.records.get(ref.key)?.status==='completed'?true:result.records.has(ref.key)?false:null)):null;
      evaluations.start=passes.has('start')?(deps.length?triAnd([prereq,evaluations.start]):evaluations.start):prereq;
      result.conditionResults.set(key,evaluations);
    }
    for(const request of snapshot.authorizationRequests??[]){
      if(!result.records.has(request.key)||!transitions.has(request.action))throw Error('RECORD_INVALID');
      if(request.status==='unknown')report('AUTHORIZATION_UNKNOWN','warning',{record:request.key,scope:request.action});
    }
    if(snapshot.liveRevision!==undefined){
      result.liveRevision=snapshot.liveRevision;
      if(snapshot.liveRevision!==revision)report('DOCUMENTED_OBSERVED_DIVERGENCE','warning',{scope:'live'});
    }
    for(const observation of snapshot.issueObservations??[]){
      const issue=canonicalIssue(observation.repository,String(observation.number));
      if(observation.status===404)report('ISSUE_NOT_ACQUIRED','warning',{scope:issue.key});
    }
    for(const item of snapshot.observations??[]){
      const rec=result.records.get(item.key);
      if(!rec||!item.source||!isDate(item.time)||!STATES[rec.type].split(' ').includes(item.status))throw Error('RECORD_INVALID');
      (rec.observations??=[]).push({status:item.status,source:item.source,time:item.time});
      if(rec.status!==item.status)report('DOCUMENTED_OBSERVED_DIVERGENCE','warning',{record:rec.key});
    }
    for(const key of snapshot.operationalReferences??[])if(result.records.get(key)?.type==='decision'&&result.records.get(key).status==='superseded')
      report('DECISION_SUPERSEDED_REFERENCE','warning',{record:key});
    result.fronts=[...result.records.values()].filter(r=>['task','milestone'].includes(r.type)&&!['completed','cancelled','superseded'].includes(r.status)).map(r=>({
      id:r.key,title:r.title,status:r.status,priority:r.dimensions.priority?.value??null,
      priorityClass:r.dimensions.priority?.classification??'not_documented',
      dependencyState:result.conditionResults.get(r.key)?.start??null,
      source:r.source
    }));
    result.coverage={used:[...capUsed],declared:[...requiredCaps.values()]};
    // Unknowns are not zeros and never convert invalid candidate into valid.
    result.valid=!diagnostics.some(d=>['error','critical'].includes(d.severity));
  }catch(e){fail(e);}
  return result;
}
export {processCandidate as interpretV02};
