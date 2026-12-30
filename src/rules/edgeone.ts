import type { HeaderSignal, VendorRules } from './rule.js';

const DOCS = 'https://edgeone.ai/document';

// EdgeOne adds this header to every response, so it proves only who answered.
const requestId: HeaderSignal = { from: 'header', name: 'eo-log-uuid' };

export const edgeone: VendorRules = {
  vendor: 'edgeone',
  technology: {
    id: 'edgeone.technology',
    name: 'Tencent EdgeOne',
    category: 'CDN',
    signals: [requestId],
    source: `${DOCS}/54212`,
    checkedOn: '2026-12-30',
  },
  signalRules: [
    {
      id: 'edgeone.managed-rule',
      outcome: 'denied',
      certainty: 'confirmed',
      signals: [{ from: 'status', status: 566 }, requestId],
      source: `${DOCS}/58009`,
      checkedOn: '2026-12-30',
    },
    {
      id: 'edgeone.other-rule',
      // Custom rules, rate limits and bot rules all use this status.
      outcome: 'unknown',
      certainty: 'confirmed',
      signals: [{ from: 'status', status: 567 }, requestId],
      source: `${DOCS}/58009`,
      checkedOn: '2026-12-30',
    },
  ],
  codeRules: [],
};
