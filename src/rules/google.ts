import type { VendorRules } from './rule.js';

// Google documents both messages, but the code of its pages comes from public
// reports.
export const google: VendorRules = {
  vendor: 'google',
  signalRules: [
    {
      id: 'google.captcha',
      outcome: 'captcha',
      certainty: 'likely',
      // Google translates the message, so the rule reads the code of the page.
      signals: [
        {
          from: 'body',
          text: '<form id="captcha-form" action="index" method="post">',
        },
        { from: 'body', text: 'solveSimpleChallenge(' },
      ],
      source: 'https://support.google.com/websearch/answer/86640',
      checkedOn: '2026-12-31',
    },
    {
      id: 'google.denied',
      outcome: 'denied',
      certainty: 'likely',
      signals: [
        { from: 'body', text: "<h1>We're sorry...</h1>" },
        {
          from: 'body',
          text: 'your computer or network may be sending automated queries',
        },
      ],
      source: 'https://support.google.com/recaptcha/answer/6081888',
      checkedOn: '2026-12-31',
    },
  ],
  codeRules: [],
};
