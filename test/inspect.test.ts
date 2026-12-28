import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { type Block, inspect } from 'whatblocked';
import { createBlock, strongestBlock } from '../dist/block.js';

const errorPage: string = JSON.parse(
  await readFile(
    new URL('../samples/cloudflare-error-1015.json', import.meta.url),
    'utf8',
  ),
).response.body;

function inspectErrorPage(code: string, status: number): Block | null {
  return inspect({ status, body: errorPage.replaceAll('1015', code) }).block;
}

const cloudflareBlocks = {
  1005: { outcome: 'denied', level: 4, reason: 'network' },
  1006: { outcome: 'denied', level: 4, reason: 'ip' },
  1007: { outcome: 'denied', level: 4, reason: 'ip' },
  1008: { outcome: 'denied', level: 4, reason: 'ip' },
  1009: { outcome: 'denied', level: 4, reason: 'country' },
  1010: { outcome: 'denied', level: 4, reason: 'browser-signature' },
  1011: { outcome: 'denied', level: 4, reason: null },
  1012: { outcome: 'denied', level: 4, reason: null },
  1015: { outcome: 'rate-limited', level: 1, reason: 'rate' },
  1020: { outcome: 'denied', level: 4, reason: 'site-rule' },
  1106: { outcome: 'denied', level: 4, reason: 'ip' },
};

for (const [code, expected] of Object.entries(cloudflareBlocks)) {
  test(`explains Cloudflare error ${code}`, () => {
    assert.deepEqual(inspectErrorPage(code, 403), {
      vendor: 'cloudflare',
      certainty: 'confirmed',
      code,
      evidence: [{ from: 'body', found: `error_code=${code}` }],
      ...expected,
    });
  });
}

test('does not call a Cloudflare site problem a block, even with a 403 or 429', () => {
  for (const code of ['1000', '1002', '1003', '1013', '1014', '1034']) {
    assert.equal(inspectErrorPage(code, 403), null, code);
  }
  assert.equal(inspectErrorPage('1025', 429), null);
});

test('recognises a Cloudflare challenge from the body alone', async () => {
  const sample = JSON.parse(
    await readFile(
      new URL('../samples/cloudflare-challenge.json', import.meta.url),
      'utf8',
    ),
  );
  const { block } = inspect({ body: sample.response.body });

  assert.equal(block?.vendor, 'cloudflare');
  assert.equal(block?.outcome, 'browser-check');
  assert.equal(block?.certainty, 'likely');
});

test('uses the status only when nothing else explains the response', () => {
  assert.deepEqual(inspect({ status: 429 }).block, {
    vendor: null,
    outcome: 'rate-limited',
    level: 1,
    certainty: 'likely',
    code: null,
    reason: 'rate',
    evidence: [{ from: 'status', found: '429' }],
  });
  assert.equal(inspect({ status: 403 }).block?.outcome, 'unknown');
  for (const status of [200, 202, 404, 405, 500]) {
    assert.equal(inspect({ status }).block, null, String(status));
  }
});

test('ignores hosts that are only named in a content security policy', () => {
  const policy = "script-src https://challenges.cloudflare.com 'self'";

  assert.deepEqual(
    inspect({
      status: 200,
      headers: { 'content-security-policy': policy },
      body: `<meta http-equiv="Content-Security-Policy" content="${policy}"><h1>Shop</h1>`,
    }),
    { block: null, technologies: [] },
  );
});

test('picks the same block whatever the order of the rules', () => {
  const block = (outcome: Block['outcome'], certainty: Block['certainty']) =>
    createBlock({ vendor: null, outcome, certainty, evidence: [] });
  const matches = [
    { ruleId: 'b.denied', block: block('denied', 'confirmed') },
    { ruleId: 'a.denied', block: block('denied', 'confirmed') },
    { ruleId: 'a.captcha', block: block('captcha', 'confirmed') },
    { ruleId: 'a.likely', block: block('denied', 'likely') },
    { ruleId: 'a.not-a-block', block: null },
  ];

  const expected = matches[1]?.block;
  assert.equal(strongestBlock(matches), expected);
  assert.equal(strongestBlock(matches.toReversed()), expected);
});
