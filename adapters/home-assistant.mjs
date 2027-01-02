import {semanticModel} from '../core/semantic-model.mjs';
import {governanceProfile} from '../core/governance-profile.mjs';
import {sourceInventory,propertyClaim} from '../core/source-inventory.mjs';
import {aggregateHomeAssistant} from './home-assistant-aggregation.mjs';
import {isRegister,parseHomeAssistantRegister} from './home-assistant-register.mjs';
import {reconcileOriginals} from './home-assistant-originals.mjs';
import {interpretDependencies} from './home-assistant-dependencies.mjs';

const labels={unknown:'Non determinabile',completed:'Completata',planned:'Pianificata',in_review:'In verifica',in_progress:'In corso',blocked:'Bloccata',deferred:'Rinviata',suspended:'Sospesa'};
export function interpret(d,project){
 const paths=Object.keys(d.docs).filter(key=>isRegister(d.docs[key]));
 if(paths.length!==1)throw Error('Registro assente o ambiguo');
 const [path]=paths;
 const p=parseHomeAssistantRegister(d.docs[path]),o=reconcileOriginals(p.records),dep=interpretDependencies(p.records);
 const key=(ns,id)=>project.id+':'+ns+':'+id;
 const records=new Map(),children=Object.create(null),edges=[],groups=Object.create(null),groupLabels=Object.create(null),evidence=Object.create(null),blockers=Object.create(null);
 const url=line=>'https://github.com/'+project.repository+'/blob/'+d.sha+'/'+path+'#L'+line;
 function add(ns,id,name,status,type,line,extra={}){const k=key(ns,id);records.set(k,{id:k,displayId:id,name,state:labels[status]??status,status,type,url:url(line),source:{path,line,revision:d.sha},propertyProvenance:{name:propertyClaim({path,line,revision:d.sha,competence:ns==='original'?'reference':'identity',rule:ns==='original'?'ha-reference-label':'ha-register-name',classification:ns==='original'?'derived':'documented'}),status:propertyClaim({path,line,revision:d.sha,competence:ns==='intervention'?'local_status':'unknown',raw:extra.raw?.statusRaw??null,rule:'ha-register-status',classification:ns==='intervention'&&status!=='unknown'?'derived':'unknown',reason:status==='unknown'?(ns==='intervention'?'not_interpreted':'not_determined'):null})},...extra});return k}
 function link(parent,child){(children[parent]??=[]).push(child);edges.push([parent,child,'gerarchia'])}
 const roots=p.phases.map(f=>add('phase',f.id,f.name,'unknown','milestone',f.line));
 groups.overview=new Set(roots);groupLabels.overview='Panoramica';
 for(const f of p.phases){const k=key('phase',f.id);groups['scope:'+k]=new Set([k]);groupLabels['scope:'+k]=f.name}
 for(const r of p.records){
  const k=add('intervention',r.id,r.name,r.state,'task',r.line,{raw:r,dimensions:{priorityRaw:r.priority,responsible:r.responsible,statusRaw:r.statusRaw,acceptanceRaw:r.acceptanceRaw}});
  const parent=key('phase',r.phaseId);link(parent,k);groups['scope:'+parent].add(k);evidence[k]=r.acceptanceRaw;
 }
 for(const r of o.originals){
  const first=p.records.find(x=>x.id===r.groupIds[0]);
  const k=add('original',r.id,'Riferimento '+r.id,'unknown','evidence',first.line,{referenceOnly:true});
  for(const id of r.groupIds){const parent=key('intervention',id);edges.push([parent,k,'riferimento originale']);const phase=p.records.find(x=>x.id===id).phaseId;groups['scope:'+key('phase',phase)].add(k)}
 }
 for(const e of dep.relations){const from=key('intervention',e.from),to=key('intervention',e.to);if(e.kind==='dependency'){edges.push([to,from,'prerequisito']);(blockers[from]??=[]).push(to)}else edges.push([from,to,'riferimento'])}
 const nodes=[...records.values()].map((r,i)=>[r.id,r.name,r.type,r.state,r.url,100+180*(i%5),70+100*Math.floor(i/5)]);
 const activitySummary=aggregateHomeAssistant(p.records);
 const phaseSummaries=Object.fromEntries(p.phases.map(f=>[key('phase',f.id),aggregateHomeAssistant(p.records.filter(r=>r.phaseId===f.id))]));
 const diagnostics=[...p.warnings,...o.warnings,...dep.warnings].map(w=>({...w,path,revision:d.sha}));
 return {semantic:semanticModel(records,{profile:'ha',revision:d.sha,projectId:project.id,governance:governanceProfile(d,project,'ha'),structure:{children,edges,nodes}}),sourceInventory:sourceInventory(d,project),mode:'pmds',records,children,edges,nodes,groups,groupLabels,milestones:roots.map(k=>[k,records.get(k).name,records.get(k).state]),defaultGroup:'overview',defaultSelection:roots[0],evidence,blockers,issues:d.availability?.issues==='acquired'?d.issues:[],prs:d.availability?.prs==='acquired'?d.prs:[],availability:d.availability,priorities:{},warnings:diagnostics.map(x=>(x.code==='unmapped_state'?'Stato non interpretato':x.code)+' · '+(x.id??x.groupId??'')),diagnostics,release:'Non rilevata',releaseLabel:'Release documentata',phase:'Non determinabile',checkpoint:[],sourceList:Object.keys(d.docs).map(path=>({path,role:'Documento acquisito',namespace:'HA'})),aggregations:{},activitySummary,phaseSummaries,dependencyNotes:dep.notes};
}
