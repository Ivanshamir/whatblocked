import type { VendorRules } from './rule.js';

const DOCS = 'https://www.fastly.com/documentation';

export const fastly: VendorRules = {
  vendor: 'fastly',
  technology: {
    id: 'fastly.technology',
    name: 'Fastly',
    category: 'CDN',
    signals: [{ from: 'header', name: 'x-served-by', valuePrefix: 'cache-' }],
    source: `${DOCS}/reference/http/http-headers/X-Served-By`,
    checkedOn: '2026-12-28',
  },
  signalRules: [
    {
      id: 'fastly.challenge-page',
      outcome: 'browser-check',
      certainty: 'likely',
      // Both are needed. Any site can use this title, and a normal page with an
      // embedded challenge loads its script from the same path.
      signals: [
        { from: 'body', text: '<title>Client Challenge</title>' },
        { from: 'body', text: '/_fs-ch-' },
      ],
      source: `${DOCS}/guides/security/client-challenges/embedding-dynamic-challenges-in-pages`,
      checkedOn: '2026-12-28',
    },
  ],
  codeRules: [],
};
