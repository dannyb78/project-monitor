import {semanticModel} from '../core/semantic-model.mjs';
// Separate adapter for the explicitly declared PMDS 0.2 profile.
import {interpretV02} from '../core/pmds-v02/engine.mjs';
export {acquireV02Documents as acquireDocuments} from '../core/pmds-v02/acquire.mjs';
const labels={proposed:'Proposta',planned:'Pianificata',in_progress:'In corso',in_review:'In verifica',
 completed:'Completata',suspended:'Sospesa',cancelled:'Annullata',superseded:'Superata',
 approved:'Approvata',rejected:'Respinta',revoked:'Revocata'};
function name(r){return r.namespace==='default'?r.id:r.namespace+':'+r.id;}
export function interpret(d,project){
  const cfg=project.pmds02;
  if(project.privateLocal||[project.accessClass,cfg?.accessClass].some(x=>x!==undefined&&x!=='public'))throw Error('ACCESS_UNCERTAIN');
  if(!cfg||cfg.contractVersion!=='0.2'||cfg.profileId!=='markdown-git'||cfg.profileVersion!=='1')throw Error('PMDS v0.2: dichiarazione incompatibile');
  const semantic=interpretV02(d,{...cfg,id:project.id,repository:project.repository,accessClass:'public'});
  if(!semantic.valid){
    const codes=semantic.diagnostics.filter(x=>['error','critical'].includes(x.severity)).map(x=>x.code);
    throw Error('PMDS v0.2: '+[...new Set(codes)].join(', '));
  }
  if(!semantic.records.size)throw Error('PMDS v0.2: nessun record');
  const base='https://github.com/'+project.repository+'/blob/'+d.sha+'/';
  const records=new Map(),children=Object.create(null),edges=[],evidence=Object.create(null),blockers=Object.create(null);
  const groups=Object.create(null),groupLabels=Object.create(null);
  const all=[...semantic.records.values()];
  for(const r of all){
    const url=base+r.source.path+'#L'+r.source.line;
    records.set(r.key,{id:r.key,displayId:name(r),name:r.title,state:labels[r.status]||r.status,
      type:r.type,status:r.status,url,raw:r.raw,extra:r.extra,dimensions:r.dimensions,
      dependencyCheck:{value:({true:'satisfied',false:'unsatisfied'})[semantic.conditionResults.get(r.key)?.start]??'unknown'},source:r.source,provenance:r.provenance,conditionResults:semantic.conditionResults.get(r.key)||null});
    if(r.raw.evidenced_by)evidence[r.key]=r.raw.evidenced_by;
    for(const ref of r.references.parent){
      if(!semantic.records.has(ref.key))continue;
      (children[ref.key]??=[]).push(r.key);edges.push([ref.key,r.key,'gerarchia']);
    }
    for(const ref of r.references.depends_on){
      if(!semantic.records.has(ref.key))continue;
      (blockers[r.key]??=[]).push(ref.key);edges.push([ref.key,r.key,'prerequisito']);
    }
  }
  for(const rel of semantic.relations)if(rel.source.resolved&&rel.target.resolved&&
    rel.qualification==='declared'&&rel.effective===true&&rel.source.key!==rel.target.key){
    edges.push([rel.source.key,rel.target.key,rel.predicate]);
  }
  const roots=all.filter(r=>['task','milestone'].includes(r.type)&&
    !r.references.parent.some(p=>semantic.records.has(p.key)));
  const current=all.find(r=>r.type==='task'&&r.status==='in_progress')||
    all.find(r=>r.status==='in_progress')||roots[0]||all[0];
  const addGroup=(key,title,members)=>{if(members.length){groups[key]=new Set(members);groupLabels[key]=title;}};
  addGroup('overview','Panoramica',roots.map(r=>r.key));
  for(const [i,r] of roots.entries()){
    if(!children[r.key]?.length)continue;
    const ids=new Set(),pending=[r.key];
    while(pending.length){const k=pending.pop();if(ids.has(k))continue;ids.add(k);pending.push(...(children[k]||[]));}
    addGroup('scope'+i,name(r)+' · '+r.title,[...ids]);
  }
  addGroup('decisions','Decisioni',all.filter(r=>r.type==='decision').map(r=>r.key));
  const seen=new Set(Object.values(groups).flatMap(x=>[...x]));
  addGroup('other','Altri record',all.filter(r=>!seen.has(r.key)).map(r=>r.key));
  const defaultGroup=Object.keys(groups).find(k=>groups[k].has(current.key))||Object.keys(groups)[0];
  const nodes=all.map((r,i)=>[r.key,r.title,r.type,labels[r.status]||r.status,
    records.get(r.key).url,100+180*(i%5),70+100*Math.floor(i/5)]);
  const milestones=roots.map(r=>[r.key,r.title,labels[r.status]||r.status]);
  const issues=Array.isArray(d.issues)?d.issues.slice().sort((a,b)=>b.number-a.number):[];
  const prs=Array.isArray(d.prs)?d.prs.slice().sort((a,b)=>b.number-a.number):[];
  const version=semantic.checkpoint?.['versione applicativa'];
  return {semantic:semanticModel(records,{profile:'pmds-v02',revision:d.sha,projectId:project.id,governance:{},pronouncements:[...semantic.effectivePronouncements.values()],structure:{children,edges,nodes,nativeRecords:semantic.records,relations:semantic.relations,conditions:semantic.conditions,conditionResults:semantic.conditionResults}}),mode:'pmds-v02',records,children,edges,nodes,groups,groupLabels,milestones:milestones.length?milestones:[[current.key]],
    defaultGroup,defaultSelection:current.key,evidence,blockers,issues,prs,priorities:{},
    warnings:semantic.diagnostics.map(x=>x.code+(x.path?' · '+x.path:'')),
    diagnostics:semantic.diagnostics,sourceList:semantic.sources,
    phase:semantic.fronts.filter(x=>x.status==='in_progress').map(x=>x.id).join(', ')||'Nessuna in corso documentata',
    release:version||'Non rilevata',releaseLabel:'Versione documentata',checkpoint:semantic.checkpoint?[{fields:semantic.checkpoint}]:[],
    aggregation:null,aggregations:{},fronts:semantic.fronts,
    issueAssociations:semantic.issues,issuePriorities:semantic.issuePriorities,
    conditions:semantic.conditionResults,pronouncements:semantic.effectivePronouncements,
    revisions:semantic.revisions,coverage:semantic.coverage};
}
