import assert from 'node:assert/strict';
import fs from 'node:fs';
import {interpretPMDS,resolveLocal} from '../core/pmds/interpreter.mjs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const sha='a'.repeat(40),at='2026-12-29T00:00:00Z';
const config={projectId:'example',sections:{roadmap:'Records',decisions:'Decisions',status:'Checkpoint'}};
const index=(sources='| Roadmap | [R](road.md) | default |\n| Decisioni | [D](dec.md) | default |\n| Stato operativo | [S](status.md) | default |')=>`## Standard documentale
| Campo | Valore |
|---|---|
| Identificativo progetto | example |
| Standard | PMDS |
| Versione standard | 0.1 |
| Lingua | it |
## Fonti ufficiali
| Ruolo | Documento | Namespace |
|---|---|---|
${sources}
`;
const table=(body,header='ID | Titolo | Tipo | Stato | Genitore | Dipende da')=>'## Records\n| '+header+' |\n| '+header.split('|').map(()=> '---').join(' | ')+' |\n'+body+'\n';
const base={sha,at,docs:{'README.md':index(),'road.md':table('| M | Milestone | milestone | in_progress | — | Nessuno |\n| A | Analisi | task | completed | M | Nessuno |\n| B | Costruire | task | planned | M | A |'),'dec.md':'## Decisions\n| ID | Titolo | Tipo | Stato | Data | Autorità | Contenuto |\n|---|---|---|---|---|---|---|\n| D | Scelta | decision | approved | 2026-12-29 | Daniele | Test |','status.md':'## Checkpoint\n| Campo | Valore |\n|---|---|\n| Data | 2026-12-29 |\n| Baseline applicativa | main |\n| Prossimo punto di ripresa | B |'}};
const run=(patch={},c=config)=>interpretPMDS({...base,docs:{...base.docs,...patch}},c);
const key=id=>'example:default:'+id;
const code=(m,c)=>m.diagnostics.some(x=>x.code===c);
let m=run();
assert(m.valid,JSON.stringify(m.diagnostics));assert.equal(m.records.size,4);
assert.equal(m.records.get(key('A')).status,'completed');assert.deepEqual(m.records.get(key('B')).references.depends_on.keys,[key('A')]);assert.equal(m.checkpoint.length,1);assert.equal(m.records.get(key('B')).dependencyCheck.value,'satisfied');
assert.deepEqual(run(),m); // deterministic with fixed input
// FT02: explicit delegated document, relative path + anchor; ordinary evidence is not fetched.
const dh='ID | Titolo | Tipo | Stato | Genitore | Dipende da | Piano di dettaglio';
m=run({'road.md':table('| M | Milestone | milestone | in_progress | — | Nessuno | [Plan](plans/next.md#records) |',dh),'plans/next.md':table('| A | Child | task | planned | M | Nessuno |')});
assert(m.valid,JSON.stringify(m.diagnostics));assert.equal(m.records.get(key('A')).source.path,'plans/next.md');
assert.deepEqual(m.records.get(key('A')).references.parent.keys,[key('M')]);
assert.equal(resolveLocal('plans/next.md','../../secret.md'),null);
assert.equal(resolveLocal('road.md','https://other.invalid/private.md'),null);
// FT04: same ID in separate namespaces, explicit cross-namespace reference.
m=run({'road.md':table('| A | Uno | task | completed | default | — | Nessuno |\n| A | Due | task | planned | other | — | default:A |','ID | Titolo | Tipo | Stato | Namespace | Genitore | Dipende da')});
assert(m.valid,JSON.stringify(m.diagnostics));assert(m.records.has(key('A')));assert.deepEqual(m.records.get('example:other:A').references.depends_on.keys,[key('A')]);
// FT06: duplicate, cycle, missing, ambiguous anchor, unknown state.
for(const [body,expected] of [
 ['| A | One | task | planned | — | Nessuno |\n| A | Two | task | planned | — | Nessuno |','RECORD_DUPLICATE'],
 ['| A | One | task | planned | B | Nessuno |\n| B | Two | task | planned | A | Nessuno |','HIERARCHY_CYCLE'],
 ['| A | One | task | planned | — | B |\n| B | Two | task | planned | — | A |','DEPENDENCY_CYCLE'],
 ['| A | | task | planned | — | Nessuno |','FIELD_REQUIRED'],
 ['| A | One | task | maybe | — | Nessuno |','STATUS_INVALID'],
 ['| A | One | task | planned | B,C | Nessuno |','PARENT_MULTIPLE']
]){m=run({'road.md':table(body)});assert(!m.valid);assert(code(m,expected),JSON.stringify(m.diagnostics))}
m=run({'road.md':table('| M | Milestone | milestone | in_progress | — | Nessuno | [Plan](plans/next.md#records) |',dh),'plans/next.md':table('| A | Child | task | planned | M | Nessuno |')+'\n## Records\n'});assert(!m.valid);assert(code(m,'ANCHOR_AMBIGUOUS'));
m=run({'road.md':table('| M | Milestone | milestone | planned | — | Nessuno | [Plan](road.md#records) |',dh)});assert(!m.valid);assert(code(m,'DELEGATION_CYCLE'));
m=run({'road.md':table('| A | One | task | planned | — | Missing |')});assert(m.valid);assert(code(m,'REFERENCE_UNRESOLVED'));assert.equal(m.records.get(key('A')).dependencyCheck.value,'unknown');
// FT12: comments, fenced examples, headings outside declared section, equivalent sheet.
const sheet='## Records\n### A – Analisi\n- Tipo: task\n- Stato: Completato\n- Genitore: —\n- Dipende da: Nessuno\n\n```md\n### Bad – Example\n- Tipo: task\n- Stato: planned\n```\n<!--\n### Hidden – Example\n- Tipo: task\n- Stato: planned\n-->\n## Altro\n### Fake – Example\n- Tipo: task\n- Stato: planned\n';
m=run({'road.md':sheet});assert(m.valid,JSON.stringify(m.diagnostics));assert.equal(m.records.size,2);assert.equal(m.records.get(key('A')).status,'completed');
const equivalent=run({'road.md':table('| A | Analisi | task | completed | — | Nessuno |')});assert.equal(equivalent.records.get(key('A')).status,m.records.get(key('A')).status);
// FT10 restricted paths; no external fetch in pure engine.
m=run({'road.md':table('| M | Milestone | milestone | planned | — | Nessuno | [Private](https://other.invalid/private.md) |',dh)});assert(!m.valid);assert(code(m,'DELEGATION_INVALID'));
// FT07: checkpoint narrates a divergent state, never redefines roadmap record.
m=run({'status.md':base.docs['status.md']+'\n| Nota | A non completata |'});assert.equal(m.records.get(key('A')).status,'completed');
// CA07 terminal counts: a parent task is not counted twice; suspended stays
// in denominator; cancelled/proposed excluded; acceptance is independent.
m=run({'road.md':table('| M | Root | milestone | in_progress | — | Nessuno | unknown |\n| P | Parent | task | completed | M | Nessuno | accepted |\n| A | Leaf | task | completed | P | Nessuno | pending |\n| B | Suspended | task | suspended | P | Nessuno | not_required |\n| C | Cancelled | task | cancelled | P | Nessuno | unknown |','ID | Titolo | Tipo | Stato | Genitore | Dipende da | Accettazione')});
assert(m.valid,JSON.stringify(m.diagnostics));assert.equal(m.aggregation.total,2);assert.equal(m.aggregation.completed,1);assert.equal(m.aggregation.suspended,1);assert.equal(m.aggregation.excluded,1);assert.equal(m.aggregation.acceptance.total,1);assert.equal(m.aggregation.acceptance.accepted,0);
// FT07 primary conflict: keep both provenance claims, no chosen primary status.
m=run({'road.md':table('| A | One | task | planned | — | Nessuno |\n| A | Two | task | completed | — | Nessuno |')});
assert(!m.valid);assert(code(m,'PRIMARY_CONFLICT'));assert.equal(m.records.get(key('A')).status,'unknown');assert.equal(m.records.get(key('A')).conflicts.length,1);assert.equal(m.aggregation,null);
m=run({'status.md':base.docs['status.md'].replace('2026-12-29','2026-02-31')});assert(!m.valid);assert(code(m,'CHECKPOINT_FIELDS_REQUIRED'));
m=run({'status.md':base.docs['status.md']+'\n| Data | 2026-12-30 |'});assert(!m.valid);assert(code(m,'FIELD_TABLE_INVALID'));
// Real public PMDS snapshot fixture at baseline (read only).
const realCfg={projectId:'project-monitor',sections:{roadmap:'Record roadmap',decisions:'Record decisioni',status:'Checkpoint'},historicalDecisionExceptions:['D01','D02','D03','D04'].map(x=>'project-monitor:default:'+x)};
const realFixture=JSON.parse(read('tests/fixtures/pmds-project-monitor-4348d66.json'));
const realDocs=realFixture.docs;
m=interpretPMDS({sha:realFixture.sha,at,docs:realDocs},realCfg);
assert(m.valid,JSON.stringify(m.diagnostics));assert.equal(m.records.size,25);assert.equal(m.records.get('project-monitor:default:PM02.01').status,'planned');assert.equal(m.diagnostics.filter(x=>x.code==='HISTORICAL_DATE_UNKNOWN').length,4);
assert(!interpretPMDS({sha,at,docs:realDocs},{...realCfg,historicalDecisionExceptions:[]}).valid);
console.log('PASS PMDS: FT01/02/04/06/10/12 core; FT07 primary conflict and checkpoint precedence; CA07 terminal counts; real baseline 16 roadmap + 9 decisions, 4 historical warnings.');
