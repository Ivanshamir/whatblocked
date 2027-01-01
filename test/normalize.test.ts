import assert from 'node:assert/strict';
import type { IncomingHttpHeaders } from 'node:http';
import { test } from 'node:test';
import type { HeadersInput, ResponseInput } from 'whatblocked';
import {
  BODY_END_LENGTH,
  BODY_START_LENGTH,
  normalizeResponse,
} from '../dist/normalize.js';

const expectedHeaders = new Map([
  ['server', ['cloudflare']],
  ['cf-mitigated', ['challenge']],
]);

const nodeHeaders: IncomingHttpHeaders = {
  server: 'cloudflare',
  'cf-mitigated': 'challenge',
};

const headerInputs: Record<string, HeadersInput> = {
  'a Headers object': new Headers({
    Server: 'cloudflare',
    'CF-Mitigated': 'challenge',
  }),
  'a Map': new Map([
    ['Server', 'cloudflare'],
    ['CF-Mitigated', 'challenge'],
  ]),
  'a plain object': { Server: 'cloudflare', 'CF-Mitigated': ' challenge ' },
  'Node response headers': nodeHeaders,
};

for (const [description, headers] of Object.entries(headerInputs)) {
  test(`reads headers from ${description}`, () => {
    assert.deepEqual(normalizeResponse({ headers }).headers, expectedHeaders);
  });
}

test('keeps cookie names and drops cookie values', () => {
  const secret = 'secret-value';
  const response = normalizeResponse({
    headers: { 'Set-Cookie': [`visid_incap_1=${secret}; Path=/`, 'nlbi_1=x'] },
  });

  assert.deepEqual(response.cookieNames, new Set(['visid_incap_1', 'nlbi_1']));
  assert.equal(response.headers.has('set-cookie'), false);
});

test('reads every cookie from a Headers object', () => {
  const headers = new Headers();
  headers.append('set-cookie', 'first=1');
  headers.append('set-cookie', 'second=2');

  assert.deepEqual(
    normalizeResponse({ headers }).cookieNames,
    new Set(['first', 'second']),
  );
});

test('reads cookies that were joined into one header', () => {
  const joined =
    'first=1; Expires=Wed, 21 Oct 2026 07:28:00 GMT; Path=/, second=2; Secure';

  assert.deepEqual(
    normalizeResponse({ headers: { 'set-cookie': joined } }).cookieNames,
    new Set(['first', 'second']),
  );
});

test('treats a header called __proto__ as ordinary data', () => {
  const headers = JSON.parse('{"__proto__": "polluted", "server": "nginx"}');
  const response = normalizeResponse({ headers });

  assert.deepEqual(response.headers.get('__proto__'), ['polluted']);
  assert.deepEqual(response.headers.get('server'), ['nginx']);
  assert.equal(Object.hasOwn(Object.prototype, 'server'), false);
});

test('gives empty values when everything is missing', () => {
  const empty = {
    status: null,
    headers: new Map(),
    cookieNames: new Set(),
    body: '',
    scriptAddresses: [],
    generators: [],
  };

  assert.deepEqual(normalizeResponse({}), empty);
  assert.deepEqual(
    normalizeResponse({ headers: { server: undefined, via: [] } }),
    empty,
  );
});

test('ignores values of the wrong type', () => {
  const strangeResponse = {
    status: '403',
    headers: { server: 42, via: [null, 'proxy'] },
    body: { message: 'not text' },
  } as unknown as ResponseInput;

  assert.deepEqual(normalizeResponse(strangeResponse), {
    status: null,
    headers: new Map([['via', ['proxy']]]),
    cookieNames: new Set(),
    body: '',
    scriptAddresses: [],
    generators: [],
  });
});

test('reads script addresses in every way that HTML allows', () => {
  const body = `
    <script src="https://example.com/double.js"></script>
    <script async src='/single.js'></script>
    <SCRIPT SRC=//example.com/unquoted.js></SCRIPT>
    <script
      defer
      src="next-line.js"
    ></script>
    <script>const src = "inline.js";</script>
    <script data-src="later.js"></script>`;

  assert.deepEqual(normalizeResponse({ body }).scriptAddresses, [
    'https://example.com/double.js',
    '/single.js',
    '//example.com/unquoted.js',
    'next-line.js',
  ]);
});

test('reads every generator tag', () => {
  const body = `
    <meta name="generator" content="First 1.0" />
    <META NAME='Generator' CONTENT='Second 2.0'>
    <meta name=generator content="Third">
    <meta name="generator" content="">
    <meta name="description" content="Fourth">`;

  assert.deepEqual(normalizeResponse({ body }).generators, [
    'First 1.0',
    'Second 2.0',
    'Third',
  ]);
});

test('keeps only the start and the end of a large body', () => {
  const start = 'a'.repeat(BODY_START_LENGTH);
  const end = 'c'.repeat(BODY_END_LENGTH);
  const body = `${start}${'b'.repeat(1_000_000)}${end}`;

  assert.equal(normalizeResponse({ body }).body, `${start}\n${end}`);
  assert.equal(normalizeResponse({ body: start + end }).body, start + end);
});
