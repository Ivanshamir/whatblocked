import { cloudflare } from './cloudflare.js';
import type { VendorRules } from './rule.js';

export const allVendorRules: readonly VendorRules[] = [cloudflare];
