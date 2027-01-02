import assert from 'node:assert/strict';
import {interpretPMDS} from '../core/pmds/interpreter.mjs';
const sha='a'.repeat(40);
const docs={
 'README.md': '# Test\n## Standard documentale\n| Campo | Valore |\n| --- | --- |\n| Standard | PMDS |\n| Versione standard | 0.1 |\n| Identificativo progetto | test |\n## Fonti ufficiali\n| Ruolo | Documento | Namespace |\n| --- | --- | --- |\n| roadmap | [Road](road.md) | default |\n| decisions | [Dec](dec.md) | default |\n| status | [Status](status.md) | default |',
 'road.md':'## Records\n| ID | Tipo | Titolo | Stato |\n| --- | --- | --- | --- |\n| A | task | First | planned |\n\n| B | task | Second | planned |',
 'dec.md':'## Records\n| ID | Tipo | Titolo | Stato | Contenuto |\n| --- | --- | --- | --- | --- |\n| D1 | decision | Decision | proposed | Test |',
 'status.md':'## Checkpoint\n| Campo | Valore |\n| --- | --- |\n| Data | 2027-01-01 |\n| Baseline | test |\n| Prossimo punto di ripresa | Test |'
};
const result=interpretPMDS({sha,docs,at:'2027-01-01T00:00:00Z'},{projectId:'test',sections:{roadmap:'Records',decisions:'Records',status:'Checkpoint'}});
assert.equal(result.records.has('test:default:A'),true);
assert.equal(result.records.has('test:default:B'),false);
assert.ok(result.diagnostics.some(d=>d.code==='TABLE_ROW_UNINTERPRETED'&&d.path==='road.md'&&d.line===6&&d.revision===sha));
console.log('PASS D59 interrupted table diagnostic');

const cfg={projectId:'test',sections:{roadmap:'Records',decisions:'Records',status:'Checkpoint'}};
const interrupted={...docs,'README.md':docs['README.md']+'\n\n| requirements | [Req](req.md) | default |','status.md':docs['status.md']+'\n\n| Extra | Omitted |'};
const extended=interpretPMDS({sha,docs:interrupted,at:'2027-01-01T00:00:00Z'},cfg);
for(const path of ['README.md','status.md']){
 assert.ok(extended.diagnostics.some(d=>d.code==='TABLE_ROW_UNINTERPRETED'&&d.path===path&&d.revision===sha));
}
assert.equal(extended.sources.some(s=>s.path==='req.md'),false);
console.log('PASS D59 interrupted index and checkpoint diagnostic');

import {productionClaim} from '../adapters/chords-viewer.mjs';
const claim=productionClaim('## Baseline\n- Produzione v0.8.2, build X\n## Storico\n- Produzione v0.7.2','docs/STATUS.md',sha);
assert.equal(claim.value,'v0.8.2');assert.equal(claim.sources[0].line,2);assert.equal(claim.sources[0].revision,sha);
assert.equal(productionClaim('## Baseline\n- Produzione v0.8.2\n- Produzione v0.7.2','docs/STATUS.md',sha).reason,'conflict');
assert.equal(productionClaim('## Baseline\n- Candidato v0.8.2\n## Storico\n- Produzione v0.7.2','docs/STATUS.md',sha).value,null);
console.log('PASS D59 competent production claim');

import {sourceInventory,propertyClaim} from '../core/source-inventory.mjs';
const inventory=sourceInventory({sha,docs:{'a.md':'private synthetic'},sourceResults:{'b.md':{status:'missing',revision:sha}}},{sources:[{path:'a.md'},{path:'b.md'},{path:'c.md'}]});
assert.deepEqual(inventory.map(x=>x.acquisition),['acquired','missing','not_acquired']);
assert.ok(inventory.every(x=>x.validity==='unknown'&&x.competence==='unknown'));
assert.ok(!JSON.stringify(inventory).includes('private synthetic'));
assert.equal(propertyClaim({path:'a.md',line:2,revision:sha,rule:'synthetic'}).validity,'unknown');
console.log('PASS D59 source inventory');

import {parseHomeAssistantRegister} from '../adapters/home-assistant-register.mjs';
const haHeader='| ID | ID originali | Intervento | Responsabile | Priorità | Beneficio | Rischio | Impegno | Tipo | Nuovo HW | Stato | Dipendenze | Accettazione / note |';
const haRow=id=>'| '+id+' | A1 | Test | HA01 | Alta | - | - | - | - | - | completata | - | - |';
const ha=parseHomeAssistantRegister(['## Fase 1 – Test',haHeader,haRow('M01'),'',haRow('M02')].join('\n'));
assert.equal(ha.records.length,1);assert.ok(ha.warnings.some(w=>w.code==='uninterpreted_register_row'&&w.id==='M02'&&w.line===5));
console.log('PASS D59 HA interrupted register');

