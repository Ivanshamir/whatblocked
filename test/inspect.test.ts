import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inspect } from 'whatblocked';

test('a plain 200 response is not reported as blocked', () => {
  assert.deepEqual(inspect({ status: 200 }), { block: null, technologies: [] });
});
