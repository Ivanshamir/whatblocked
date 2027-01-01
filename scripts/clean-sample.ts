import { readFile } from 'node:fs/promises';
import { isIPv6 } from 'node:net';
import { fileURLToPath } from 'node:url';

export interface CapturedResponse {
  url: string;
  status: number;
  headers: Record<string, string | string[]>;
  body: string;
}

const REMOVED = '[REMOVED]';

// These names and addresses are reserved for documentation, so they belong to
// nobody (RFC 2606, RFC 5737 and RFC 3849).
const EXAMPLE_HOST = 'example.com';
const EXAMPLE_EMAIL = 'user@example.com';
const EXAMPLE_IPV4 = '192.0.2.1';
const EXAMPLE_IPV6 = '2001:db8::1';

type HeaderCleaner = (value: string, siteHost: string) => string;

// Every header that is not listed here is dropped, because an unknown header
// could identify the site or the person who captured the response.
const HEADER_CLEANERS = new Map<string, HeaderCleaner>([
  ['content-type', cleanText],
  ['server', cleanText],
  ['cf-mitigated', cleanText],
  ['x-amzn-waf-action', cleanText],
  ['sg-captcha', cleanText],
  ['x-datadome', cleanText],
  ['x-sucuri-block', cleanText],
  ['x-vercel-mitigated', cleanText],
  ['cf-ray', () => REMOVED],
  ['x-iinfo', () => REMOVED],
  ['akamai-grn', () => REMOVED],
  ['eo-log-uuid', () => REMOVED],
  ['x-amz-cf-id', () => REMOVED],
  ['x-azure-ref', () => REMOVED],
  ['x-kpsdk-ct', () => REMOVED],
  ['x-li-pop', () => REMOVED],
  ['x-sucuri-id', () => REMOVED],
  ['x-vercel-id', () => REMOVED],
  ['x-served-by', cleanServedBy],
  ['set-cookie', cleanCookie],
]);

// The Imperva rule reads "edet". "cip" holds an IP address, which is replaced
// separately, so tests can check that it never reaches the evidence.
const KEPT_QUERY_PARAMETERS = new Set(['edet', 'cip']);

