import {structuralModel} from './structural-model.mjs';
// D59 P03 — read-only additive projection. Never evaluates permission to act.
export const dimensions=['advancement','authorization','operativity','verification','acceptance','delivery'];
const unknown=(reason='not_documented',raw=null,sources=[])=>({value:null,classification:'unknown',reason,raw,sources});
const documented=(value,raw,sources,classification='documented')=>({value,raw,sources,classification,reason:null});
const states={
 advancement:new Set('proposed planned in_progress in_review completed suspended cancelled superseded deferred'.split(' ')),
 authorization:new Set('not_required pending granted denied revoked'.split(' ')),
 operativity:new Set('clear at_risk blocked'.split(' ')),
 verification:new Set('passed failed inconclusive'.split(' ')),
 acceptance:new Set('not_required not_submitted pending accepted_with_reservations accepted rejected'.split(' ')),
 delivery:new Set('local remote_branch pull_request integrated published'.split(' '))
};
const decisionStates=new Set('proposed approved rejected suspended revoked superseded'.split(' '));
function loc(s,revision){return s?.path&&Number.isInteger(s.line)&&s.line>0&&s.revision===revision?[{path:s.path,line:s.line,revision}]:[]}
function validSources(s,revision){return (s??[]).flatMap(x=>loc(x,revision))}
function fromField(field,value,raw,sources,classification='documented'){
 if(!sources.length)return unknown('source_not_determined',raw);
 if(value==='not_applicable'||value==='none')return documented(value,raw,sources);
 if(!states[field].has(value))return unknown(value==null?'not_documented':value==='unknown'?'documented_unknown':'not_interpreted',raw,sources);
 return documented(value,raw,sources,classification);
}
const cvAdv={'Pianificata':'planned','In corso':'in_progress','Completata':'completed','Chiusa':'completed','Chiusa tecnicamente':'completed','Sospesa':'suspended'};
const cvAcc={'Accettata':'accepted','Accettata con riserva':'accepted_with_reservations','Accettata con riserva #137':'accepted_with_reservations'};
function projectRecord(r,profile,revision){
 const out=Object.fromEntries(dimensions.map(k=>[k,unknown()]));
 const resource=loc(r.source,revision);
 if(profile==='pmds'||profile==='pmds-v02'){
  const source=k=>loc(r.provenance?.[k]??r.source,revision);
  if(['project','milestone','task','workstream','requirement','session'].includes(r.type))
   out.advancement=fromField('advancement',r.status,r.raw?.status,source('status'),'derived');
  for(const field of dimensions.slice(1)){
   const v=r.dimensions?.[field];
   if(v)out[field]=fromField(field,v.value,v.raw,source(field),v.classification??'derived');
  }
 }else if(profile==='ha'&&r.type==='task'&&!r.referenceOnly){
  const src=validSources(r.propertyProvenance?.status?.sources,revision);
  if(r.status==='blocked')out.operativity=fromField('operativity','blocked',r.raw?.statusRaw,src,'derived');
  else out.advancement=fromField('advancement',r.status,r.raw?.statusRaw,src,'derived');
  // Notes are not acceptance declarations; show raw evidence without claiming an outcome.
  if(r.raw?.acceptanceRaw)out.acceptance=unknown('unstructured_note',r.raw.acceptanceRaw,resource);
 }else if(profile==='cv'){
  const p=r.propertyProvenance?.state,s=validSources(p?.sources,revision);
  if(p&&p.validity!=='historical'&&p.classification!=='unknown'){
   if(Object.hasOwn(cvAdv,r.state))out.advancement=fromField('advancement',cvAdv[r.state],p.raw,s,'derived');
   if(Object.hasOwn(cvAcc,r.state))out.acceptance=fromField('acceptance',cvAcc[r.state],p.raw,s,'derived');
   if(out.advancement.value===null&&p.raw!=null)out.advancement=unknown(Object.hasOwn(cvAcc,r.state)?'dimension_not_documented':'not_interpreted',p.raw,s);
  }else if(p?.raw!=null)out.advancement=unknown(p.reason??'not_interpreted',p.raw,s);
  // Current authorization declaration is independent from legacy state unknown.
  if(p?.competence==='roadmap_status'&&p.reason!=='conflict'&&/·\s*implementazione autorizzata\s*$/i.test(p.raw??''))
   out.authorization=fromField('authorization','granted',p.raw,s,'derived');
 }
 const decision=r.type==='decision'&&['pmds','pmds-v02'].includes(profile)
  ?{id:r.id,state:decisionStates.has(r.status)&&resource.length?documented(r.status,r.raw?.status,resource):unknown(resource.length?'not_interpreted':'source_not_determined',r.raw?.status,resource),
     authority:r.raw?.authority??null,date:r.raw?.date??null,content:r.raw?.content??null,source:resource[0]??null,validity:'unknown'}
  :null;
 return {id:r.id,dimensions:out,decision};
}
// Governance records are independent of activity records. Never synthesize a
// grant from approved decisions, responsibility, state, tests, commits or PRs.
export function semanticModel(records,{profile,revision,projectId,governance={},pronouncements=[],structure={}}){
 const projected=new Map(),decisions=[],faculties=[],mandates=[];
 for(const r of records.values()){
  const entry=projectRecord(r,profile,revision);projected.set(r.id,entry);
  if(entry.decision){
   const decision=entry.decision;decisions.push(decision);
   if(decision.source&&/\bmandat[oi]\b/i.test(decision.content??'')){
    // A reference to a mandate is not the mandate itself. In particular an
    // approved decision is not evidence that every act mentioned is granted.
    mandates.push({id:r.id+':mandate-reference',kind:'mandate_reference',decision:r.id,raw:decision.content,source:decision.source,authority:decision.authority,date:decision.date,lifecycle:'unknown',effect:'not_determined'});
   }
  }
  const a=entry.dimensions.authorization;if(a.value!==null&&a.sources.length)faculties.push({id:r.id+':authorization',kind:'authorization_declaration',subject:r.id,outcome:a,scope:null,lifecycle:a.value==='revoked'?'revoked_declared':'unknown',effect:'not_determined'});
 }
 const scoped=[];
 for(const p of pronouncements){
  if(p?.conflict||!p?.subject?.resolved||!projected.has(p.subject.key)||!loc(p.source,revision).length||!Object.hasOwn(states,p.dimension)||!p.scope||!p.revision?.value)continue;
  scoped.push({subject:p.subject.key,dimension:p.dimension,scope:p.scope,subjectRevision:p.revision.value,
   outcome:fromField(p.dimension,p.outcome,p.outcome,loc(p.source,revision)),authority:p.authority,date:p.date,id:p.id});
 }
 return {version:1,projectId,revision,records:projected,governance:{decisions:[...decisions,...(governance.decisions??[])],mandates:[...mandates,...(governance.mandates??[])],faculties:[...faculties,...(governance.faculties??[])],diagnostics:governance.diagnostics??[]},scopedPronouncements:scoped,structure:structuralModel(records,projected,{...structure,profile,projectId,revision})};
}
