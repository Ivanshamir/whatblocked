import type { BodyPatternSignal, VendorRules } from './rule.js';

const DOCS =
  'https://docs.aws.amazon.com/waf/latest/developerguide/waf-captcha-and-challenge-actions.html';

// Only the pages that AWS WAF sends itself set this value. A normal page can
// load the same scripts and use the same element IDs.
const pageSettings: BodyPatternSignal = {
  from: 'body',
  name: 'window.gokuProps',
  pattern: /<script[^<]{0,400}window\.gokuProps\s?=/,
};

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
    {
      id: 'aws-waf.challenge-page',
      outcome: 'browser-check',
      certainty: 'likely',
      signals: [
        pageSettings,
        { from: 'body', text: '<div id="challenge-container">' },
      ],
      source: 'observed',
      checkedOn: '2026-12-30',
    },
    {
      id: 'aws-waf.captcha-page',
      outcome: 'captcha',
      certainty: 'likely',
      signals: [
        pageSettings,
        { from: 'body', text: '<div id="captcha-container">' },
      ],
      // Seen in a public report, not yet in a response of our own.
      source: 'observed',
      checkedOn: '2026-12-30',
    },
  ],
  codeRules: [],
};
