import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inspect } from 'whatblocked';

const title = '<title>Client Challenge</title>';
const script = '<script src="/_fs-ch-example/script.js"></script>';

test('recognises a Fastly challenge page from the body alone', () => {
  const { block } = inspect({ body: title + script });

  assert.equal(block?.vendor, 'fastly');
  assert.equal(block?.outcome, 'browser-check');
});

test('does not report a page that only shares the title', () => {
  assert.equal(inspect({ status: 200, body: title }).block, null);
});

test('ignores an article that shows the code of a Fastly challenge page', () => {
  const body = `<pre>${(title + script).replaceAll('<', '&lt;')}</pre>`;

  assert.equal(inspect({ status: 200, body }).block, null);
});

test('keeps the name of the Fastly server out of the evidence', () => {
  const { technologies } = inspect({
    headers: { 'x-served-by': 'cache-abc1234-ABC, cache-xyz9876-XYZ' },
  });

  assert.deepEqual(technologies[0]?.evidence, [
    { from: 'header', found: 'x-served-by: cache-' },
  ]);
});

test('does not take the x-served-by header of another server for Fastly', () => {
  const { technologies } = inspect({ headers: { 'x-served-by': 'web-1' } });

  assert.deepEqual(technologies, []);
});
