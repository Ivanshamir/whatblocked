import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { inspect } from 'whatblocked';

async function readPage(sampleName: string): Promise<string> {
  const sample = await readFile(
    new URL(`../samples/${sampleName}.json`, import.meta.url),
    'utf8',
  );
  return JSON.parse(sample).response.body;
}

const challengePage = await readPage('aws-waf-challenge');
const captchaPage = await readPage('aws-waf-captcha');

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

test('recognises an AWS WAF challenge page from the body alone', () => {
  const { block } = inspect({ body: challengePage });

  assert.equal(block?.vendor, 'aws-waf');
  assert.equal(block?.outcome, 'browser-check');
  assert.equal(block?.certainty, 'likely');
});

test('recognises an AWS WAF CAPTCHA page from the body alone', () => {
  const { block } = inspect({ body: captchaPage });

  assert.equal(block?.vendor, 'aws-waf');
  assert.equal(block?.outcome, 'captcha');
  assert.equal(block?.certainty, 'likely');
});

test('does not call a page that loads the AWS WAF script itself a block', () => {
  const body = `<script>window.awsWafCookieDomainList = ['example.com'];</script>
<script src="https://example.edge.sdk.awswaf.com/example/challenge.js" defer></script>
<form><div id="captcha-container"></div></form>`;

  assert.equal(inspect({ status: 200, body }).block, null);
});

test('ignores an article that shows the code of an AWS WAF page', () => {
  const body = `<pre>${captchaPage.replaceAll('<', '&lt;')}</pre>`;

  assert.equal(inspect({ status: 200, body }).block, null);
});

test('does not call an unknown AWS WAF action a block', () => {
  const result = inspect({
    status: 200,
    headers: { 'x-amzn-waf-action': 'something-new' },
  });

  assert.equal(result.block, null);
  assert.equal(result.technologies[0]?.name, 'AWS WAF');
});
