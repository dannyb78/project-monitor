import assert from 'node:assert/strict';
import {interpretDependencies} from '../adapters/home-assistant-dependencies.mjs';
const p=interpretDependencies([{id:'M01',dependenciesRaw:'M02–M03'},{id:'M02',dependenciesRaw:'M01 coordinato; M99'},{id:'M03',dependenciesRaw:'M01'}]);
assert.equal(p.relations.filter(e=>e.kind==='dependency').length,3);
assert.equal(p.relations.filter(e=>e.kind==='reference').length,1);
assert.equal(p.notes.length,1);
assert.ok(p.warnings.some(w=>w.code==='missing_reference'));
assert.ok(p.warnings.some(w=>w.code==='dependency_cycle'));
console.log('PASS HA dependencies: ranges, mixed prose, missing references, cycles');
