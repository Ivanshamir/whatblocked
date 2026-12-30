import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inspect } from 'whatblocked';

const title = '<title>Vercel Security Checkpoint</title>';
const link = '<a href="https://vercel.link/security-checkpoint">';

test('recognises a Vercel challenge page from the body alone', () => {
  const { block } = inspect({ body: title + link });

  assert.equal(block?.vendor, 'vercel');
  assert.equal(block?.outcome, 'browser-check');
});

test('does not report a page that only shares the title', () => {
  assert.equal(inspect({ status: 200, body: title }).block, null);
});
