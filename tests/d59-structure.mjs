import assert from 'node:assert/strict';
import fs from 'node:fs';
import {semanticModel} from '../core/semantic-model.mjs';
import {interpret as cv} from '../adapters/chords-viewer.mjs';
import {interpret as ha} from '../adapters/home-assistant.mjs';
import {interpret as pm} from '../adapters/pmds.mjs';
import {readStatic} from '../local/static.mjs';
import {fileURLToPath} from 'node:url';
const sha='a'.repeat(40),source={path:'synthetic.md',line:1,revision:sha};
const same=(id,type,status='planned',extra={})=>({id,name:'Name '+id,type,status,source,raw:{status},...extra});
const rows=[same('M','milestone'),same('A','task'),same('B','task'),same('C','task','completed',{dimensions:{acceptance:{value:'rejected',raw:'rejected'}}}),same('D','task','cancelled'),same('R','task','completed'),same('E','task','planned'),same('X','evidence'),same('Y','task','completed',{referenceOnly:true}),same('U','task','unknown')];
const records=new Map(rows.map(r=>[r.id,r]));
const children={M:['A','B','R','E','D','Y','U'],A:['C','X'],B:['C','C']};
const declarations=[
 {subject:'R',kind:'recurrence',value:'definition',period:'weekly',source,raw:'synthetic definition'},
 {subject:'E',kind:'recurrence',value:'execution',definition:'R',source,raw:'synthetic execution'},
 {subject:'C',kind:'residual',target:'E',reference:'decision A',transfer:'declared',scope:'only test residue',source,raw:'synthetic explicit transfer'},
 {subject:'C',kind:'residual',target:'other:private:T',transfer:'declared',source,raw:'unresolved'},
 {subject:'M',kind:'strategic_type',value:'line',source,raw:'explicit line'},
 {subject:'M',kind:'line',value:'software',source,raw:'explicit line'},
 {subject:'C',kind:'condition',transition:'close',source,raw:'manual review'},
 {subject:'C',kind:'recurrence',value:'definition',source:{...source,revision:'b'.repeat(40)}}
];
const model=semanticModel(records,{profile:'pmds',projectId:'synthetic',revision:sha,structure:{children,declarations}});
const s=model.structure, c=s.records.get('C');
assert.deepEqual(c.parents,['A','B']);assert.equal(s.hierarchy.filter(x=>x.child==='C').length,2);
assert.equal(s.records.get('M').strategicType.value,'line');assert.equal(s.records.get('M').line.value,'software');
assert.equal(c.identity.title,'Name C');assert.equal(c.identity.localId,'C');
assert.deepEqual(new Set(s.aggregates.get('M').ids),new Set(['C','E','U']));
assert.equal(s.aggregates.get('M').counts.completed,1);assert.equal(s.aggregates.get('M').counts.unknown,1);
assert.equal(s.aggregates.get('M').acceptance.rejected,1);assert.equal(s.aggregates.get('M').progress,null);
assert.equal(s.aggregates.get('M').total,3);assert.equal(s.total.total,3);
assert.equal(s.records.get('R').recurrence.value,'definition');assert.equal(s.records.get('E').recurrence.value,'execution');
assert.equal(c.recurrence.value,null);assert.equal(c.residuals[0].target,'E');assert.equal(c.residuals[0].authorityEffect,'not_determined');assert.equal(c.residuals[1].target,null);
assert.equal(model.records.get('C').dimensions.advancement.value,'completed');assert.equal(model.records.get('E').dimensions.authorization.value,null);
assert.equal(c.conditions[0].transition,'close');
const broken=semanticModel(records,{profile:'pmds',projectId:'different',revision:sha,structure:{children:{A:['B','MISSING'],B:['A','C']}}}).structure;
assert.ok(broken.diagnostics.some(x=>x.code==='STRUCTURE_CYCLE_OR_DEPENDENT'));assert.ok(broken.diagnostics.some(x=>x.code==='STRUCTURE_UNRESOLVED_PARENT'));
assert.equal(broken.total.ids.includes('C'),false);assert.equal(broken.records.get('C').identity.projectId,'different');
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url)));
const cvp=read('projects/chords-viewer.json'),cvd=structuredClone(read(cvp.snapshot)),road=cvp.sources[1].path;
cvd.docs[road]='## Milestone\n| Tappa | Condizione di uscita |\n|---|---|\n| v2.1 Evoluzione · aperta | Include v2.1.0–v2.1.2; #76 resta da collocare. |\n| v2.1.0 · accettata | prova |\n| v2.1.1 · completata | prova |\n| v2.1.2 · pianificata | prova |\n| v2.1.3 · pianificata | prova |\n\n## Gerarchia M03 e stato delle sottoattività\n| ID | Attività | Stato |\n|---|---|---|\n| M03.9 | Nuova | Completata |';
const cm=cv(cvd,cvp),cs=cm.semantic.structure;
assert.deepEqual(cs.records.get('v2.1').children,['v2.1.0','v2.1.1','v2.1.2']);
assert.equal(cs.records.get('v2.1.3').parents.length,0);assert.equal(cs.records.get('v2.1').version.value,'v2.1');
assert.equal(cs.records.get('v2.1').residuals[0].reference,'#76');
assert.equal(cs.aggregates.get('v2.1').total,0);
assert.equal(cs.records.get('M03.9').parents[0],'M03');assert.equal(cs.aggregates.get('M03').total,1);
assert.equal(cs.records.get('I06.5').historical,true);assert.ok(cs.hierarchy.some(h=>h.classification==='historical'));
const header='| ID | ID originali | Intervento | Responsabile | Priorità | Beneficio | Rischio | Impegno | Tipo | Nuovo HW | Stato | Dipendenze | Accettazione / note |';
const hp={id:'synthetic-ha',repository:'example/private',sources:[{path:'register.md'}]};
const hd={sha,docs:{'register.md':['## Fase 1 — Prova',header,'| M01 | HA01-01 | Test | X01 | alta | - | - | - | - | - | completata | - | - |','| M02 | HA01-01 | Periodica | X01 | alta | - | - | - | ricorrente | - | completata | M01 | - |'].join('\n')},availability:{issues:'not_acquired',prs:'not_acquired'}};
const hm=ha(hd,hp),hs=hm.semantic.structure;
assert.equal(hs.total.unit,'intervention_group');assert.equal(hs.total.total,1);
assert.equal(hs.records.get('synthetic-ha:intervention:M02').recurrence.value,'definition');
assert.equal(hs.records.get('synthetic-ha:phase:1').strategicType.value,'phase');
assert.ok(hs.records.get('synthetic-ha:original:HA01-01').referenceOnly);assert.equal(hm.activitySummary.total,2);
const pp=read('projects/project-monitor.json'),pd=read(pp.snapshot),ps=pm(pd,pp).semantic.structure;
assert.equal(ps.projectId,pp.id);assert.ok(ps.total.total>0);assert.equal(ps.total.unit,'terminal_task');
const condition={id:'cond',activity:{key:'C'},subject:{key:'E',resolved:true},transition:'close',group:'g',predicate:'accepted',scope:'local',revisionRef:{value:'rev'},source};
const v=semanticModel(records,{profile:'pmds-v02',projectId:'synthetic',revision:sha,structure:{conditions:[condition],conditionResults:new Map([['C',{start:true,close:null}]])}}).structure;
assert.equal(v.records.get('C').conditions[0].subjectRevision,'rev');assert.deepEqual(v.records.get('C').conditionResults,{start:true,close:null});
assert.ok(await readStatic(fileURLToPath(new URL('../',import.meta.url)),'/core/structural-model.mjs'));
console.log('PASS D59 T05 identities, documented hierarchy, strategic types, historical and unresolved references');
console.log('PASS D59 T06 unique terminal units, HA original references excluded, independent acceptance, cycle containment');
console.log('PASS D59 T07 scoped conditions, recurrence definition/execution, explicit residual and unresolved transfer, no implicit transition');
import {structuralDeclarations} from '../adapters/pmds.mjs';
const ids=['METODO','v0.5','v0.6','v0.8','PM00.09','PM02.07','PM03.05'];
const native=new Map(ids.map(id=>['project-monitor:default:'+id,{id,key:'project-monitor:default:'+id,namespace:'default'}]));
const rs={records:native,sources:[{role:'roadmap',path:'road.md'},{role:'decisions',path:'dec.md'}]};
const docs={'road.md':'Il percorso METODO comprende standard storico v0.5, metodo generale, piloti e specifica tecnica.\n- D56 A–C (Daniele, 2027-01-01): v0.5, v0.6 e v0.8 completate e accettate con riserve. Residui di validazione e tracciabilità a PM00.09, interpretazione e associazioni a PM02.07, rappresentazione a PM03.05; altro rinviato.',
 'dec.md':'| D56 | Chiusura aggregata v0.5, v0.6 e v0.8 | decision | approved | 2027-01-01 | Daniele | trasferimento residui, nessuna ripresa applicativa. |'};
const projected=structuralDeclarations(rs,pp,{sha,docs});
assert.equal(projected.closureGroups.length,1);assert.equal(projected.closureGroups[0].subjects.length,3);
assert.deepEqual(projected.closureGroups[0].transfers.map(t=>t.target),ids.slice(4).map(id=>'project-monitor:default:'+id));
assert.ok(projected.declarations.filter(d=>d.kind==='residual').every(d=>!d.target));
assert.equal(structuralDeclarations(rs,pp,{sha,docs:{...docs,'dec.md':docs['dec.md']+'\n'+docs['dec.md'].replace('approved','rejected')}}).closureGroups.length,0);
assert.equal(structuralDeclarations(rs,{...pp,id:'other-project'},{sha,docs}).closureGroups.length,0);
console.log('PASS D59 T07 PM closure group, explicit target transfers, conflicting source and project scope');