import {cvRowCoverage} from '../adapters/chords-viewer.mjs';
assert.deepEqual(cvRowCoverage('| M02 | Known |\n\n| M04 | Missing |','road.md',sha,['M02']),[{code:'CV_ROW_NOT_PROJECTED',id:'M04',path:'road.md',line:3,revision:sha}]);
console.log('PASS D59 CV coverage');

const scoped=propertyClaim({path:'register.md',line:4,revision:sha,rule:'ha-register-status',competence:'local_status',raw:'completata',classification:'derived'});
assert.equal(scoped.competence,'local_status');
assert.equal(scoped.raw,'completata');
assert.equal(scoped.classification,'derived');
assert.equal(scoped.validity,'unknown');
assert.deepEqual(scoped.sources,[{path:'register.md',line:4,revision:sha}]);
console.log('PASS D59 scoped property provenance');

import {statusOf} from '../adapters/chords-viewer.mjs';
assert.equal(statusOf('M04 stato non specificato'),'Stato da riconciliare');
assert.equal(statusOf('M04 pianificata'),'Pianificata');
console.log('PASS D59 conservative CV status');

import {interpret as interpretCv,extractCvRoadmap} from '../adapters/chords-viewer.mjs';
import fs from 'node:fs';
const cvProject=JSON.parse(fs.readFileSync(new URL('../projects/chords-viewer.json',import.meta.url)));
const cvBase=JSON.parse(fs.readFileSync(new URL('../projects/chords-viewer.snapshot.json',import.meta.url)));
const [statusPath,roadPath,planPath]=cvProject.sources.map(s=>s.path);
const modern=structuredClone(cvBase);
modern.docs[statusPath]='## Checkpoint corrente\n- Produzione: v0.8.3, verifica sintetica\n- Fase corrente: transizione a v0.8.4\n## Baseline storica\n- Produzione v0.7.2\n## M03 storico\nM03.8 pianificata';
modern.docs[roadPath]=modern.docs[roadPath].replace('## Backlog vigente','| M04 Documentazione · completata | esempio |\n| v0.8.3 · accettata | esempio |\n| v0.8.4 Playlist con Set · implementazione autorizzata | esempio |\n| v2.1 Nuova evoluzione | esempio |\n\n## Gerarchia M03 e stato delle sottoattività\n| ID | Attività | Stato | Evidenza |\n|---|---|---|---|\n'+Array.from({length:9},(_,i)=>'| M03.'+(i+1)+' | Attività '+(i+1)+' | Completata | esempio |').join('\n')+'\n\n## Backlog vigente');
modern.docs[planPath]=modern.docs[planPath].replace('## Preparazione storica','| I09 | Completata |\n\n## Preparazione storica');
const cv=interpretCv(modern,cvProject);
assert.equal(cv.release,'v0.8.3');
assert.equal(cv.phase,'v0.8.4');assert.equal(cv.defaultGroup,'v0.8.4');
assert.equal(cv.records.get('M04').state,'Completata');
assert.equal(cv.records.get('v0.8.4').state,'Stato da riconciliare');
assert.ok(cv.records.has('v2.1')&&cv.milestones.some(m=>m[0]==='v2.1')&&cv.groups['v2.1'].has('v2.1'));
assert.equal(cv.children.M03.length,9);assert.equal(cv.records.get('M03.9').state,'Completata');
assert.equal(cv.records.get('M03.8').state,'Completata');
assert.equal(cv.records.get('I09').state,'Completata');
assert.ok(cv.children.M02.includes('I09'));assert.ok(cv.records.has('I06.5'));
for(const id of ['M04','v0.8.3','v0.8.4','v2.1','M03.9','I09']){
 const p=cv.records.get(id).propertyProvenance.state;
 assert.equal(p.sources[0].revision,modern.sha);assert.ok(p.sources[0].line>0);
}
assert.equal(cv.records.get('I06.5').propertyProvenance.state.validity,'historical');
assert.equal(cv.propertyProvenance.release.sources[0].line,2);
assert.equal(cv.propertyProvenance.phase.sources[0].line,3);
const dup=extractCvRoadmap('## Milestone\n| Tappa | Condizione |\n|---|---|\n| M99 Test · accettata | x |\n| M99 Test · in corso | y |','road.md',sha);
assert.equal(dup.records.get('M99').state,'Stato da riconciliare');
assert.equal(dup.records.get('M99').propertyProvenance.state.sources.length,2);
assert.ok(dup.diagnostics.some(x=>x.code==='CV_DUPLICATE_ID'&&x.line===5));
console.log('PASS D59 CV document-driven milestones, additional tasks and phase rows, current checkpoint, historical isolation, conflicts and provenance');
