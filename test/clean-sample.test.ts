import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cleanResponse, cleanText } from '../scripts/clean-sample.ts';

const HOST = 'www.shop.test';

function cleanHeaders(headers: Record<string, string | string[]>) {
  return cleanResponse({
    url: `https://${HOST}/`,
    status: 403,
    headers,
    body: '',
  }).headers;
}

test('replaces the address and host name of the site', () => {
  const cleaned = cleanResponse({
    url: `https://${HOST}/private/page?user=42`,
    status: 403,
    headers: {},
    body: '<a href="https://www.SHOP.test/">Home</a> cdn.shop.test',
  });

  assert.equal(cleaned.url, 'https://example.com/');
  assert.equal(
    cleaned.body,
    '<a href="https://www.example.com/">Home</a> cdn.example.com',
  );
});

test('replaces a host name that contains regular expression characters', () => {
  assert.equal(
    cleanText('https://a+b.test/', 'a+b.test'),
    'https://example.com/',
  );
});

test('keeps only known headers', () => {
  assert.deepEqual(
    cleanHeaders({
      Server: 'cloudflare',
      'CF-Mitigated': 'challenge',
      'CF-Ray': '8f1e2d3c4b5a6978-LHR',
      'X-Iinfo': '9-12345678-0 0NNN RT(1700000000000 12)',
      'X-Served-By': 'cache-lhr-egll1980049-LHR',
      'X-Customer-Id': '42',
      constructor: 'not a header we know',
    }),
    {
      server: 'cloudflare',
      'cf-mitigated': 'challenge',
      'cf-ray': '[REMOVED]',
      'x-iinfo': '[REMOVED]',
      'x-served-by': 'cache-[REMOVED]',
    },
  );
});

test('keeps cookie names without values, attributes or site numbers', () => {
  assert.deepEqual(
    cleanHeaders({
      'Set-Cookie': [
        'visid_incap_2345678=secret; Domain=.shop.test; Path=/',
        '__cf_bm=secret',
      ],
    }),
    { 'set-cookie': ['visid_incap_0=[REMOVED]', '__cf_bm=[REMOVED]'] },
  );
});

test('keeps the Imperva signals and removes the rest of the address', () => {
  const page =
    '<iframe id="main-iframe" src="/_Incapsula_Resource?SWUDNSAI=31&xinfo=9-123-0%200NNN&incident_id=443000270023432398-894438&edet=16&cinfo=04000000&cip=203.0.113.77"></iframe>Incident ID: 443-894';

  assert.equal(
    cleanText(page, HOST),
    '<iframe id="main-iframe" src="/_Incapsula_Resource?SWUDNSAI=[REMOVED]&xinfo=[REMOVED]&incident_id=[REMOVED]&edet=16&cinfo=[REMOVED]&cip=192.0.2.1"></iframe>Incident ID: [REMOVED]',
  );
});

const privateValues: Record<string, [input: string, expected: string]> = {
  'an IPv4 address': ['Your IP: 203.0.113.77.', 'Your IP: 192.0.2.1.'],
  'an IPv4 address in an encoded URL': [
    'cip%3D203.0.113.77',
    'cip%3D192.0.2.1',
  ],
  'an IPv6 address': ['<b>2a02:c7c:1::7</b>', '<b>2001:db8::1</b>'],
  'an IPv6 address in an encoded URL': [
    '&cip=2a02%3Ac7c%3A1%3A%3A7"',
    '&cip=2001:db8::1"',
  ],
  'an IPv6 address in a URL inside another URL': [
    '?u=/a%3Fcip%3D2a02%3Ac7c%3A%3A7',
    '?u=[REMOVED]',
  ],
  'an IPv6 address after an encoded character': [
    'cip%3D2a02%3Ac7c%3A%3A7',
    'cip%3D2001:db8::1',
  ],
  'an IPv4 address inside IPv6': ['::ffff:203.0.113.77', '2001:db8::1'],
  'an email address': ['jo.smith@mail.test', 'user@example.com'],
  'an email address hidden by Cloudflare': [
    'data-cfemail="7a1013543a17131613541915"',
    'data-cfemail="[REMOVED]"',
  ],
  'a ray ID': ['Ray ID: 8f1e2d3c4b5a6978-LHR', 'Ray ID: [REMOVED]'],
  'the country and data center of the caller': [
    '<p>Country: GB</p><p>Data center: lhr01</p> your IP address is in (GB) from',
    '<p>Country: [REMOVED]</p><p>Data center: [REMOVED]</p> your IP address is in ([REMOVED]) from',
  ],
  'a long token': ["cH: 'kJ8s_dK2-lP0qWe7RtYuI9oPzX'", "cH: '[REMOVED]'"],
};

for (const [description, [input, expected]] of Object.entries(privateValues)) {
  test(`replaces ${description}`, () => {
    assert.equal(cleanText(input, HOST), expected);
  });
}

test('keeps the Cloudflare signals and ordinary page code', () => {
  const page = `<style>a::before{content:"12:30:45"}</style>
<div id="cf-error-details"><h1 data-translate="block_headline">Blocked</h1></div>
<script>window._cf_chl_opt={cType:'managed'}</script>
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js"></script>
<script src="/cdn-cgi/challenge-platform/h/b/orchestrate/chl_page/v1"></script>`;

  assert.equal(cleanText(page, HOST), page);
});

