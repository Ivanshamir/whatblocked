# whatblocked

[![NPM Version][npm-version-image]][npm-url]
[![NPM Downloads][npm-downloads-image]][npm-url]
[![Build Status][ci-image]][ci-url]

Find out which bot protection blocked your request, how hard the block is, and why.

`whatblocked` reads an HTTP response that you already have. It works offline and has no dependencies.

> This is an early version. The API can still change before 1.0.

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

`technologies` lists the protection or CDN in front of the site, even when it did not block you:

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

### Input

Every field is optional, but more input gives a better answer.

| Field     | Type                             | Notes                                                                            |
| --------- | -------------------------------- | -------------------------------------------------------------------------------- |
| `status`  | number                           | The HTTP status code                                                             |
| `headers` | `Headers`, `Map` or plain object | Names can be in upper or lower case                                              |
| `body`    | string                           | Pass text, not a stream or a `Buffer`. Only the first 65,536 characters are read |
| `url`     | string                           | Accepted, but not used yet                                                       |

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

| Vendor     | What is recognised                                             | Certainty   |
| ---------- | -------------------------------------------------------------- | ----------- |
| AWS WAF    | Challenge and CAPTCHA, from the `x-amzn-waf-action` header     | `confirmed` |
| Cloudflare | Challenge, from the `cf-mitigated` header                      | `confirmed` |
| Cloudflare | Error codes 1005 to 1012, 1015, 1020 and 1106                  | `confirmed` |
| Cloudflare | Challenge page and "you have been blocked" page, from the body | `likely`    |
| Fastly     | Challenge page, from the body                                  | `likely`    |
| Imperva    | Codes 12 and 14 to 18                                          | `confirmed` |
| Imperva    | A code that Imperva does not document                          | `likely`    |
| Any other  | Status 429                                                     | `likely`    |
| Any other  | Status 403                                                     | `possible`  |

The AWS WAF CAPTCHA has not been tested with a complete real response yet. Its sample uses a page from a public report, with the status and header from the AWS documentation. [Real samples are welcome](CONTRIBUTING.md).

## What it cannot tell you

- **`block: null` does not prove that the page is good.** It means there is no evidence of a block.
- **It sees one response.** The same site can answer the next request differently.
- **A protection in front of a site did not always block you.** A 403 can come from the site itself. In that case `vendor` is `null`, and the protection is only listed in `technologies`.
- **It does not get you past a block.** It only explains it.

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
