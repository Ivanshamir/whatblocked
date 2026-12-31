import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inspect } from 'whatblocked';

test('finds the Google CAPTCHA page in another language', () => {
  const { block } = inspect({
    status: 429,
    body: `<body onload="if(solveSimpleChallenge) {solveSimpleChallenge(0,0);}">
<form id="captcha-form" action="index" method="post"></form>
Nuestros sistemas han detectado tráfico inusual procedente de tu red de ordenadores.`,
  });

  assert.equal(block?.vendor, 'google');
  assert.equal(block?.outcome, 'captcha');
});

for (const status of [429, 503]) {
  test(`finds the Google "Sorry..." page with status ${status}`, () => {
    const { block } = inspect({
      status,
      body: "<title>Sorry...</title><h1>We're sorry...</h1><p>... but your computer or network may be sending automated queries.</p>",
    });

    assert.equal(block?.vendor, 'google');
    assert.equal(block?.outcome, 'denied');
  });
}