const QUERY_PARAMETER = /([?&](?:amp;)?)([\w-]+)=[^&"'\s<>]*/g;
const EMAIL = /[\w.+-]{1,64}(?:@|%40)[\w-]{1,63}(?:\.[\w-]{1,63}){1,8}/g;
const INCIDENT_ID = /(incident[ _]id\W{1,3})[\d-]+/gi;
const CALLER_LOCATION =
  /((?:Country|Data center): |your IP address is in \()[^<)\n]{1,60}/g;
// AWS WAF puts an encrypted token in the page, and the ID of the site's set-up in
// the address of its scripts.
const AWS_WAF_TOKEN = /("(?:key|iv|context)":\s{0,5}")[^"]{1,5000}/g;
const AWS_WAF_SCRIPT =
  /https:\/\/[^/"\s]{1,100}\.(token|captcha)\.awswaf\.com\/[^"\s]{1,200}\//g;
const DATADOME_TOKEN = /('(?:cid|hsh|e|cookie)':')[^']{1,2000}/g;
const DATADOME_SITE_NUMBER = /'s':\d{1,20}/g;
const AKAMAI_REFERENCE =
  /\b(\d{1,3}(?:\.|&#46;))[0-9a-f]{5,12}(?:(?:\.|&#46;)[0-9a-f]{5,12}){2}\b/g;
const AZURE_REFERENCE = /(Ref [ABC]: )[\w:-]{1,64}/g;
const SUCURI_TOKEN = /(sucuri_cloudproxy_js='',S=')[^']{1,20000}/g;
// The number of the server that answered, which shows where the caller is.
const SUCURI_SERVER_ID = /(Server ID:<\/td>\s{0,10}<td><span>)\d{1,10}/g;
// It starts with the region that answered, which shows where the caller is.
const VERCEL_REQUEST_ID = /\b[a-z]{3}\d{1,2}::[\w:-]{8,100}/g;
const HEX_ID = /\b[0-9a-f]{16,}(?:-[a-z]{3})?\b/gi;
const LONG_TOKEN = /(?<![\w-])(?=[a-z_-]*\d)[\w-]{24,}/gi;
const IPV4 = /(?<!\d)(?:\d{1,3}\.){3}\d{1,3}(?!\d)/g;
const IPV6_CANDIDATE =
  /(?:(?<=%[0-9a-f]{2})|(?<![\w:]))(?:[0-9a-f]{0,4}(?::|%3a)){2,8}(?:(?:\d{1,3}\.){3}\d{1,3}|[0-9a-f]{0,4})(?![\w:])/gi;

export function cleanResponse(response: CapturedResponse): CapturedResponse {
  const siteHost = new URL(response.url).hostname;

  return {
    url: `https://${EXAMPLE_HOST}/`,
    status: response.status,
    headers: cleanHeaders(response.headers, siteHost),
    body: cleanText(response.body, siteHost),
  };
}

export function cleanText(text: string, siteHost: string): string {
  return text
    .replace(siteHostPattern(siteHost), EXAMPLE_HOST)
    .replace(EMAIL, EXAMPLE_EMAIL)
    .replace(QUERY_PARAMETER, cleanQueryParameter)
    .replace(INCIDENT_ID, `$1${REMOVED}`)
    .replace(CALLER_LOCATION, `$1${REMOVED}`)
    .replace(AWS_WAF_TOKEN, `$1${REMOVED}`)
    .replace(AWS_WAF_SCRIPT, `https://${REMOVED}.$1.awswaf.com/${REMOVED}/`)
    .replace(DATADOME_TOKEN, `$1${REMOVED}`)
    .replace(DATADOME_SITE_NUMBER, "'s':0")
    .replace(AKAMAI_REFERENCE, `$1${REMOVED}`)
    .replace(AZURE_REFERENCE, `$1${REMOVED}`)
    .replace(SUCURI_TOKEN, `$1${REMOVED}`)
    .replace(SUCURI_SERVER_ID, `$1${REMOVED}`)
    .replace(VERCEL_REQUEST_ID, REMOVED)
    .replace(HEX_ID, REMOVED)
    .replace(LONG_TOKEN, REMOVED)
    .replace(IPV6_CANDIDATE, cleanIpv6)
    .replace(IPV4, EXAMPLE_IPV4);
}

function siteHostPattern(siteHost: string): RegExp {
  const escaped = siteHost
    .replace(/^www\./, '')
    .replace(/[\\^$.*+?()[\]{}|]/g, '\\$&')
    // Akamai writes the dots and hyphens of the name as character codes.
    .replaceAll('\\.', '(?:\\.|&#46;)')
    .replaceAll('-', '(?:-|&#45;)');
  return new RegExp(escaped, 'gi');
}

function cleanQueryParameter(
  parameter: string,
  separator: string,
  name: string,
): string {
  if (KEPT_QUERY_PARAMETERS.has(name)) return parameter;
  return `${separator}${name}=${REMOVED}`;
}

function cleanIpv6(candidate: string): string {
  const address = candidate.replace(/%3a/gi, ':');
  // CSS such as "::-moz-selection" contains "::", which is also a valid address.
  const isAddress = address !== '::' && isIPv6(address);
  return isAddress ? EXAMPLE_IPV6 : candidate;
}

function cleanHeaders(
  headers: CapturedResponse['headers'],
  siteHost: string,
): CapturedResponse['headers'] {
  const cleaned: CapturedResponse['headers'] = {};
  for (const [name, value] of Object.entries(headers)) {
    const key = name.toLowerCase();
    const cleanValue = HEADER_CLEANERS.get(key);
    if (!cleanValue) continue;

    cleaned[key] = Array.isArray(value)
      ? value.map((item) => cleanValue(item, siteHost))
      : cleanValue(value, siteHost);
  }
  return cleaned;
}

function cleanServedBy(value: string): string {
  return value.startsWith('cache-') ? `cache-${REMOVED}` : REMOVED;
}

function cleanCookie(cookie: string, siteHost: string): string {
  const name = cookie.split('=', 1)[0] ?? '';
  // Imperva puts the customer's site number in the cookie name.
  const nameWithoutNumbers = name.replace(/\d{3,}/g, '0');
  return `${cleanText(nameWithoutNumbers, siteHost)}=${REMOVED}`;
}

async function printCleanSample(capturePath: string): Promise<void> {
  const capture: CapturedResponse = JSON.parse(
    await readFile(capturePath, 'utf8'),
  );
  const sample = {
    description: '',
    origin: 'captured',
    date: new Date().toISOString().slice(0, 10),
    response: cleanResponse(capture),
    expected: null,
  };
  const droppedHeaders = Object.keys(capture.headers).filter(
    (name) => !HEADER_CLEANERS.has(name.toLowerCase()),
  );

  console.log(JSON.stringify(sample, null, 2));
  console.error(`Dropped headers: ${droppedHeaders.join(', ') || 'none'}`);
  console.error(
    'Read the whole result before saving it. Shorten the page, and remove names, titles and links that identify the site.',
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const capturePath = process.argv[2];
  if (capturePath) {
    await printCleanSample(capturePath);
  } else {
    console.error('Usage: node scripts/clean-sample.ts captures/<name>.json');
    process.exitCode = 1;
  }
}
