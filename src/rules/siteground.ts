import type { VendorRules } from './rule.js';

// The documentation names the address and the title of the check.
const DOCS = 'https://www.siteground.com/kb/seeing-captcha-website';

export const siteground: VendorRules = {
  vendor: 'siteground',
  signalRules: [
    {
      id: 'siteground.challenge',
      outcome: 'browser-check',
      certainty: 'likely',
      signals: [{ from: 'header', name: 'sg-captcha', value: 'challenge' }],
      source: 'observed',
      checkedOn: '2026-12-31',
    },
    {
      id: 'siteground.challenge-page',
      outcome: 'browser-check',
      certainty: 'confirmed',
      signals: [
        { from: 'body', text: '<title>Robot Challenge Screen</title>' },
        { from: 'body', text: '/.well-known/sgcaptcha/' },
      ],
      source: DOCS,
      checkedOn: '2026-12-31',
    },
    {
      id: 'siteground.challenge-redirect',
      outcome: 'browser-check',
      certainty: 'confirmed',
      signals: [
        {
          from: 'body',
          text: '<meta http-equiv="refresh" content="0;/.well-known/sgcaptcha/',
        },
      ],
      source: DOCS,
      checkedOn: '2026-12-31',
    },
  ],
  codeRules: [],
};
