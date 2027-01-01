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
