import type { CodeMeaning, VendorRules } from './rule.js';

const DOCS = 'https://developers.cloudflare.com';

const bannedIp: CodeMeaning = { outcome: 'denied', reason: 'ip' };

export const cloudflare: VendorRules = {
  vendor: 'cloudflare',
  technology: {
    id: 'cloudflare.technology',
    name: 'Cloudflare',
    category: 'CDN',
    signals: [
      { from: 'header', name: 'cf-ray' },
      { from: 'header', name: 'server', value: 'cloudflare' },
    ],
    source: `${DOCS}/fundamentals/reference/cloudflare-ray-id/`,
    checkedOn: '2026-12-28',
  },
  signalRules: [
    {
      id: 'cloudflare.challenge-header',
      outcome: 'browser-check',
      certainty: 'confirmed',
      signals: [{ from: 'header', name: 'cf-mitigated', value: 'challenge' }],
      source: `${DOCS}/cloudflare-challenges/challenge-types/challenge-pages/detect-response/`,
      checkedOn: '2026-12-28',
    },
    {
      id: 'cloudflare.challenge-page',
      outcome: 'browser-check',
      certainty: 'likely',
      signals: [
        {
          from: 'body',
          name: 'window._cf_chl_opt',
          pattern: /<script[^>]{0,200}>[^<]{0,200}window\._cf_chl_opt\s?=/,
        },
        { from: 'body', text: '/cdn-cgi/challenge-platform/' },
      ],
      source: `${DOCS}/cloudflare-challenges/challenge-types/challenge-pages/additional-configuration/`,
      checkedOn: '2026-12-28',
    },
    {
      id: 'cloudflare.blocked-page',
      outcome: 'denied',
      certainty: 'likely',
      signals: [
        { from: 'body', text: '<div id="cf-error-details"' },
        { from: 'body', text: 'data-translate="block_headline"' },
      ],
      source: 'observed',
      checkedOn: '2026-12-28',
    },
  ],
  codeRules: [
    {
      id: 'cloudflare.error-code',
      certainty: 'confirmed',
      codeName: 'error_code',
      layouts: [
        {
          marker: '<div id="cf-error-details"',
          code: /<span data-translate="error">[^<]{0,30}<\/span>\s{0,100}<span>(1\d{3})<\/span>/,
        },
        {
          marker: '<div class="cf-error-title"',
          code: /<span class="cf-code-label">[^<]{0,30}<span>(1\d{3})<\/span>/,
        },
        {
          startsWith: '{',
          marker: '"cloudflare_error":',
          code: /"error_code":\s{0,5}(1\d{3})\b/,
        },
        {
          startsWith: '---',
          marker: 'cloudflare_error: true',
          code: /\nerror_code: (1\d{3})\b/,
        },
      ],
      meanings: {
        1005: { outcome: 'denied', reason: 'network' },
        1006: bannedIp,
        1007: bannedIp,
        1008: bannedIp,
        1009: { outcome: 'denied', reason: 'country' },
        1010: { outcome: 'denied', reason: 'browser-signature' },
        1011: { outcome: 'denied', reason: null },
        1012: { outcome: 'denied', reason: null },
        1015: { outcome: 'rate-limited', reason: 'rate' },
        1020: { outcome: 'denied', reason: 'site-rule' },
        1106: bannedIp,
      },
      // The other codes are DNS, Workers and configuration problems.
      otherCodes: 'not-a-block',
      source: `${DOCS}/support/troubleshooting/http-status-codes/cloudflare-1xxx-errors/`,
      checkedOn: '2026-12-28',
    },
  ],
};
