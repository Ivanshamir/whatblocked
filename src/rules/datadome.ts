import type { BodyPatternSignal, VendorRules } from './rule.js';

const DOCS = 'https://docs.datadome.co';

const captchaScript: BodyPatternSignal = {
  from: 'body',
  name: 'ct.captcha-delivery.com/c.js',
  pattern:
    /<script[^<>]{0,100} src="https:\/\/ct\.captcha-delivery\.com\/c\.js"/,
};

export const datadome: VendorRules = {
  vendor: 'datadome',
  technology: {
    id: 'datadome.technology',
    name: 'DataDome',
    category: 'Bot management',
    signals: [
      { from: 'header', name: 'x-datadome' },
      { from: 'cookie', namePrefix: 'datadome' },
    ],
    source: `${DOCS}/reference/validate-request`,
    checkedOn: '2026-12-30',
  },
  signalRules: [
    {
      id: 'datadome.captcha-page',
      outcome: 'captcha',
      certainty: 'likely',
      signals: [captchaScript],
      source: 'observed',
      checkedOn: '2026-12-30',
    },
    {
      id: 'datadome.banned-page',
      outcome: 'denied',
      certainty: 'likely',
      // Seen in a public report, not yet in a response of our own.
      signals: [captchaScript, { from: 'body', text: "'t':'bv'" }],
      source: 'observed',
      checkedOn: '2026-12-30',
    },
    {
      id: 'datadome.device-check-page',
      outcome: 'browser-check',
      certainty: 'likely',
      // The script comes from a public report.
      signals: [
        {
          from: 'body',
          name: 'ct.captcha-delivery.com/i.js',
          pattern:
            /<script[^<>]{0,100} src="https:\/\/ct\.captcha-delivery\.com\/i\.js"/,
        },
      ],
      source: `${DOCS}/docs/device-check`,
      checkedOn: '2026-12-30',
    },
    {
      id: 'datadome.device-check-json',
      outcome: 'browser-check',
      certainty: 'likely',
      // The address comes from a public report.
      signals: [
        {
          from: 'body',
          name: 'geo.captcha-delivery.com/interstitial/',
          pattern:
            /^\{"url":"https:\/\/geo\.captcha-delivery\.com\/interstitial\//,
        },
      ],
      source: `${DOCS}/docs/device-check`,
      checkedOn: '2026-12-30',
    },
  ],
  codeRules: [],
};