test('removes the token and the site ID from an AWS WAF page', () => {
  const page = [
    'window.gokuProps = {"key":"AQID/ab+cd==", "iv":"CgAGRjPH", "context":"h5+u/E="};',
    '<script src="https://0a1b2c3d4e5f.6a7b8c9d.us-east-1.token.awswaf.com/0a1b2c3d4e5f/1a2b3c4d5e6f/challenge.js"></script>',
    '<script src="https://0a1b2c3d4e5f.6a7b8c9d.us-east-1.captcha.awswaf.com/0a1b2c3d4e5f/1a2b3c4d5e6f/captcha.js"></script>',
  ].join('\n');

  assert.equal(
    cleanText(page, 'shop.test'),
    [
      'window.gokuProps = {"key":"[REMOVED]", "iv":"[REMOVED]", "context":"[REMOVED]"};',
      '<script src="https://[REMOVED].token.awswaf.com/[REMOVED]/challenge.js"></script>',
      '<script src="https://[REMOVED].captcha.awswaf.com/[REMOVED]/captcha.js"></script>',
    ].join('\n'),
  );
});

test('removes the tokens of a DataDome page', () => {
  assert.equal(
    cleanText(
      "var dd={'rt':'c','cid':'AHrl==','hsh':'9D46','t':'fe','s':39492,'e':'191b','cookie':'Gs~x_1'}",
      'site.test',
    ),
    "var dd={'rt':'c','cid':'[REMOVED]','hsh':'[REMOVED]','t':'fe','s':0,'e':'[REMOVED]','cookie':'[REMOVED]'}",
  );
});

test('removes the reference and the site name of an Akamai page', () => {
  assert.equal(
    cleanText(
      '"http&#58;&#47;&#47;my&#45;site&#46;test&#47;" Reference&#32;&#35;18&#46;1cc35068&#46;1798562125&#46;55d673d8',
      'my-site.test',
    ),
    '"http&#58;&#47;&#47;example.com&#47;" Reference&#32;&#35;18&#46;[REMOVED]',
  );
  assert.equal(
    cleanText('Reference #18.1cc35068.1798562125.55d673d8', 'site.test'),
    'Reference #18.[REMOVED]',
  );
});

test('removes the references of an Azure page', () => {
  assert.equal(
    cleanText(
      'Ref A: 2A5E6C6E Ref B: MWH011020807023 Ref C: 2026-07-17T04:25:34Z',
      'site.test',
    ),
    'Ref A: [REMOVED] Ref B: [REMOVED] Ref C: [REMOVED]',
  );
});

test('removes the request ID of a Vercel page, with its region', () => {
  assert.equal(
    cleanText('<p>syd1::8kc7t-1793928390974-3ef8b53911f7</p>', 'site.test'),
    '<p>[REMOVED]</p>',
  );
});

test('removes the token and the server number of a Sucuri page', () => {
  assert.equal(
    cleanText(
      "sucuri_cloudproxy_js='',S='Yj1TdHJpbmcu+Zy/b==';L=S.length",
      'site.test',
    ),
    "sucuri_cloudproxy_js='',S='[REMOVED]';L=S.length",
  );
  assert.equal(
    cleanText('<td>Server ID:</td>\n<td><span>13006</span></td>', 'site.test'),
    '<td>Server ID:</td>\n<td><span>[REMOVED]</span></td>',
  );
});

test('keeps the headers that show a vendor, without their private values', () => {
  const { headers } = cleanResponse({
    url: 'https://site.test/',
    status: 403,
    headers: {
      'akamai-grn': '0.05313217.1567801841.1457a3',
      'eo-log-uuid': '4105283880544427145',
      'x-amz-cf-id': 'yhQl02c11njFMyMPI0o815Chh==',
      'x-azure-ref': '20261230T104152Z-1866bd746bd8js8b',
      'x-datadome': 'protected',
      'x-datadome-cid': 'AHrlqAAAAAMAkNMa',
      'x-kpsdk-ct': '07Eg0DYigJa6',
      'x-li-pop': 'afd-prod-lor1-x',
      'x-sucuri-block': 'GEO02',
      'x-sucuri-id': '13006',
      'x-vercel-id': 'syd1::8kc7t-1793928390974-3ef8b53911f7',
      'x-vercel-mitigated': 'deny',
    },
    body: '',
  });

  assert.deepEqual(headers, {
    'akamai-grn': '[REMOVED]',
    'eo-log-uuid': '[REMOVED]',
    'x-amz-cf-id': '[REMOVED]',
    'x-azure-ref': '[REMOVED]',
    'x-datadome': 'protected',
    'x-kpsdk-ct': '[REMOVED]',
    'x-li-pop': '[REMOVED]',
    'x-sucuri-block': 'GEO02',
    'x-sucuri-id': '[REMOVED]',
    'x-vercel-id': '[REMOVED]',
    'x-vercel-mitigated': 'deny',
  });
});
