import type { TechnologyRule } from './rule.js';

const CHECKED_ON = '2027-01-01';

/** Lists the product only. A CAPTCHA on a login form is not a block. */
export const captchaProducts: readonly TechnologyRule[] = [
  {
    id: 'recaptcha.technology',
    name: 'reCAPTCHA',
    category: 'CAPTCHA',
    signals: [
      { from: 'body', script: '//www.google.com/recaptcha/' },
      { from: 'body', script: '//www.recaptcha.net/recaptcha/' },
    ],
    source: 'https://developers.google.com/recaptcha/docs/faq',
    checkedOn: CHECKED_ON,
  },
  {
    id: 'hcaptcha.technology',
    name: 'hCaptcha',
    category: 'CAPTCHA',
    signals: [{ from: 'body', script: '//js.hcaptcha.com/1/' }],
    source: 'https://docs.hcaptcha.com/',
    checkedOn: CHECKED_ON,
  },
  {
    id: 'turnstile.technology',
    name: 'Cloudflare Turnstile',
    category: 'CAPTCHA',
    signals: [
      { from: 'body', script: '//challenges.cloudflare.com/turnstile/' },
      { from: 'body', script: '//challenges.cloudflare-cn.com/turnstile/' },
    ],
    source:
      'https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/',
    checkedOn: CHECKED_ON,
  },
  {
    id: 'friendly-captcha.technology',
    name: 'Friendly Captcha',
    category: 'CAPTCHA',
    signals: [
      { from: 'body', script: '/@friendlycaptcha/sdk' },
      { from: 'body', script: '/friendly-challenge' },
    ],
    source:
      'https://developer.friendlycaptcha.com/docs/v2/getting-started/install',
    checkedOn: CHECKED_ON,
  },
  {
    id: 'arkose-labs.technology',
    name: 'Arkose Labs',
    category: 'CAPTCHA',
    // The full address also contains the name and the key of the customer.
    signals: [{ from: 'body', script: '-api.arkoselabs.com/v2/' }],
    source: 'https://developer.arkoselabs.com/docs/standard-setup',
    checkedOn: CHECKED_ON,
  },
  {
    id: 'geetest.technology',
    name: 'GeeTest',
    category: 'CAPTCHA',
    signals: [
      // GeeTest tells sites to host this file themselves.
      { from: 'body', script: '/gt4.js' },
      { from: 'body', script: '//static.geetest.com/static/js/gt.' },
    ],
    source: 'https://docs.geetest.com/BehaviorVerification/deploy/client/web',
    checkedOn: CHECKED_ON,
  },
];
