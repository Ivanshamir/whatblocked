import type { VendorRules } from './rule.js';

const DOCS = 'https://www.alibabacloud.com/help/en/waf';

export const alibabaCloudWaf: VendorRules = {
  vendor: 'alibaba-cloud-waf',
  technology: {
    id: 'alibaba-cloud-waf.technology',
    name: 'Alibaba Cloud WAF',
    category: 'WAF',
    signals: [{ from: 'cookie', namePrefix: 'acw_tc' }],
    source: `${DOCS}/web-application-firewall-3-0/web-application-firewall-3-0-security-compliance-instructions`,
    checkedOn: '2026-12-30',
  },
  signalRules: [
    {
      id: 'alibaba-cloud-waf.blocked-page',
      outcome: 'denied',
      certainty: 'likely',
      // The documentation describes the page, but its code comes from a public
      // report.
      signals: [
        { from: 'body', text: '<div id="block_message">' },
        { from: 'body', text: 'errors.aliyun.com/images/' },
      ],
      source: `${DOCS}/how-to-troubleshoot-405-errors`,
      checkedOn: '2026-12-30',
    },
  ],
  codeRules: [],
};
