import assert from 'node:assert/strict';
import {startManaged} from '../local/windows/managed.mjs';
assert.equal(typeof startManaged,'function');
await assert.rejects(startManaged('/nonexistent-d57-config.json',{}));
console.log('PASS D57 managed entrypoint rejects missing config');
