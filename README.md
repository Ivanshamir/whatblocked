# whatblocked

[![NPM Version][npm-version-image]][npm-url]
[![NPM Downloads][npm-downloads-image]][npm-url]
[![Build Status][ci-image]][ci-url]

Find out which bot protection blocked your request, how hard the block is, and why.

`whatblocked` reads an HTTP response that you already have. It works offline and has no dependencies.

> This is an early version. The API can still change before 1.0.

## Why?

Your request works today. Tomorrow the same code gets a 403, a CAPTCHA, or a page with status 200 and none of the data you need.

Often nobody told you about the change. A site can change its bot protection at any time, and vendors update it too. Cloudflare, for example, [retrains its bot detection frequently instead of on a fixed schedule](https://developers.cloudflare.com/bots/concepts/bot-score/).

A status code does not explain this. `whatblocked` tells you which protection answered, what kind of block it is and what the evidence is. Then you can decide what to do, for example slow down, use the site's API or ask for access. If you save the result of each request, you can also see when the protection changed.

Block pages change as well. That is why every rule here records its source and the date we checked it. If a page is no longer recognised, [send us a sample](CONTRIBUTING.md).

## Install

```sh
npm install whatblocked
```

You need Node.js 22.12 or newer. It works with `import`, with `require()` and with TypeScript 4.9.5 or newer.

## Use

```js
import { inspect } from 'whatblocked';

const response = await fetch('https://example.com');
const { status, headers } = response;
const body = await response.text();
const { block, technologies } = inspect({ status, headers, body });
```

If Imperva refused the request, `block` looks like this:

```js
{
  vendor: 'imperva',
  outcome: 'denied',
  level: 4,
  certainty: 'confirmed',
  code: '16',
  reason: 'site-rule',
  evidence: [{ from: 'body', found: 'edet=16' }]
}
```

If nothing shows a block, `block` is `null`.

`technologies` lists the protection or CDN in front of the site, the CAPTCHA products that the page loads and the system that the site is built with, even when nothing blocked you:

```js
[
  {
    name: 'Imperva',
    category: 'WAF',
    version: null,
    evidence: [
      { from: 'header', found: 'x-iinfo' },
      { from: 'cookie', found: 'visid_incap_' },
      { from: 'cookie', found: 'incap_ses_' },
    ],
  },
];
```

`category` tells you what kind of technology it is:

| Category                                  | What it lists                                                                        |
| ----------------------------------------- | ------------------------------------------------------------------------------------ |
| `CDN`, `WAF`, `Bot management`, `Hosting` | The protection or CDN in front of the site                                           |
| `CAPTCHA`                                 | reCAPTCHA, hCaptcha, Cloudflare Turnstile, Friendly Captcha, Arkose Labs and GeeTest |
| `CMS`                                     | WordPress, Drupal and Joomla                                                         |
| `E-commerce`                              | Shopify and WooCommerce                                                              |
| `Website builder`                         | Wix and Squarespace                                                                  |

`version` is `null` unless the page names it, as many WordPress sites do.

### Input

Every field is optional, but more input gives a better answer.

| Field     | Type                             | Notes                                                                                               |
| --------- | -------------------------------- | --------------------------------------------------------------------------------------------------- |
| `status`  | number                           | The HTTP status code                                                                                |
| `headers` | `Headers`, `Map` or plain object | Names can be in upper or lower case                                                                 |
| `body`    | string                           | Pass text, not a stream or a `Buffer`. Only the first 65,536 and the last 8,192 characters are read |
| `url`     | string                           | Accepted, but not used yet                                                                          |

### Levels

| Level  | Outcome         | Meaning                                   | What you can do                                          |
| ------ | --------------- | ----------------------------------------- | -------------------------------------------------------- |
| 1      | `rate-limited`  | Too many requests                         | Slow down                                                |
| 2      | `browser-check` | A JavaScript or browser check             | Open the page in a normal browser                        |
| 3      | `captcha`       | A person has to solve something           | Open the page in a normal browser, or use the site's API |
| 4      | `denied`        | Refused, with no challenge offered        | Ask the site for access                                  |
| `null` | `unknown`       | Blocked, but there is not enough evidence | Look at the page                                         |

The level is our own scale for this one response. It is not a score from the vendor, and it does not describe the whole site.

### Certainty

| Certainty   | Meaning                                      |
| ----------- | -------------------------------------------- |
| `confirmed` | The vendor documents this signal             |
| `likely`    | The signs are strong, but they are not proof |
| `possible`  | Only the status suggests a block             |

### Reason

`reason` is `rate`, `ip`, `network`, `country`, `browser-signature` or `site-rule`. It is `null` when the response does not say why.

## Supported vendors

| Vendor             | What is recognised                                                                           | Certainty   |
| ------------------ | -------------------------------------------------------------------------------------------- | ----------- |
| Akamai             | "Access Denied" page with a reference that starts with 18                                    | `likely`    |
| Alibaba Cloud WAF  | Block page, browser check and CAPTCHA page                                                   | `likely`    |
| Anubis             | Challenge page and "Access Denied" page                                                      | `likely`    |
| AWS WAF            | Challenge and CAPTCHA, from the `x-amzn-waf-action` header                                   | `confirmed` |
| AWS WAF            | Challenge page and CAPTCHA page, from the body                                               | `likely`    |
| Azure WAF          | "The request is blocked" page                                                                | `likely`    |
| Cloudflare         | Challenge, from the `cf-mitigated` header                                                    | `confirmed` |
| Cloudflare         | Error codes 1005 to 1012, 1015, 1020 and 1106                                                | `confirmed` |
| Cloudflare         | Challenge page and "you have been blocked" page, from the body                               | `likely`    |
| CloudFront         | "Request blocked" page                                                                       | `confirmed` |
| CloudFront         | Country block page                                                                           | `likely`    |
| DataDome           | CAPTCHA page, ban page and Device Check                                                      | `likely`    |
| DDoS-Guard         | Browser check page                                                                           | `likely`    |
| F5                 | "Request Rejected" page                                                                      | `likely`    |
| Fastly             | Challenge page, from the body                                                                | `likely`    |
| Google             | "Unusual traffic" page with a CAPTCHA, and "Sorry..." page                                   | `likely`    |
| HUMAN (PerimeterX) | Challenge as JSON                                                                            | `confirmed` |
| HUMAN (PerimeterX) | Challenge page                                                                               | `likely`    |
| Imperva            | Codes 12 and 14 to 18                                                                        | `confirmed` |
| Imperva            | A code that Imperva does not document                                                        | `likely`    |
| Kasada             | Challenge page                                                                               | `likely`    |
| LinkedIn           | Status 999 with the `x-li-pop` header, and its login wall script                             | `likely`    |
| LiteSpeed          | CAPTCHA page                                                                                 | `likely`    |
| Reddit             | "Blocked by network security" page, and "whoa there, pardner!" pages: refusal and rate limit | `likely`    |
| SiteGround         | Browser check, from the body                                                                 | `confirmed` |
| SiteGround         | Browser check, from the `sg-captcha` header                                                  | `likely`    |
| Sucuri             | Block IDs `BLACK02`, `CUST01`, `GEO01`, `GEO02`, `IPB17`, `PAR010` and `PBI009`              | `confirmed` |
| Sucuri             | Any other block ID, the `x-sucuri-block` header and the browser check                        | `likely`    |
| Tencent EdgeOne    | Status 566 and 567, with the `eo-log-uuid` header                                            | `confirmed` |
| Vercel             | Challenge and refusal, from the `x-vercel-mitigated` header                                  | `likely`    |
| Vercel             | Challenge page, from the body                                                                | `likely`    |
| Any other          | Status 429                                                                                   | `likely`    |
| Any other          | Status 403                                                                                   | `possible`  |

Akamai, Alibaba Cloud WAF, Anubis, AWS WAF, Cloudflare, DataDome, F5, Fastly, Imperva, Reddit, SiteGround, Sucuri and Vercel were tested with real block responses. The rules for the other nine vendors come from vendor documentation and public reports, and so do these: the Alibaba Cloud WAF block page and CAPTCHA page, the AWS WAF CAPTCHA, the DataDome ban page and Device Check, the Reddit "whoa there, pardner!" pages, the Sucuri block page and the Vercel refusal. [Real samples are welcome](CONTRIBUTING.md).

## What it cannot tell you

- **`block: null` does not prove that the page is good.** It means there is no evidence of a block.
- **It sees one response.** The same site can answer the next request differently.
- **A protection in front of a site did not always block you.** A 403 can come from the site itself. In that case `vendor` is `null`, and the protection is only listed in `technologies`.
- **A CAPTCHA on a page is not always a block.** Many login forms have one. Then `block` is `null`, and the product is only listed in `technologies`.
- **It sees only what is in the response.** It does not list a CAPTCHA that a script adds later, or one in the middle of a very long page. A site can also hide the system it is built with, and a block page usually does not show it.
- **It knows the default pages.** A site can show its own page instead. Then only the status or a header can reveal the block.
- **It does not get you past a block.** It only explains it.

## Why not `is-antibot` or Wappalyzer?

They are good tools, but they answer different questions.

[`is-antibot`](https://github.com/microlinkhq/is-antibot) tells you who blocked you. `whatblocked` also tells you why. This is what they say about the same Cloudflare page:

```js
// is-antibot
{
  detected: true,
  provider: 'cloudflare',
  detection: 'html',
  technique: 'waf'
}

// whatblocked
{
  vendor: 'cloudflare',
  outcome: 'rate-limited',
  level: 1,
  certainty: 'confirmed',
  code: '1015',
  reason: 'rate',
  evidence: [{ from: 'body', found: 'error_code=1015' }]
}
```

The kind of block decides what you can do next. These are real pages, tested with `is-antibot` 2.14.12:

| Page                            | `whatblocked`                       | `is-antibot` | What you can do                   |
| ------------------------------- | ----------------------------------- | ------------ | --------------------------------- |
| Cloudflare: too many requests   | `rate-limited`                      | `waf`        | Slow down                         |
| Cloudflare: country not allowed | `denied`, with the reason `country` | `waf`        | Ask the site for access           |
| DataDome: CAPTCHA               | `captcha`                           | `javascript` | Open the page in a normal browser |
| Anubis: access denied           | `denied`                            | `javascript` | Ask the site for access           |

|                                          | `whatblocked`                                                     | `is-antibot` 2.14                          |
| ---------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------ |
| Kind of block                            | `rate-limited`, `browser-check`, `captcha`, `denied` or `unknown` | `waf`, `javascript`, `captcha` or `cookie` |
| Error code and reason                    | For Cloudflare, Imperva and Sucuri                                | No                                         |
| How certain it is                        | `confirmed`, `likely` or `possible`                               | No                                         |
| Status 403 or 429 from an unknown vendor | Reported as `unknown` or `rate-limited`                           | Not reported                               |
| Evidence                                 | Each signal, such as `error_code=1015`                            | The type of signal, such as `html`         |
| Dependencies                             | None                                                              | 3, plus their own                          |

Use `whatblocked` to decide what to do next, for example to slow down or to ask for access. `is-antibot` knows more vendors, CAPTCHA widgets and single sites, and it can name some vendors when a request gets no response. Use it if you need those.

Wappalyzer tells you much more about what a site is built with, but not why a request failed. The original project went private in 2023. [Its open-source continuation](https://github.com/enthec/webappanalyzer) uses the GPL-3.0 licence, while `whatblocked` uses MIT.

## Privacy

- It makes no network requests and collects no usage data.
- It does not save or log anything.
- The evidence names the signal, such as `edet=16`. It leaves out IP addresses, cookie values, tokens and incident IDs.

## Report a missed or wrong block

[Open an issue](https://github.com/Ivanshamir/whatblocked/issues/new/choose). Remove IP addresses, cookies and tokens first, because issues are public.

For a security problem, follow the [security policy](SECURITY.md) instead.

## License

[MIT](LICENSE)

[ci-image]: https://img.shields.io/github/actions/workflow/status/Ivanshamir/whatblocked/ci.yml?branch=main
[ci-url]: https://github.com/Ivanshamir/whatblocked/actions/workflows/ci.yml?query=branch%3Amain
[npm-downloads-image]: https://img.shields.io/npm/dm/whatblocked
[npm-url]: https://www.npmjs.com/package/whatblocked
[npm-version-image]: https://img.shields.io/npm/v/whatblocked
