import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inspect } from 'whatblocked';

test('does not report status 202 or 405 without the AWS WAF header', () => {
  for (const status of [202, 405]) {
    assert.deepEqual(inspect({ status }), { block: null, technologies: [] });
  }
});

test('recognises the AWS WAF header whatever the status', () => {
  const { block } = inspect({
    status: 200,
    headers: { 'X-Amzn-Waf-Action': 'captcha' },
  });

  assert.equal(block?.vendor, 'aws-waf');
  assert.equal(block?.outcome, 'captcha');
});

test('does not call an unknown AWS WAF action a block', () => {
  const result = inspect({
    status: 200,
    headers: { 'x-amzn-waf-action': 'something-new' },
  });

  assert.equal(result.block, null);
  assert.equal(result.technologies[0]?.name, 'AWS WAF');
});
