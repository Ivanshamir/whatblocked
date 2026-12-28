import { cloudflare } from './cloudflare.js';
import { imperva } from './imperva.js';
import type { VendorRules } from './rule.js';

export const allVendorRules: readonly VendorRules[] = [cloudflare, imperva];
