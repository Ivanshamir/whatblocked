import type { VendorRules } from './rule.js';

// All signals come from public reports, not from a response of our own.
export const ddosGuard: VendorRules = {
  vendor: 'ddos-guard',
  technology: {
    id: 'ddos-guard.technology',
    name: 'DDoS-Guard',
    category: 'CDN',
    signals: [
      { from: 'header', name: 'server', value: 'ddos-guard' },
      { from: 'cookie', namePrefix: '__ddg' },
    ],
    source: 'observed',
    checkedOn: '2026-12-30',
  },
  signalRules: [
    {
      id: 'ddos-guard.challenge-page',
      outcome: 'browser-check',
      certainty: 'likely',
      signals: [
        { from: 'body', text: '<title>DDoS-Guard</title>' },
        { from: 'body', text: '/.well-known/ddos-guard/js-challenge/' },
      ],
      source: 'observed',
      checkedOn: '2026-12-30',
    },
  ],
  codeRules: [],
};
