import type { VendorRules } from './rule.js';

const DOCS =
  'https://docs.aws.amazon.com/waf/latest/developerguide/waf-captcha-and-challenge-actions.html';

export const awsWaf: VendorRules = {
  vendor: 'aws-waf',
  technology: {
    id: 'aws-waf.technology',
    name: 'AWS WAF',
    category: 'WAF',
    signals: [{ from: 'header', name: 'x-amzn-waf-action' }],
    source: DOCS,
    checkedOn: '2026-12-28',
  },
  signalRules: [
    {
      id: 'aws-waf.challenge',
      outcome: 'browser-check',
      certainty: 'confirmed',
      signals: [
        { from: 'header', name: 'x-amzn-waf-action', value: 'challenge' },
      ],
      source: DOCS,
      checkedOn: '2026-12-28',
    },
    {
      id: 'aws-waf.captcha',
      outcome: 'captcha',
      certainty: 'confirmed',
      signals: [
        { from: 'header', name: 'x-amzn-waf-action', value: 'captcha' },
      ],
      source: DOCS,
      checkedOn: '2026-12-28',
    },
  ],
  codeRules: [],
};
