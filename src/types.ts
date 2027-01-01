export type HeadersInput =
  Record<string, string | readonly string[] | undefined> | HeadersCollection;

export interface HeadersCollection {
  forEach(callback: (value: string, name: string) => void): void;
}

export interface ResponseInput {
  url?: string | undefined;
  status?: number | undefined;
  headers?: HeadersInput | undefined;
  body?: string | undefined;
}

export type Vendor =
  | 'akamai'
  | 'alibaba-cloud-waf'
  | 'anubis'
  | 'aws-waf'
  | 'azure-waf'
  | 'cloudflare'
  | 'cloudfront'
  | 'datadome'
  | 'ddos-guard'
  | 'edgeone'
  | 'f5'
  | 'fastly'
  | 'google'
  | 'human'
  | 'imperva'
  | 'kasada'
  | 'linkedin'
  | 'litespeed'
  | 'reddit'
  | 'siteground'
  | 'sucuri'
  | 'vercel';

export type Outcome =
  'rate-limited' | 'browser-check' | 'captcha' | 'denied' | 'unknown';

export type Level = 1 | 2 | 3 | 4 | null;

export type Certainty = 'confirmed' | 'likely' | 'possible';

export type BlockReason =
  'rate' | 'ip' | 'network' | 'country' | 'browser-signature' | 'site-rule';

export interface Evidence {
  from: 'status' | 'header' | 'cookie' | 'body';
  found: string;
}

export interface Block {
  vendor: Vendor | null;
  outcome: Outcome;
  level: Level;
  certainty: Certainty;
  code: string | null;
  reason: BlockReason | null;
  evidence: Evidence[];
}

export interface Technology {
  name: string;
  category: string;
  version: string | null;
  evidence: Evidence[];
}

export interface InspectResult {
  block: Block | null;
  technologies: Technology[];
}
