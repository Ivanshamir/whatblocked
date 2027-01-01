import type {
  HeadersCollection,
  HeadersInput,
  ResponseInput,
} from './types.js';

// Almost all block pages we have seen are 1 to 6 KB. Ten times that is a safe
// margin, and it keeps very large or hostile pages cheap to check.
export const BODY_START_LENGTH = 64 * 1024;
// Reddit puts its message at the end of a page of 240 KB.
export const BODY_END_LENGTH = 8 * 1024;

export interface NormalizedResponse {
  status: number | null;
  headers: ReadonlyMap<string, readonly string[]>;
  cookieNames: ReadonlySet<string>;
  body: string;
  scriptAddresses: readonly string[];
  generators: readonly string[];
}

export function normalizeResponse(response: ResponseInput): NormalizedResponse {
  const { status } = response;
  const body =
    typeof response.body === 'string' ? shortenBody(response.body) : '';
  const headers = collectHeaders(response.headers);
  const cookieNames = readCookieNames(headers.get('set-cookie') ?? []);
  // Cookie values can be session secrets, so rules only ever see the names.
  headers.delete('set-cookie');

  return {
    status: typeof status === 'number' ? status : null,
    headers,
    cookieNames,
    body,
    scriptAddresses: readAll(SCRIPT_ADDRESS, body),
    generators: readAll(GENERATOR, body),
  };
}

function shortenBody(body: string): string {
  if (body.length <= BODY_START_LENGTH + BODY_END_LENGTH) return body;
  return `${body.slice(0, BODY_START_LENGTH)}\n${body.slice(-BODY_END_LENGTH)}`;
}

// Scripts are read from their tags, so an article that shows a script address
// does not count. The limits keep a hostile page cheap to check.
export const SCRIPT_ADDRESS =
  /<script[^<>]{0,500}?\ssrc=["']?([^"'\s<>]{1,500})/gi;

// The tag in which a system names itself, such as "WordPress 6.9.1".
export const GENERATOR =
  /<meta\s{1,10}name=["']?generator["']?\s{1,10}content=["']([^"'<>]{1,200})/gi;

function readAll(pattern: RegExp, body: string): string[] {
  return Array.from(body.matchAll(pattern), ([, value = '']) => value);
}

function collectHeaders(
  input: HeadersInput | undefined,
): Map<string, string[]> {
  const headers = new Map<string, string[]>();
  if (!input) return headers;

  if (isHeadersCollection(input)) {
    input.forEach((value, name) => {
      addHeader(headers, name, value);
    });
  } else {
    for (const [name, value] of Object.entries(input)) {
      addHeader(headers, name, value);
    }
  }
  return headers;
}

function isHeadersCollection(input: HeadersInput): input is HeadersCollection {
  return typeof input.forEach === 'function';
}

// JavaScript callers can pass anything, so names and values are checked here.
function addHeader(
  headers: Map<string, string[]>,
  name: unknown,
  value: unknown,
): void {
  if (typeof name !== 'string') return;

  const key = name.toLowerCase();
  const values = headers.get(key) ?? [];
  for (const item of Array.isArray(value) ? value : [value]) {
    if (typeof item === 'string') values.push(item.trim());
  }
  if (values.length > 0) headers.set(key, values);
}

function readCookieNames(setCookieValues: readonly string[]): Set<string> {
  const names = new Set<string>();
  for (const value of setCookieValues) {
    // Some HTTP clients join several Set-Cookie headers with a comma. Dates
    // also contain commas, so a part without a valid cookie name is skipped.
    for (const part of value.split(',')) {
      const separator = part.indexOf('=');
      if (separator === -1) continue;

      const name = part.slice(0, separator).trim();
      if (isCookieName(name)) names.add(name);
    }
  }
  return names;
}

function isCookieName(name: string): boolean {
  return name !== '' && !name.includes(' ') && !name.includes(';');
}
