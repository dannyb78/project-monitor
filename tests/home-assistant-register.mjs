import assert from 'node:assert/strict';
import {parseHomeAssistantRegister,normalizeHomeAssistantState} from '../adapters/home-assistant-register.mjs';
const header='| ID | ID originali | Intervento | Responsabile | Priorità | Beneficio | Rischio | Impegno | Tipo | Nuovo HW | Stato | Dipendenze | Accettazione / note |';
const sep='|'+Array(13).fill('---').join('|')+'|';
const row=(id,state)=>'| '+[id,'X01','Synthetic task','X00','P1','A','M','B','Test','No',state,'—','Pending'].join(' | ')+' |';
const doc=['# Synthetic register','## Fase 0 — Baseline',header,sep,row('B01','Completata'),'','## Fase 1 — Test',header,sep,row('M01','Implementata; collaudi residui'),row('M02','Da avviare'),'## Registro aggiornamenti',header,sep,row('M03','Completata')].join('\n');
const parsed=parseHomeAssistantRegister(doc);assert.equal(parsed.phases.length,2);assert.equal(parsed.records.length,3);assert.equal(parsed.records[0].state,'completed');assert.equal(parsed.records[1].state,'in_review');assert.equal(parsed.records[1].statusRaw,'Implementata; collaudi residui');assert.equal(parsed.records[2].state,'planned');assert.equal(parsed.records[0].priority,'P1');assert.equal(parsed.warnings.length,0);
assert.throws(()=>parseHomeAssistantRegister(doc.replace('M02','M01')),/duplicato/);
assert.throws(()=>parseHomeAssistantRegister(doc.replace('Priorità','Priority')),/Intestazione/);
assert.throws(()=>parseHomeAssistantRegister('empty'),/incompleto/);
console.log('PASS HA register: phases, rows, raw dimensions, conservative states, malformed input');

for(const [raw,expected] of [['Da progettare','planned'],['Da verificare','in_review'],['Bloccata da prerequisito','blocked'],['Parziale: lavoro residuo','in_progress'],['Completata (S02, 16/12/2026)','completed'],['Completata per finalità principali; export rinviato','unknown'],['Completata: diagnosi','unknown'],['Da attuare progressivamente','unknown']])assert.equal(normalizeHomeAssistantState(raw),expected,raw);
