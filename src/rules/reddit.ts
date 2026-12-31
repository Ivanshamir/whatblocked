import type { BodyTextSignal, VendorRules } from './rule.js';

// The two pages with this heading come from public reports.
const heading: BodyTextSignal = {
  from: 'body',
  text: '<h1>whoa there, pardner!</h1>',
};

export const reddit: VendorRules = {
  vendor: 'reddit',
  signalRules: [
    {
      id: 'reddit.denied',
      outcome: 'denied',
      certainty: 'likely',
      signals: [{ from: 'body', text: '<title>Blocked</title>' }, heading],
      source: 'observed',
      checkedOn: '2026-12-30',
    },
    {
      id: 'reddit.network-security',
      outcome: 'denied',
      certainty: 'likely',
      signals: [
        {
          from: 'body',
          name: '<body class=theme-beta>',
          // Only the block page starts with this tag. A post that quotes the
          // message is part of a complete page.
          pattern: /^\s{0,20}<body class=theme-beta>/,
        },
        { from: 'body', text: "You've been blocked by network security." },
      ],
      source: 'observed',
      checkedOn: '2026-12-30',
    },
    {
      id: 'reddit.rate-limited',
      outcome: 'rate-limited',
      reason: 'rate',
      certainty: 'likely',
      signals: [
        { from: 'body', text: '<title>Too Many Requests</title>' },
        heading,
      ],
      source: 'observed',
      checkedOn: '2026-12-30',
    },
  ],
  codeRules: [],
};
