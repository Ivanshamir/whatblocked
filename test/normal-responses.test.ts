import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inspect, type ResponseInput } from 'whatblocked';

interface NormalResponse {
  name: string;
  response: ResponseInput;
  technology: string | undefined;
}

const normalResponses: NormalResponse[] = [
  {
    name: 'an Akamai page for a server error',
    response: {
      status: 500,
      body: '<TITLE>Internal Server Error</TITLE>Reference&#32;&#35;3&#46;example',
    },
    technology: undefined,
  },
  {
    name: 'a page behind Akamai',
    response: { status: 200, headers: { 'akamai-grn': 'example' } },
    technology: 'Akamai',
  },
  {
    name: 'a page behind Alibaba Cloud WAF',
    response: { status: 200, headers: { 'set-cookie': 'acw_tc=example' } },
    technology: 'Alibaba Cloud WAF',
  },
  {
    name: 'a page with tags that Alibaba Cloud WAF added',
    response: {
      status: 200,
      body: '<!doctype html><html><head><meta name="aliyun_waf_aa" content="example"></head><body><h1>News</h1><textarea id="renderData" style="display:none">{"_waf_bd8ce2ce37":"example"}</textarea></body></html>',
    },
    technology: undefined,
  },
  {
    name: 'a login page with the Alibaba Cloud CAPTCHA',
    response: {
      status: 200,
      body: '<title>Log in</title><div id="captcha-element"></div><script src="https://o.alicdn.com/captcha-frontend/aliyunCaptcha/AliyunCaptcha.js"></script>',
    },
    technology: undefined,
  },
  {
    name: 'a missing page behind Azure Front Door',
    response: { status: 404, headers: { 'x-azure-ref': 'example' } },
    technology: 'Azure Front Door',
  },
  {
    name: 'a page behind DataDome',
    response: {
      status: 200,
      headers: { 'x-datadome': 'protected', 'set-cookie': 'datadome=example' },
      body: '<script src="https://js.datadome.co/tags.js" async></script>',
    },
    technology: 'DataDome',
  },
  {
    name: 'a page behind Tencent EdgeOne',
    response: { status: 200, headers: { 'eo-log-uuid': 'example' } },
    technology: 'Tencent EdgeOne',
  },
  {
    name: 'status 566 from another server',
    response: { status: 566 },
    technology: undefined,
  },
  {
    name: 'a page behind F5 Distributed Cloud',
    response: { status: 200, headers: { server: 'volt-adc' } },
    technology: 'F5 Distributed Cloud',
  },
  {
    name: 'a page of search results that quotes the messages of Google',
    response: {
      status: 200,
      body: '<title>unusual traffic - Google Search</title><h3>Our systems have detected unusual traffic from your computer network</h3><p>We are sorry, but your computer or network may be sending automated queries.</p>',
    },
    technology: undefined,
  },
  {
    name: 'a page of another site with a form called captcha-form',
    response: {
      status: 200,
      body: '<title>Contact us</title><form id="captcha-form" action="index" method="post"></form>',
    },
    technology: undefined,
  },
  {
    name: 'a page that loads the HUMAN sensor',
    response: {
      status: 200,
      headers: { 'set-cookie': '_pxhd=example' },
      body: "<title>Shop</title><script>window._pxAppId = 'example';</script>",
    },
    technology: 'HUMAN',
  },
  {
    name: 'a page that only names the Kasada headers',
    response: {
      status: 200,
      headers: { 'access-control-expose-headers': 'x-kpsdk-ct,x-kpsdk-r' },
    },
    technology: undefined,
  },
  {
    name: 'a page on Vercel',
    response: { status: 200, headers: { 'x-vercel-id': 'example' } },
    technology: 'Vercel',
  },
  {
    name: 'a Vercel action that we do not know',
    response: {
      status: 200,
      headers: { 'x-vercel-mitigated': 'something-new' },
    },
    technology: undefined,
  },
  {
    name: 'an Anubis page for a server error',
    response: {
      status: 500,
      body: '<script id="anubis_challenge" type="application/json">null\n</script><img id="image" alt="Sad Anubis"><p>Internal Server Error: administrator has misconfigured Anubis.</p>',
    },
    technology: undefined,
  },
  {
    name: 'a CloudFront page for a server error',
    response: {
      status: 502,
      headers: { 'x-amz-cf-id': 'example' },
      body: "<TITLE>ERROR: The request could not be satisfied</TITLE>CloudFront wasn't able to connect to the origin.",
    },
    technology: 'Amazon CloudFront',
  },
  {
    name: 'the website of DDoS-Guard',
    response: {
      status: 200,
      headers: { server: 'ddos-guard' },
      body: '<title>DDoS-Guard | Reliable DDoS Protection</title>',
    },
    technology: 'DDoS-Guard',
  },
  {
    name: 'an article about the SiteGround browser check',
    response: {
      status: 200,
      body: '<title>Robot Challenge Screen: what is it?</title><p>Visitors are sent to /.well-known/sgcaptcha/ first.</p>',
    },
    technology: undefined,
  },
  {
    name: 'a page with its own CAPTCHA on a LiteSpeed server',
    response: {
      status: 200,
      headers: { server: 'LiteSpeed' },
      body: '<title>Contact us</title><form method="POST" action="/contact"><div id="recaptchadiv"></div></form>',
    },
    technology: undefined,
  },
  {
    name: 'a page behind Sucuri',
    response: { status: 200, headers: { 'x-sucuri-id': 'example' } },
    technology: 'Sucuri',
  },
  {
    name: 'a page on LinkedIn',
    response: { status: 200, headers: { 'x-li-pop': 'example' } },
    technology: undefined,
  },
  {
    name: 'status 999 from another server',
    response: { status: 999 },
    technology: undefined,
  },
  {
    name: 'a Reddit post about a block',
    response: {
      status: 200,
      body: '<title>Blocked : r/help</title><h1>whoa there, pardner!</h1>',
    },
    technology: undefined,
  },
];

for (const { name, response, technology } of normalResponses) {
  test(`does not call ${name} a block`, () => {
    const result = inspect(response);

    assert.equal(result.block, null);
    assert.equal(result.technologies[0]?.name, technology);
  });
}
