import assert from 'node:assert/strict';
import {aggregateHomeAssistant} from '../adapters/home-assistant-aggregation.mjs';
const a=aggregateHomeAssistant([{id:'M01',state:'completed'},{id:'M02',state:'deferred'},{id:'M03',state:'unknown'},{id:'M04',state:'in_review'}]);
assert.equal(a.total,4);assert.equal(a.counts.completed,1);assert.equal(a.counts.deferred,1);assert.equal(a.counts.unknown,1);assert.equal(a.counts.in_review,1);assert.equal(a.progress,null);
assert.throws(()=>aggregateHomeAssistant([{id:'M01'},{id:'M01'}]),/duplicato/);
console.log('PASS HA aggregation: unique groups, separate states, no inferred progress');
