import { awsWaf } from './aws-waf.js';
import { cloudflare } from './cloudflare.js';
import { fastly } from './fastly.js';
import { imperva } from './imperva.js';
import type { VendorRules } from './rule.js';

export const allVendorRules: readonly VendorRules[] = [
  awsWaf,
  cloudflare,
  fastly,
  imperva,
];
