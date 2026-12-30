import type { VendorRules } from './rule.js';

const DOCS = 'https://learn.microsoft.com/en-us/azure';

export const azureWaf: VendorRules = {
  vendor: 'azure-waf',
  technology: {
    id: 'azure-waf.technology',
    name: 'Azure Front Door',
    category: 'CDN',
    signals: [{ from: 'header', name: 'x-azure-ref' }],
    source: `${DOCS}/frontdoor/front-door-http-headers-protocol`,
    checkedOn: '2026-12-30',
  },
  signalRules: [
    {
      id: 'azure-waf.blocked-page',
      outcome: 'denied',
      certainty: 'likely',
      // The message is documented, but the code around it comes from public
      // reports.
      signals: [
        { from: 'body', text: '<h2>The request is blocked.</h2>' },
        { from: 'body', text: "<div id='errorref'>" },
      ],
      source: `${DOCS}/web-application-firewall/afds/waf-front-door-configure-custom-response-code`,
      checkedOn: '2026-12-30',
    },
  ],
  codeRules: [],
};
