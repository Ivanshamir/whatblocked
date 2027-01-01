import { akamai } from './akamai.js';
import { alibabaCloudWaf } from './alibaba-cloud-waf.js';
import { anubis } from './anubis.js';
import { awsWaf } from './aws-waf.js';
import { azureWaf } from './azure-waf.js';
import { captchaProducts } from './captcha-products.js';
import { cloudflare } from './cloudflare.js';
import { cloudfront } from './cloudfront.js';
import { datadome } from './datadome.js';
import { ddosGuard } from './ddos-guard.js';
import { edgeone } from './edgeone.js';
import { f5 } from './f5.js';
import { fastly } from './fastly.js';
import { google } from './google.js';
import { human } from './human.js';
import { imperva } from './imperva.js';
import { kasada } from './kasada.js';
import { linkedin } from './linkedin.js';
import { litespeed } from './litespeed.js';
import { reddit } from './reddit.js';
import type { TechnologyRule, VendorRules } from './rule.js';
import { siteSystems } from './site-systems.js';
import { siteground } from './siteground.js';
import { sucuri } from './sucuri.js';
import { vercel } from './vercel.js';

export const allVendorRules: readonly VendorRules[] = [
  akamai,
  alibabaCloudWaf,
  anubis,
  awsWaf,
  azureWaf,
  cloudflare,
  cloudfront,
  datadome,
  ddosGuard,
  edgeone,
  f5,
  fastly,
  google,
  human,
  imperva,
  kasada,
  linkedin,
  litespeed,
  reddit,
  siteground,
  sucuri,
  vercel,
];

export const allTechnologyRules: readonly TechnologyRule[] = [
  ...allVendorRules.flatMap(({ technology }) => technology ?? []),
  ...captchaProducts,
  ...siteSystems,
];
