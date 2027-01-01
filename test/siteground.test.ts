import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inspect } from 'whatblocked';

test('finds the SiteGround browser check without the body', () => {
  const { block } = inspect({
    status: 202,
    headers: { 'sg-captcha': 'challenge' },
  });

  assert.equal(block?.vendor, 'siteground');
  assert.equal(block?.outcome, 'browser-check');
  assert.equal(block?.certainty, 'likely');
});
