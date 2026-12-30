import { akamai } from './akamai.js';
import { alibabaCloudWaf } from './alibaba-cloud-waf.js';
import { awsWaf } from './aws-waf.js';
import { azureWaf } from './azure-waf.js';
import { cloudflare } from './cloudflare.js';
import { datadome } from './datadome.js';
import { edgeone } from './edgeone.js';
import { f5 } from './f5.js';
import { fastly } from './fastly.js';
import { human } from './human.js';
import { imperva } from './imperva.js';
import { kasada } from './kasada.js';
import type { VendorRules } from './rule.js';
import { vercel } from './vercel.js';

export const allVendorRules: readonly VendorRules[] = [
  akamai,
  alibabaCloudWaf,
  awsWaf,
  azureWaf,
  cloudflare,
  datadome,
  edgeone,
  f5,
  fastly,
  human,
  imperva,
  kasada,
  vercel,
];
