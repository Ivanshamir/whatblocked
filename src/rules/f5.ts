import type { VendorRules } from './rule.js';

export const f5: VendorRules = {
  vendor: 'f5',
  technology: {
    id: 'f5.technology',
    name: 'F5 Distributed Cloud',
    category: 'WAF',
    signals: [{ from: 'header', name: 'server', value: 'volt-adc' }],
    source: 'observed',
    checkedOn: '2026-12-30',
  },
  signalRules: [
    {
      id: 'f5.blocked-page',
      outcome: 'denied',
      certainty: 'likely',
      signals: [
        { from: 'body', text: '<title>Request Rejected</title>' },
        { from: 'body', text: '<body>The requested URL was rejected.' },
      ],
      source: 'observed',
      checkedOn: '2026-12-30',
    },
  ],
  codeRules: [],
};
