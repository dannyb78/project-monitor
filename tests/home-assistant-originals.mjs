import assert from 'node:assert/strict';
import {reconcileOriginals} from '../adapters/home-assistant-originals.mjs';
const r=reconcileOriginals([{id:'M01',originalsRaw:'HA01-01, 03.01, HA01-01'},{id:'M02',originalsRaw:'03.01, invalid'}]);
assert.equal(r.originals.length,2);
assert.deepEqual(r.originals[1],{id:'03.01',groupIds:['M01','M02']});
assert.deepEqual(r.warnings.map(w=>w.code),['duplicate_original','invalid_original','shared_original']);
console.log('PASS HA originals: identity, shared references, duplicates, invalid IDs');
