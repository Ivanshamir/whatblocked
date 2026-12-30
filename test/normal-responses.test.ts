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
    name: 'a page behind Alibaba Cloud WAF',
    response: { status: 200, headers: { 'set-cookie': 'acw_tc=example' } },
    technology: 'Alibaba Cloud WAF',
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
];

for (const { name, response, technology } of normalResponses) {
  test(`does not call ${name} a block`, () => {
    const result = inspect(response);

    assert.equal(result.block, null);
    assert.equal(result.technologies[0]?.name, technology);
  });
}
