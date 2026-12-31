import type { VendorRules } from './rule.js';

// All signals come from public reports, not from a response of our own.
export const linkedin: VendorRules = {
  vendor: 'linkedin',
  signalRules: [
    {
      id: 'linkedin.denied',
      outcome: 'denied',
      certainty: 'likely',
      // LinkedIn sends the header with every response, so it proves only who
      // answered.
      signals: [
        { from: 'status', status: 999 },
        { from: 'header', name: 'x-li-pop' },
      ],
      source: 'observed',
      checkedOn: '2026-12-30',
    },
    {
      id: 'linkedin.denied-page',
      outcome: 'denied',
      certainty: 'likely',
      signals: [
        {
          from: 'body',
          name: 'login wall script',
          pattern:
            /<script type="text\/javascript">\s{0,10}window\.onload = function\(\) \{\s{0,10}\/\/ Parse the tracking code from cookies\./,
        },
        { from: 'body', text: '"/authwall?trk=' },
      ],
      source: 'observed',
      checkedOn: '2026-12-30',
    },
  ],
  codeRules: [],
};
