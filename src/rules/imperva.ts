import type { CodeMeaning, VendorRules } from './rule.js';

const BLOCK_CODE =
  /src="\/_Incapsula_Resource\?[^"]{0,2000}[?&;]edet=(\d{1,3})\b/;

const blockedBySiteRule: CodeMeaning = {
  outcome: 'denied',
  reason: 'site-rule',
};

// The documentation describes these as connection, certificate or set-up
// problems, so the visitor was not blocked.
const problemCodes = [
  3, 4, 5, 6, 7, 8, 9, 20, 21, 22, 23, 24, 26, 27, 28, 29, 30, 31, 32, 33, 35,
  36, 37, 39, 40, 41, 42, 43, 44, 45, 48,
];

export const imperva: VendorRules = {
  vendor: 'imperva',
  technology: {
    id: 'imperva.technology',
    name: 'Imperva',
    category: 'WAF',
    signals: [
      { from: 'header', name: 'x-iinfo' },
      { from: 'cookie', namePrefix: 'visid_incap_' },
      { from: 'cookie', namePrefix: 'incap_ses_' },
      { from: 'cookie', namePrefix: 'nlbi_' },
    ],
    source: 'observed',
    checkedOn: '2026-12-28',
  },
  signalRules: [],
  codeRules: [
    {
      id: 'imperva.edet',
      codeName: 'edet',
      // The order of the iframe's attributes is not documented.
      layouts: [
        { marker: '<iframe id="main-iframe"', code: BLOCK_CODE },
        { marker: '<iframe src="/_Incapsula_Resource?', code: BLOCK_CODE },
      ],
      meanings: {
        ...Object.fromEntries(
          problemCodes.map((code) => [code, 'not-a-block' as const]),
        ),
        12: { outcome: 'captcha', reason: null },
        14: blockedBySiteRule,
        15: blockedBySiteRule,
        16: blockedBySiteRule,
        17: blockedBySiteRule,
        // The whole site is cut off during an attack, not this visitor.
        18: { outcome: 'denied', reason: null },
      },
      otherCodes: { outcome: 'unknown', reason: null },
      source:
        'https://docs-cybersec.thalesgroup.com/bundle/cloud-application-security/page/error-codes.htm',
      checkedOn: '2026-12-28',
    },
  ],
};
