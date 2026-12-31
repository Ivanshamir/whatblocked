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
    {
      id: 'alibaba-cloud-waf.browser-check',
      outcome: 'browser-check',
      certainty: 'likely',
      signals: [
        {
          from: 'body',
          name: '<textarea id="renderData"',
          // Alibaba can add its script to normal pages, and public reports show
          // the same tags on its CAPTCHA page. So the page must start with
          // exactly this one value.
          pattern:
            /^\s{0,20}<textarea id="renderData" style="display:none">\{"_waf_\w{1,20}":"[^"]{1,500}"\}<\/textarea>/,
        },
        { from: 'body', text: '<meta name="aliyun_waf_aa"' },
      ],
      source: 'observed',
      checkedOn: '2026-12-31',
    },
    {
      id: 'alibaba-cloud-waf.captcha',
      outcome: 'captcha',
      certainty: 'likely',
      // This page comes from public reports. Its title is empty, while a normal
      // page that uses the same CAPTCHA has one.
      signals: [
        { from: 'body', text: '<title></title>' },
        { from: 'body', text: 'window._waf_is_mobile=' },
        { from: 'body', text: 'AliyunCaptcha.js' },
      ],
      source: 'observed',
      checkedOn: '2026-12-31',
    },
  ],
  codeRules: [],
};
