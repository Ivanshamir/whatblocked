import type { VendorRules } from './rule.js';

const DOCS = 'https://docs.humansecurity.com/applications';

export const human: VendorRules = {
  vendor: 'human',
  technology: {
    id: 'human.technology',
    name: 'HUMAN',
    category: 'Bot management',
    signals: [{ from: 'cookie', namePrefix: '_pxhd' }],
    source: `${DOCS}/use-of-cookies-web-storage`,
    checkedOn: '2026-12-30',
  },
  signalRules: [
    {
      id: 'human.challenge-page',
      outcome: 'captcha',
      certainty: 'likely',
      // Normal pages set the app ID too, so it is not enough on its own.
      signals: [
        {
          from: 'body',
          text: '<meta name="description" content="px-captcha">',
        },
        { from: 'body', text: 'window._pxAppId' },
      ],
      source:
        'https://github.com/PerimeterX/perimeterx-node-core/blob/master/lib/templates/block_template.mustache',
      checkedOn: '2026-12-30',
    },
    {
      id: 'human.challenge-json',
      outcome: 'captcha',
      certainty: 'confirmed',
      signals: [
        { from: 'body', name: '"appId"', pattern: /^\{\s{0,10}"appId"/ },
        { from: 'body', text: '"jsClientSrc":' },
        { from: 'body', text: '"blockScript":' },
      ],
      source: `${DOCS}/advanced-blocking-response`,
      checkedOn: '2026-12-30',
    },
  ],
  codeRules: [],
};
