import type { VendorRules } from './rule.js';

const DOCS = 'https://techdocs.akamai.com';

export const akamai: VendorRules = {
  vendor: 'akamai',
  technology: {
    id: 'akamai.technology',
    name: 'Akamai',
    category: 'CDN',
    signals: [{ from: 'header', name: 'akamai-grn' }],
    source: `${DOCS}/property-mgr/docs/global-request-number`,
    checkedOn: '2026-12-30',
  },
  signalRules: [
    {
      id: 'akamai.denied-page',
      outcome: 'denied',
      certainty: 'likely',
      // The first number is the kind of error. In public reports, refused
      // requests have 18, and server errors have other numbers.
      signals: [
        { from: 'body', text: '<TITLE>Access Denied</TITLE>' },
        {
          from: 'body',
          name: 'Reference #18',
          pattern: /Reference(?: |&#32;)(?:#|&#35;)18(?:\.|&#46;)/,
        },
      ],
      source: `${DOCS}/edge-diagnostics/docs/translate-error-string`,
      checkedOn: '2026-12-30',
    },
  ],
  codeRules: [],
};
