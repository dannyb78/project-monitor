// Explicit source/section profile; no free-text authority reconstruction.
const norm=s=>s.trim().replace(/\*\*/g,'');
const own=(o,k)=>Object.hasOwn(o,k);
function section(text,pattern){
 const lines=text.split(/\r?\n/),starts=lines.map((l,i)=>pattern.test(l)?i:-1).filter(i=>i>=0);
 if(starts.length!==1)return {rows:[],reason:starts.length?'ambiguous_section':'section_not_found'};
 const start=starts[0],level=lines[start].match(/^#+/)[0].length,rows=[];
 for(let i=start+1;i<lines.length;i++){
  const m=lines[i].match(/^(#+)\s/);if(m&&m[1].length<=level)break;
  if(lines[i].trim())rows.push({raw:lines[i].trim(),line:i+1});
 }
 return {rows,reason:null};
}
function table(rows,header){
 const expected=header.join('|'),out=[];let active=false;
 for(const row of rows){
  if(!row.raw.startsWith('|')||!row.raw.endsWith('|')){active=false;continue}
  const cells=row.raw.slice(1,-1).split(/(?<!\\)\|/).map(norm);
  if(cells.join('|')===expected){active=true;continue}
  if(!active||cells.every(c=>/^:?-+:?$/.test(c)))continue;
  if(cells.length===header.length)out.push({...row,cells});
 }
 return out;
}
const cvSources=Object.freeze(['docs/25_governo.md','docs/05_decisions.md']);
export const cvGovernancePaths=cvSources;
export async function acquireCvDocuments({sha,project,read}){
 const docs=Object.create(null),sourceResults=Object.create(null);
 const required=project.sources.map(s=>s.path);
 async function load(path,optional=false){
  if(Object.hasOwn(sourceResults,path))return;
  try{
   const content=await read(path);
   if(typeof content!=='string'||!content.trim()||content.length>2_000_000)throw Error('CV_SOURCE_INVALID');
   docs[path]=content;sourceResults[path]={revision:sha,status:'acquired'};
  }catch(e){if(optional&&e.status===404){sourceResults[path]={revision:sha,status:'missing'}}else throw e}
 }
 for(const path of required)await load(path);
 // The historical three-source profile predates the current governance
 // checkpoint. Only the explicit current profile activates these optional
 // reads; absence is visible as not_acquired, not an empty or valid source.
 const statusPath=project.sources.find(s=>s.id==='status')?.path;
 const currentProfile=statusPath&&/^## Checkpoint corrente\s*$/m.test(docs[statusPath]??'');
 if(project.cvGovernance===true&&currentProfile)for(const path of cvSources)await load(path,true);
 return {docs,sourceResults,identity:{projectId:project.id,repository:project.repository,branch:project.branch,adapter:project.adapter}};
}
export function governanceProfile(d,project,profile,declaredSources=[]){
 const result={decisions:[],mandates:[],faculties:[],diagnostics:[]};
 const allowed=new Set(profile==='pmds'?declaredSources.filter(x=>['instructions','decisions'].includes(x.role)).map(x=>x.path):profile==='ha'?(project.sources??[]).map(x=>typeof x==='string'?x:x.path):project.cvGovernance===true?cvSources:[]);
 const diag=(code,path,line=null)=>result.diagnostics.push({code,path,line,revision:d.sha,severity:'warning'});
 function source(path){
  if(!allowed.has(path)){diag('GOVERNANCE_SOURCE_NOT_CONFIGURED',path);return null}
  const meta=d.sourceResults?.[path];
  if(profile==='cv'&&!meta&&own(d.docs??{},path)){diag('GOVERNANCE_SOURCE_UNVERIFIED',path);return null}
  if(meta&&(meta.revision!==d.sha||meta.status!=='acquired')){diag(meta.status==='missing'?'GOVERNANCE_SOURCE_MISSING':'GOVERNANCE_SOURCE_UNVERIFIED',path);return null}
  if(!own(d.docs??{},path)){diag('GOVERNANCE_SOURCE_NOT_ACQUIRED',path);return null}
  return d.docs[path];
 }
 const at=(path,line)=>({path,line,revision:d.sha});
 const unknownState=(path,line,reason='not_determined')=>({value:null,classification:'unknown',reason,raw:null,sources:[at(path,line)]});
 const entry=(kind,path,row,extra={})=>({id:project.id+':governance:'+path+':'+row.line,kind,raw:row.raw,source:at(path,row.line),classification:'documented',validity:'unknown',...extra});
 function block(path,text,heading,kind){
  const b=section(text,heading);
  if(b.reason){diag('GOVERNANCE_SECTION_'+b.reason.toUpperCase(),path);return}
  for(const row of b.rows.filter(r=>!r.raw.startsWith('#')))result[kind].push(entry(kind==='faculties'?'faculty_statement':'mandate_statement',path,row,{effect:'not_determined',lifecycle:'unknown',competence:kind==='faculties'?'role_rules':'mandate_rules'}));
 }
 if(profile==='cv'){
  const [gp,dp]=cvSources,g=source(gp),dec=source(dp);
  if(g){
   block(gp,g,/^## Ruoli e facoltà\s*$/,'faculties');
   const b=section(g,/^## Mandati e checkpoint vigenti\s*$/);
   const rows=table(b.rows,['Ruolo','Stato','Prossimo atto']);
   if(b.reason||!rows.length)diag('GOVERNANCE_MANDATES_UNINTERPRETED',gp);
   for(const row of rows){
    const scope=row.cells[2],explicit=scope.match(/^([A-Z]+\d+(?:[.\-–—][A-Z]*\d+)?)\s+autorizzat[ioe](?:;|$)/i);
    const exhausted=/^Nessun nuovo mandato(?: acquisito)?(?:;|$)/i.test(scope);
    const lifecycle=explicit?'authorized_scope_declared':exhausted&&/conclus[ao]/i.test(row.cells[1])?'closed_checkpoint_no_new_mandate':exhausted?'no_new_mandate_declared':'unknown';
    result.mandates.push(entry('mandate_checkpoint',gp,row,{role:row.cells[0],statusRaw:row.cells[1],scopeRaw:scope,scopeId:explicit?.[1]??null,lifecycle,competence:'current_mandate_checkpoint',effect:'not_determined'}));
   }
  }
  if(dec){
   // The register contains historical and current decisions; identity and raw
   // declaration are recoverable but absence of an explicit status is not approval.
   const seen=new Map(),allLines=dec.split(/\r?\n/);
   for(const [i,raw] of allLines.entries()){
    const m=raw.match(/^(?:(?:#{2,3}\s+|[-*]\s+))?(D\d+)(?=\s|[·,:])/);
    if(!m){
     if(/^#{2,3}\s/.test(raw)&&/\bD\d+\s*[–—-]\s*D?\d+\b/.test(raw))diag('GOVERNANCE_DECISION_RANGE_REFERENCE',dp,i+1);
     else if(/^#{2,3}\s/.test(raw)&&/\bD\d+\b/.test(raw))diag('GOVERNANCE_DECISION_REFERENCE',dp,i+1);
     continue;
    }
    const id=project.id+':decision:'+m[1],prev=seen.get(id);
    const body=[raw];
    if(/^#{2,3}\s/.test(raw))for(let j=i+1;j<allLines.length&&!/^#{1,3}\s|^[-*]\s+D\d+\b/.test(allLines[j]);j++)body.push(allLines[j]);
    const statement={raw:body.join('\n').trim(),line:i+1};
    if(prev){prev.declarations.push(entry('decision_declaration',dp,statement));continue}
    const record={id,kind:'decision',state:unknownState(dp,i+1),authority:null,date:null,content:null,source:at(dp,i+1),classification:'documented',validity:'unknown',declarations:[entry('decision_declaration',dp,statement)]};
    seen.set(id,record);result.decisions.push(record);
   }
   if(!seen.size)diag('GOVERNANCE_DECISIONS_UNINTERPRETED',dp);
  }
 }else if(profile==='ha'){
  const path='knowledge/09_roadmap_master.md',g=source(path);
  if(g){
   const b=section(g,/^## Decisioni consolidate \(registro Master\)\s*$/);
   const decs=new Map();
   for(const row of table(b.rows,['ID','Decisione'])){
    if(!/^DEC-\d+$/.test(row.cells[0])){diag('GOVERNANCE_DECISION_UNINTERPRETED',path,row.line);continue}
    const id=project.id+':decision:'+row.cells[0],prev=decs.get(id);
    if(prev){prev.state=unknownState(path,row.line,'conflict');prev.state.sources.unshift(prev.source);prev.declarations.push(entry('decision_declaration',path,row));diag('GOVERNANCE_DECISION_CONFLICT',path,row.line);continue}
    const record=entry('decision',path,row,{id,state:unknownState(path,row.line),authority:null,date:null,content:row.cells[1],declarations:[entry('decision_declaration',path,row)]});
    decs.set(id,record);result.decisions.push(record);
   }
   if(!result.decisions.length)diag('GOVERNANCE_DECISIONS_UNINTERPRETED',path);
   const rules=section(g,/^### Facoltà vigenti e ricostruibilità(?:\s|$)/);
   for(const row of rules.rows.filter(r=>!r.raw.startsWith('#'))){
    const permanent=/^\*\*Permanenti per ruolo, non autorizzazioni di scrittura:/i.test(row.raw);
    result.faculties.push(entry('faculty_statement',path,row,{lifecycle:permanent?'permanent_rule_declared':'unknown',competence:'role_rules',effect:'not_determined'}));
   }
   if(rules.reason)diag('GOVERNANCE_FACULTIES_UNINTERPRETED',path);
   const auth=section(g,/^## Baseline autorizzativa D47(?:\s|$)/);
   // Keep subsequent acceptance separate; no grant survives merely because a
   // historical statement described it. The entire scope remains inspectable.
   let historical=false;
   for(const row of auth.rows){
    if(/^#{3,6}\s/.test(row.raw)){historical=true;continue}
    const permanent=/^Dalla decisione sono confermate le facoltà permanenti/i.test(row.raw);
    const target=permanent?'faculties':'mandates';
    result[target].push(entry(permanent?'faculty_statement':'mandate_statement',path,row,{competence:permanent?'role_rules':'authorization_baseline',lifecycle:permanent?'permanent_rule_declared':historical&&/^Daniele approva la chiusura\b/i.test(row.raw)?'closure_declared':historical?'historical_outcome':'unknown',effect:'not_determined'}));
   }
   if(auth.reason)diag('GOVERNANCE_MANDATES_UNINTERPRETED',path);
  }
 }else if(profile==='pmds'){
  for(const path of allowed){
   if(!declaredSources.some(x=>x.path===path&&x.role==='instructions'))continue;
   const g=source(path);if(!g)continue;
   block(path,g,/^## Ruoli e facoltà\s*$/,'faculties');
   block(path,g,/^## Mandati e autonomia\s*$/,'mandates');
   block(path,g,/^## Disposizioni vigenti\s*$/,'mandates');
  }
 }
 return result;
}
