import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inspect, type ResponseInput } from 'whatblocked';

const ONE_MEGABYTE = 1_000_000;
// Each case needs a few milliseconds. The limit is high so that a slow CI
// machine does not fail.
const TIME_LIMIT_MS = 1_000;

function fillOneMegabyte(text: string): string {
  return text.repeat(Math.ceil(ONE_MEGABYTE / text.length));
}

function inspectQuickly(response: ResponseInput) {
  const start = performance.now();
  const result = inspect(response);
  const duration = performance.now() - start;

  assert.ok(duration < TIME_LIMIT_MS, `took ${Math.round(duration)} ms`);
  return result;
}

// Each page repeats the text that a rule looks for first, so the rule has to
// start again at every repeat.
const hostilePages = {
  'Cloudflare challenge': fillOneMegabyte('<script window._cf_chl_opt'),
  'Cloudflare HTML error':
    '<div id="cf-error-details"' +
    fillOneMegabyte(`<span data-translate="error"></span>${' '.repeat(100)}`),
  'Cloudflare 1020 error':
    '<div class="cf-error-title"' +
    fillOneMegabyte('<span class="cf-code-label"><span>1'),
  'Cloudflare JSON error': `{"cloudflare_error":${fillOneMegabyte('"error_code":     ')}`,
  'Cloudflare Markdown error': `---\ncloudflare_error: true${fillOneMegabyte('\nerror_code: 1')}`,
  'Imperva block': `<iframe id="main-iframe"${fillOneMegabyte('src="/_Incapsula_Resource?&edet=')}`,
  'Fastly challenge': fillOneMegabyte('<title>Client Challenge</title'),
  'script tag without an address': fillOneMegabyte('<script '),
  'script tag with an address': fillOneMegabyte('<script src=x '),
  'generator tag without content': fillOneMegabyte('<meta name="generator" '),
  'generator tag with content': fillOneMegabyte(
    '<meta name="generator" content="WordPress ',
  ),
  'open bracket': fillOneMegabyte('<'),
};

for (const [description, body] of Object.entries(hostilePages)) {
  test(`checks a 1 MB page with a repeated ${description} quickly`, () => {
    assert.equal(inspectQuickly({ status: 200, body }).block, null);
  });
}

test('checks very large headers quickly', () => {
  const { block } = inspectQuickly({
    status: 200,
    headers: {
      server: fillOneMegabyte('cloudflare '),
      'set-cookie': [
        fillOneMegabyte('visid_incap=1, '),
        ...Array.from({ length: 50_000 }, (_, index) => `cookie${index}=1`),
      ],
    },
  });

  assert.equal(block, null);
});

const strangeResponses = {
  'headers that are null': { headers: null },
  'headers that are text': { headers: 'server: cloudflare' },
  'headers that are a list of pairs': { headers: [['server', 'cloudflare']] },
  'header values that are objects': { headers: { server: {}, 'cf-ray': [{}] } },
  'a status that is text': { status: '403' },
  'a status that is not a number': { status: Number.NaN },
  'a binary body': { body: new Uint8Array(3) },
  'a cut-off Imperva page': {
    body: '<iframe id="main-iframe" src="/_Incapsula_Resource?edet=',
  },
  'cut-off Cloudflare JSON': { body: '{"cloudflare_error":true,"error_code":' },
};

for (const [description, response] of Object.entries(strangeResponses)) {
  test(`gives a normal result for ${description}`, () => {
    assert.deepEqual(inspect(response as unknown as ResponseInput), {
      block: null,
      technologies: [],
    });
  });
}
