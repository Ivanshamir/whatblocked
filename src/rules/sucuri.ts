import type { BodyTextSignal, CodeMeaning, VendorRules } from './rule.js';

const DENIED_TITLE = '<title>Sucuri WebSite Firewall - Access Denied</title>';

const deniedTitle: BodyTextSignal = { from: 'body', text: DENIED_TITLE };

const blockedCountry: CodeMeaning = { outcome: 'denied', reason: 'country' };
const blockedIp: CodeMeaning = { outcome: 'denied', reason: 'ip' };
const blockedBySiteRule: CodeMeaning = {
  outcome: 'denied',
  reason: 'site-rule',
};

export const sucuri: VendorRules = {
  vendor: 'sucuri',
  technology: {
    id: 'sucuri.technology',
    name: 'Sucuri',
    category: 'WAF',
    // From public reports.
    signals: [{ from: 'header', name: 'x-sucuri-id' }],
    source: 'observed',
    checkedOn: '2026-12-30',
  },
  signalRules: [
    {
      id: 'sucuri.browser-check',
      outcome: 'browser-check',
      certainty: 'likely',
      // From a public report.
      signals: [
        { from: 'body', text: '<title>You are being redirected...</title>' },
        { from: 'body', text: "sucuri_cloudproxy_js=''" },
      ],
      source: 'observed',
      checkedOn: '2026-12-30',
    },
    {
      id: 'sucuri.denied-header',
      outcome: 'denied',
      certainty: 'likely',
      // From public reports. It holds the block ID, also when the site shows its
      // own page.
      signals: [{ from: 'header', name: 'x-sucuri-block' }],
      source: 'observed',
      checkedOn: '2026-12-30',
    },
    {
      id: 'sucuri.denied-page',
      outcome: 'denied',
      certainty: 'likely',
      // From public reports.
      signals: [deniedTitle],
      source: 'observed',
      checkedOn: '2026-12-30',
    },
  ],
  codeRules: [
    {
      id: 'sucuri.block-id',
      codeName: 'Block ID',
      layouts: [
        {
          marker: DENIED_TITLE,
          code: /<td>Block ID:<\/td>\s{0,10}<td><span>(\w{3,12})<\/span>/,
        },
      ],
      // Only the codes that name a reason. Most others describe an attack that
      // the firewall believes it saw.
      meanings: {
        BLACK02: blockedIp,
        CUST01: blockedBySiteRule,
        GEO01: blockedCountry,
        GEO02: blockedCountry,
        IPB17: blockedIp,
        PAR010: blockedBySiteRule,
        PBI009: blockedIp,
      },
      otherCodes: { outcome: 'denied', reason: null },
      source: 'https://labs.sucuri.net/signatures/waf/',
      checkedOn: '2026-12-30',
    },
  ],
};
