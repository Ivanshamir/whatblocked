import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inspect } from 'whatblocked';

function blockPage(blockId: string): string {
  return `<title>Sucuri WebSite Firewall - Access Denied</title><table><tr><td>Block ID:</td>\n<td><span>${blockId}</span></td></tr></table>`;
}

const documentedCodes = [
  { code: 'GEO01', reason: 'country' },
  { code: 'GEO02', reason: 'country' },
  { code: 'BLACK02', reason: 'ip' },
  { code: 'PBI009', reason: 'ip' },
  { code: 'IPB17', reason: 'ip' },
  { code: 'CUST01', reason: 'site-rule' },
  { code: 'PAR010', reason: 'site-rule' },
];

for (const { code, reason } of documentedCodes) {
  test(`explains Sucuri block ${code}`, () => {
    const { block } = inspect({ status: 403, body: blockPage(code) });

    assert.equal(block?.certainty, 'confirmed');
    assert.equal(block?.code, code);
    assert.equal(block?.reason, reason);
  });
}

test('reports a Sucuri code without a known reason', () => {
  const { block } = inspect({ status: 403, body: blockPage('XSS040') });

  assert.equal(block?.outcome, 'denied');
  assert.equal(block?.certainty, 'likely');
  assert.equal(block?.code, 'XSS040');
  assert.equal(block?.reason, null);
});

test('recognises a Sucuri block from the header alone', () => {
  const { block } = inspect({
    status: 403,
    headers: { 'x-sucuri-block': 'DDOS22' },
  });

  assert.equal(block?.vendor, 'sucuri');
  assert.equal(block?.outcome, 'denied');
});
