import assert from 'node:assert/strict';
import {interpret} from '../adapters/home-assistant.mjs';
const header='| ID | ID originali | Intervento | Responsabile | Priorità | Beneficio | Rischio | Impegno | Tipo | Nuovo HW | Stato | Dipendenze | Accettazione / note |';
const row=(id,orig,dep)=>'| '+[id,orig,'Synthetic task','X00','P1','A','M','B','Test','No','Da avviare',dep,'Pending'].join(' | ')+' |';
const doc=['## Fase 0 — Baseline',header,row('B01','HA01-01','—'),row('B02','03.01','B01')].join('\n');
assert.throws(()=>interpret({docs:{a:doc,b:doc}},{}),/ambiguo/);
const m=interpret({sha:'a'.repeat(40),docs:{'example/tasks.md':doc},availability:{issues:'not_acquired',prs:'not_acquired'}},{id:'synthetic',repository:'example/test'});
assert.equal(m.records.size,5);assert.equal(m.children['synthetic:phase:0'].length,2);assert.equal(m.records.get('synthetic:original:03.01').referenceOnly,true);assert.equal(m.records.get('synthetic:intervention:B01').dimensions.priorityRaw,'P1');assert.deepEqual(m.blockers['synthetic:intervention:B02'],['synthetic:intervention:B01']);assert.equal(m.availability.issues,'not_acquired');
console.log('PASS HA model: qualified IDs, hierarchy, references, availability');

const acquired=interpret({sha:'a'.repeat(40),docs:{'example/tasks.md':doc},availability:{issues:'acquired',prs:'acquired'},issues:[],prs:[{number:7,title:'Synthetic PR',draft:true}]},{id:'synthetic',repository:'example/test'});
assert.deepEqual(acquired.issues,[]);assert.equal(acquired.availability.issues,'acquired');assert.deepEqual(acquired.prs,[{number:7,title:'Synthetic PR',draft:true}]);
assert.deepEqual(m.issues,[]);assert.deepEqual(m.prs,[]);
console.log('PASS D52 HA list projection and zero versus unavailable');
