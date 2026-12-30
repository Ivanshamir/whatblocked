import type { VendorRules } from './rule.js';

export const kasada: VendorRules = {
  vendor: 'kasada',
  technology: {
    id: 'kasada.technology',
    name: 'Kasada',
    category: 'Bot management',
    signals: [{ from: 'header', name: 'x-kpsdk-ct' }],
    // Seen in a public report, not yet in a response of our own.
    source: 'observed',
    checkedOn: '2026-12-30',
  },
  signalRules: [
    {
      id: 'kasada.challenge-page',
      outcome: 'browser-check',
      certainty: 'likely',
      // Seen in a public report, not yet in a response of our own.
      signals: [
        { from: 'body', text: 'window.KPSDK={}' },
        {
          from: 'body',
          name: 'ips.js',
          pattern: /<script src="\/[^"<>]{1,300}\/ips\.js\?/,
        },
      ],
      source: 'observed',
      checkedOn: '2026-12-30',
    },
  ],
  codeRules: [],
};
