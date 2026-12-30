import type { VendorRules } from './rule.js';

const DOCS = 'https://vercel.com/docs';

export const vercel: VendorRules = {
  vendor: 'vercel',
  technology: {
    id: 'vercel.technology',
    name: 'Vercel',
    category: 'Hosting',
    signals: [{ from: 'header', name: 'x-vercel-id' }],
    source: `${DOCS}/headers/response-headers`,
    checkedOn: '2026-12-30',
  },
  signalRules: [
    {
      id: 'vercel.challenge',
      outcome: 'browser-check',
      // The documentation names this header, but not its values.
      certainty: 'likely',
      signals: [
        { from: 'header', name: 'x-vercel-mitigated', value: 'challenge' },
      ],
      source: 'observed',
      checkedOn: '2026-12-30',
    },
    {
      id: 'vercel.challenge-page',
      outcome: 'browser-check',
      certainty: 'likely',
      signals: [
        { from: 'body', text: '<title>Vercel Security Checkpoint</title>' },
        {
          from: 'body',
          text: 'href="https://vercel.link/security-checkpoint"',
        },
      ],
      source: 'observed',
      checkedOn: '2026-12-30',
    },
    {
      id: 'vercel.denied',
      outcome: 'denied',
      // The value comes from a public report.
      certainty: 'likely',
      signals: [{ from: 'header', name: 'x-vercel-mitigated', value: 'deny' }],
      source: `${DOCS}/integrations/create-integration/oidc-resource-tokens/verify-tokens`,
      checkedOn: '2026-12-30',
    },
  ],
  codeRules: [],
};
