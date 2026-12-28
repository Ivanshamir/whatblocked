import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { type Block, inspect } from 'whatblocked';

const { response } = JSON.parse(
  await readFile(
    new URL('../samples/imperva-blocked.json', import.meta.url),
    'utf8',
  ),
);

function inspectCode(code: string): Block | null {
  const body = response.body.replace('edet=16', `edet=${code}`);
  return inspect({ status: 403, body }).block;
}

const blockCodes = {
  12: { outcome: 'captcha', level: 3, reason: null },
  14: { outcome: 'denied', level: 4, reason: 'site-rule' },
  15: { outcome: 'denied', level: 4, reason: 'site-rule' },
  16: { outcome: 'denied', level: 4, reason: 'site-rule' },
  17: { outcome: 'denied', level: 4, reason: 'site-rule' },
  18: { outcome: 'denied', level: 4, reason: null },
};

for (const [code, expected] of Object.entries(blockCodes)) {
  test(`explains Imperva code ${code}`, () => {
    assert.deepEqual(inspectCode(code), {
      vendor: 'imperva',
      certainty: 'confirmed',
      code,
      evidence: [{ from: 'body', found: `edet=${code}` }],
      ...expected,
    });
  });
}

test('does not call an Imperva connection or set-up problem a block', () => {
  for (const code of ['3', '8', '22', '30', '48']) {
    assert.equal(inspectCode(code), null, code);
  }
});

test('reports an Imperva code that the documentation does not explain', () => {
  assert.deepEqual(inspectCode('99'), {
    vendor: 'imperva',
    outcome: 'unknown',
    level: null,
    certainty: 'likely',
    code: '99',
    reason: null,
    evidence: [{ from: 'body', found: 'edet=99' }],
  });
});

test('gives the same Imperva block from the body alone', () => {
  const fromFullResponse = inspect(response).block;

  assert.equal(fromFullResponse?.code, '16');
  assert.deepEqual(inspect({ body: response.body }).block, fromFullResponse);
});

test('reads the Imperva code when the page escapes the address', () => {
  const body = response.body.replaceAll('&', '&amp;');

  assert.equal(inspect({ body }).block?.code, '16');
});

test('reads the Imperva code whatever the order of the iframe attributes', () => {
  const body = response.body.replace(
    /<iframe (id="main-iframe") (src="[^"]*")/,
    '<iframe $2 $1',
  );

  assert.match(body, /<iframe src=/);
  assert.equal(inspect({ body }).block?.code, '16');
});

test('ignores an article that shows the code of an Imperva page', () => {
  const body = `<pre>${response.body.replaceAll('<', '&lt;')}</pre>`;

  assert.equal(inspect({ status: 200, body }).block, null);
});

test('keeps IP addresses, site numbers and cookie values out of the evidence', () => {
  const result = inspect({
    ...response,
    headers: {
      'x-iinfo': '9-12345678-0',
      'set-cookie': ['visid_incap_2345678=secret', 'nlbi_2345678=secret'],
    },
  });

  assert.match(response.body, /cip=192\.0\.2\.1/);
  assert.doesNotMatch(
    JSON.stringify(result),
    /192\.0\.2\.1|2345678|12345678|secret/,
  );
});
