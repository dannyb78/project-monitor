import {semanticModel} from '../core/semantic-model.mjs';
import {governanceProfile} from '../core/governance-profile.mjs';
import {sourceInventory,propertyClaim} from '../core/source-inventory.mjs';
// One configurable adapter for every public PMDS project. The parser and
// acquisition modules remain independent of DOM and presentation.
import {interpretPMDS,aggregateTerminal} from '../core/pmds/interpreter.mjs';
export {acquirePMDSDocuments as acquireDocuments} from '../core/pmds/acquire.mjs';
const states={proposed:'Proposta',planned:'Pianificata',in_progress:'In corso',in_review:'In verifica',completed:'Completata',suspended:'Sospesa',cancelled:'Annullata',superseded:'Superata',approved:'Approvata',rejected:'Respinta',revoked:'Revocata',unknown:'Non determinabile'};
const kinds={project:'Progetto',milestone:'Milestone',task:'Attività',requirement:'Requisito',decision:'Decisione',risk:'Rischio',blocker:'Criticità',checkpoint:'Checkpoint',evidence:'Evidenza',workstream:'Area',session:'Sessione',issue:'Issue',pull_request:'Pull request'};
const own=(o,k)=>Object.hasOwn(o,k)?o[k]:undefined;
const activityTypes=new Set(['project','milestone','task','workstream']);
const label=r=>r.namespace==='default'?r.id:r.namespace+':'+r.id;
const relations={parent:'gerarchia',depends_on:'prerequisito',governed_by:'governato da',satisfies:'soddisfa',supersedes:'sostituisce',related_to:'correlato a'};
export function structuralDeclarations(result,project,d){
 const declarations=[],closureGroups=[];
 if(project.id!=='project-monitor')return {declarations,closureGroups};
 const all=[...result.records.values()],find=id=>all.find(r=>r.id===id&&r.namespace==='default');
 const road=result.sources.find(s=>s.role==='roadmap'),lines=(d.docs[road?.path]??'').split(/\r?\n/);
 const source=i=>({path:road.path,line:i+1,revision:d.sha});
 const i=lines.findIndex(l=>l.startsWith('Il percorso METODO comprende standard storico v0.5, metodo generale, piloti e specifica tecnica.'));
 if(i>=0&&find('METODO')){
  declarations.push({subject:find('METODO').key,kind:'strategic_type',value:'line',raw:lines[i],source:source(i)});
  if(find('v0.5'))declarations.push({subject:find('v0.5').key,kind:'line',value:'METODO',raw:lines[i],source:source(i)});
 }
 let decision=find('D56');
 // The source may contain a competent decision outside the legacy record
 // projection. Admit only an exact, unique row, never a mention elsewhere.
 if(!decision){
  const ds=result.sources.find(s=>s.role==='decisions');
  const decisionRows=(d.docs[ds?.path]??'').split(/\r?\n/);
  const matches=decisionRows.flatMap((line,index)=>{
   const m=/^\| D56 \| Chiusura aggregata v0\.5, v0\.6 e v0\.8 \| decision \| approved \| (\d{4}-\d{2}-\d{2}) \| ([^|]+) \| ([^|]+) \|$/.exec(line.trim());
   return m?[{key:project.id+':default:D56',type:'decision',status:'approved',title:'Chiusura aggregata v0.5, v0.6 e v0.8',raw:{content:m[3].trim()},source:{path:ds.path,line:index+1,revision:d.sha}}]:[];
  });
  if(matches.length===1&&decisionRows.filter(l=>/^\|\s*D56\s*\|/.test(l.trim())).length===1)decision=matches[0];
 }
 if(decision?.type==='decision'&&decision.status==='approved'&&/^Chiusura aggregata v0\.5, v0\.6 e v0\.8$/.test(decision.title)&&/trasferimento residui/i.test(decision.raw.content??'')){
  const subjects=['v0.5','v0.6','v0.8'].map(find).filter(Boolean).map(r=>r.key);
  const j=lines.findIndex(l=>/^- D56 A–C \(Daniele, [\d-]+\):/.test(l)&&/v0\.5, v0\.6 e v0\.8 completate e accettate con riserve/.test(l));
  const raw=j>=0?lines[j]:null;
  const transfers=[];
  // The source assigns residues to targets at group scope, not per milestone.
  if(raw)for(const m of raw.matchAll(/(?:Residui di |, )(validazione e tracciabilità|interpretazione e associazioni|rappresentazione) a (PM\d+\.\d+)(?=[,;])/g))
   transfers.push({description:m[1],target:find(m[2])?.key??null,targetReference:m[2],source:source(j)});
  if(subjects.length===3)closureGroups.push({id:decision.key,subjects,scope:'declared_perimeter',decisionSource:decision.source,raw:decision.raw.content,detailSource:j>=0?source(j):null,detail:raw,transfers});
  for(const subject of subjects)declarations.push({subject,kind:'residual',reference:decision.key,transfer:'declared',scope:'aggregate_closure',raw:decision.raw.content,source:decision.source});
 }
 return {declarations,closureGroups};
}
export function interpret(d,project){
 const result=interpretPMDS(d,project.pmds);
 if(!result.valid)throw Error('PMDS: '+result.diagnostics.filter(x=>['error','critical'].includes(x.severity)).map(x=>[x.code,x.path,x.line,x.record].filter(Boolean).join(' · ')).join('; '));
 if(!result.records.size)throw Error('PMDS: nessun record interpretabile');
 const base='https://github.com/'+project.repository+'/blob/'+d.sha+'/';
 const records=new Map(),children=Object.create(null),edges=[],evidence=Object.create(null),blockers=Object.create(null),groups=Object.create(null),groupLabels=Object.create(null),aggregations=Object.create(null);
 for(const r of result.records.values()){
  const url=base+r.source.path+(r.source.line?'#L'+r.source.line:'');
  records.set(r.key,{id:r.key,displayId:label(r),name:r.title,state:own(states,r.status)??r.status,url,type:r.type,status:r.status,dimensions:r.dimensions,dependencyCheck:r.dependencyCheck,source:r.source,propertyProvenance:{name:propertyClaim({...r.source,rule:'pmds-record-title',competence:'identity'}),type:propertyClaim({...r.source,rule:'pmds-record-type',competence:'identity'}),status:propertyClaim({...r.source,rule:'pmds-record-status',classification:r.status==='unknown'?'unknown':'derived',competence:'record_status',reason:r.status==='unknown'?'not_determined':null})},raw:r.raw,extra:r.extra});
  if(r.evidence)evidence[r.key]=r.evidence.raw;
  for(const [rel,name] of Object.entries(relations)){
   for(const target of r.references[rel]?.keys??[]){
    if(rel==='parent'){(children[target]??=[]).push(r.key);edges.push([target,r.key,name])}
    else if(rel==='depends_on'){(blockers[r.key]??=[]).push(target);edges.push([target,r.key,name])}
    else edges.push([r.key,target,name]);
   }
  }
 }
 const activities=[...result.records.values()].filter(r=>activityTypes.has(r.type));
 const roots=activities.filter(r=>!r.references.parent.keys.some(k=>activityTypes.has(result.records.get(k)?.type)));
 const milestoneRoots=roots.map(r=>[r.key,r.title,records.get(r.key).state]);
 function group(key,title,ids){if(ids.length){groups[key]=new Set(ids);groupLabels[key]=title}}
 const desc=(key)=>{const seen=new Set(),pending=[key];while(pending.length){const k=pending.pop();if(seen.has(k))continue;seen.add(k);pending.push(...(children[k]??[]))}return [...seen]};
 group('overview','Panoramica',roots.map(r=>r.key));
 for(const r of roots)if(children[r.key]?.length)group('scope:'+r.key,label(r)+' · '+r.title,desc(r.key));
 group('decisions','Decisioni',[...result.records.values()].filter(r=>r.type==='decision').map(r=>r.key));
 const inGroups=new Set(Object.values(groups).flatMap(x=>[...x]));
 group('other','Altri record',[...records.keys()].filter(k=>!inGroups.has(k)));
 const active=activities.filter(r=>r.status==='in_progress');
 const current=active.find(r=>r.type==='task')??active[0]??roots[0]??[...result.records.values()][0];
 const defaultSelection=current.key;
 const defaultGroup=Object.keys(groups).find(k=>groups[k].has(defaultSelection))??Object.keys(groups)[0];
 // Per-record positions supply the common contract; PMDS UI lays out each
 // selected group locally so sparse groups do not create off-screen nodes.
 const nodes=[...records.values()].map((r,i)=>[r.id,r.name,own(kinds,r.type)??r.type,r.state,r.url,100+180*(i%5),70+100*Math.floor(i/5)]);
 for(const r of activities)aggregations[r.key]=aggregateTerminal(result.records,r.key);
 const checkpoint=result.checkpoint.map(c=>({date:c.date,next:c.next,fields:c.fields,source:c.source}));
 const checkpointVersion=checkpoint.map(c=>c.fields['versione applicativa']).find(Boolean);
 const issues=d.issues.slice().sort((a,b)=>b.number-a.number),prs=d.prs.slice().sort((a,b)=>b.number-a.number);
 return {semantic:semanticModel(records,{profile:'pmds',revision:d.sha,projectId:project.id,governance:governanceProfile(d,project,'pmds',result.sources,result),structure:{children,edges,nodes,nativeRecords:result.records,...structuralDeclarations(result,project,d)}}),sourceInventory:sourceInventory(d,project),mode:'pmds',records,children,edges,nodes,groups,groupLabels,milestones:milestoneRoots.length?milestoneRoots:[[defaultSelection]],defaultGroup,defaultSelection,
  evidence,blockers,issues,prs,priorities:{},warnings:result.diagnostics.map(x=>[x.code,x.path,x.line,x.record].filter(Boolean).join(' · ')),diagnostics:result.diagnostics,
  release:checkpointVersion??'Non rilevata',releaseLabel:checkpointVersion?'Versione applicativa documentata':'Release documentata',
  phase:active.length?active.map(label).join(', '):'Nessuna in corso documentata',checkpoint,sourceList:result.sources,aggregations,aggregation:result.aggregation};
}
