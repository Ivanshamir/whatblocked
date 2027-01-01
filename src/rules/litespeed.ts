import type { VendorRules } from './rule.js';

export const litespeed: VendorRules = {
  vendor: 'litespeed',
  signalRules: [
    {
      id: 'litespeed.captcha',
      outcome: 'captcha',
      certainty: 'likely',
      // A site can change the page, but LiteSpeed advises keeping these two.
      signals: [
        { from: 'body', text: 'action="/.lsrecap/recaptcha' },
        { from: 'body', text: '<div id="recaptchadiv"' },
      ],
      source:
        'https://github.com/litespeedtech/openlitespeed/blob/master/dist/lsrecaptcha/_recaptcha.shtml',
      checkedOn: '2026-12-31',
    },
  ],
  codeRules: [],
};
