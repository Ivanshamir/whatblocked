import type { BodyTextSignal, VendorRules } from './rule.js';

// CloudFront uses this title for server errors too.
const errorTitle: BodyTextSignal = {
  from: 'body',
  text: '<TITLE>ERROR: The request could not be satisfied</TITLE>',
};

export const cloudfront: VendorRules = {
  vendor: 'cloudfront',
  technology: {
    id: 'cloudfront.technology',
    name: 'Amazon CloudFront',
    category: 'CDN',
    signals: [{ from: 'header', name: 'x-amz-cf-id' }],
    source: 'observed',
    checkedOn: '2026-12-30',
  },
  signalRules: [
    {
      id: 'cloudfront.denied-page',
      outcome: 'denied',
      certainty: 'confirmed',
      // AWS says that an AWS WAF rule causes this, but the page does not say
      // which kind of rule, so there is no reason to report.
      signals: [errorTitle, { from: 'body', text: 'Request blocked.' }],
      source:
        'https://repost.aws/knowledge-center/cloudfront-error-request-blocked',
      checkedOn: '2026-12-30',
    },
    {
      id: 'cloudfront.country-page',
      outcome: 'denied',
      reason: 'country',
      // AWS documents the block. The text comes from public reports.
      certainty: 'likely',
      signals: [
        errorTitle,
        { from: 'body', text: 'configured to block access from your country' },
      ],
      source:
        'https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/georestrictions.html',
      checkedOn: '2026-12-30',
    },
  ],
  codeRules: [],
};
