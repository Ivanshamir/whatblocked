import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inspect } from 'whatblocked';

// The script tags come from the documentation of each product.
const documentedPages = [
  {
    product: 'reCAPTCHA',
    page: '<script src="https://www.google.com/recaptcha/api.js" async defer></script>',
    found: '//www.google.com/recaptcha/',
  },
  {
    product: 'reCAPTCHA',
    page: '<script src="https://www.google.com/recaptcha/enterprise.js?render=private-key"></script>',
    found: '//www.google.com/recaptcha/',
  },
  {
    product: 'reCAPTCHA',
    page: '<script src="https://www.recaptcha.net/recaptcha/api.js"></script>',
    found: '//www.recaptcha.net/recaptcha/',
  },
  {
    product: 'hCaptcha',
    page: '<script src="https://js.hcaptcha.com/1/api.js?onload=onloadHCaptcha&render=explicit" async defer></script>',
    found: '//js.hcaptcha.com/1/',
  },
  {
    product: 'Cloudflare Turnstile',
    page: '<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>',
    found: '//challenges.cloudflare.com/turnstile/',
  },
  {
    product: 'Cloudflare Turnstile',
    page: '<script src="https://challenges.cloudflare-cn.com/turnstile/v0/api.js" async defer></script>',
    found: '//challenges.cloudflare-cn.com/turnstile/',
  },
  {
    product: 'Friendly Captcha',
    page: '<script type="module" src="https://cdn.jsdelivr.net/npm/@friendlycaptcha/sdk@1.1.5/site.min.js" async defer></script>',
    found: '/@friendlycaptcha/sdk',
  },
  {
    product: 'Friendly Captcha',
    page: '<script type="module" src="https://cdn.jsdelivr.net/npm/friendly-challenge@0.9.18/widget.module.min.js" async defer></script>',
    found: '/friendly-challenge',
  },
  {
    product: 'Arkose Labs',
    page: '<script src="//company-api.arkoselabs.com/v2/private-key/api.js" data-callback="setupEnforcement"></script>',
    found: '-api.arkoselabs.com/v2/',
  },
  {
    product: 'GeeTest',
    page: '<script src="https://static.geetest.com/v4/gt4.js"></script>',
    found: '/gt4.js',
  },
  {
    product: 'GeeTest',
    page: '<script src="https://static.geetest.com/static/js/gt.0.5.0.js"></script>',
    found: '//static.geetest.com/static/js/gt.',
  },
];

for (const { product, page, found } of documentedPages) {
  test(`lists ${product} from ${found} and does not call the page a block`, () => {
    assert.deepEqual(inspect({ status: 200, body: page }), {
      block: null,
      technologies: [
        {
          name: product,
          category: 'CAPTCHA',
          version: null,
          evidence: [{ from: 'body', found }],
        },
      ],
    });
  });
}

const pagesWithoutCaptcha = {
  'an article that shows the script tag':
    '<pre>&lt;script src="https://js.hcaptcha.com/1/api.js"&gt;</pre>',
  'a link to the product': '<a href="https://js.hcaptcha.com/1/api.js">SDK</a>',
  'a list of allowed hosts':
    '<meta http-equiv="Content-Security-Policy" content="script-src https://js.hcaptcha.com/1/">',
  'a script that waits for consent':
    '<script type="text/plain" data-src="https://js.hcaptcha.com/1/api.js"></script>',
};

for (const [description, body] of Object.entries(pagesWithoutCaptcha)) {
  test(`does not list a CAPTCHA product for ${description}`, () => {
    assert.deepEqual(inspect({ status: 200, body }).technologies, []);
  });
}
