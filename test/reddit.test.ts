import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inspect } from 'whatblocked';

const MESSAGE = "You've been blocked by network security.";

test('finds the Reddit message at the end of a very long page', () => {
  const styles = `<style>${'a{color:red}'.repeat(20_000)}</style>`;
  const { block } = inspect({
    body: `<body class=theme-beta><div>${styles}<div>${MESSAGE}</div></div>`,
  });

  assert.equal(block?.vendor, 'reddit');
  assert.equal(block?.outcome, 'denied');
});

test('does not call a Reddit page that quotes the message a block', () => {
  const { block } = inspect({
    status: 200,
    body: `<!DOCTYPE html><html><head></head><body class=theme-beta><p>${MESSAGE}</p></body></html>`,
  });

  assert.equal(block, null);
});
