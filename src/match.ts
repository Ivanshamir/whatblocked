import { createBlock, type RuleMatch } from './block.js';
import type { NormalizedResponse } from './normalize.js';
import type {
  CodeRule,
  CookieSignal,
  HeaderSignal,
  PageLayout,
  Signal,
  SignalRule,
  TechnologyRule,
  VendorRules,
} from './rules/rule.js';
import type { Evidence, Technology, Vendor } from './types.js';

export function matchBlockRules(
  rules: VendorRules,
  response: NormalizedResponse,
): RuleMatch[] {
  const { vendor, signalRules, codeRules } = rules;
  return [
    ...signalRules.map((rule) => matchSignalRule(vendor, rule, response)),
    ...codeRules.map((rule) => matchCodeRule(vendor, rule, response)),
  ].filter((match) => match !== null);
}

export function matchTechnology(
  rule: TechnologyRule,
  response: NormalizedResponse,
): Technology | null {
  const evidence = findEvidence(rule.signals, response);
  if (evidence.length === 0) return null;

  return { name: rule.name, category: rule.category, version: null, evidence };
}

function matchSignalRule(
  vendor: Vendor,
  rule: SignalRule,
  response: NormalizedResponse,
): RuleMatch | null {
  const evidence = findEvidence(rule.signals, response);
  if (evidence.length < rule.signals.length) return null;

  const { outcome, certainty } = rule;
  return {
    ruleId: rule.id,
    block: createBlock({ vendor, outcome, certainty, evidence }),
  };
}

function matchCodeRule(
  vendor: Vendor,
  rule: CodeRule,
  response: NormalizedResponse,
): RuleMatch | null {
  const code = readCode(rule.layouts, response.body);
  if (code === null) return null;

  const documentedMeaning = rule.meanings[code];
  const meaning = documentedMeaning ?? rule.otherCodes;
  if (meaning === 'not-a-block') return { ruleId: rule.id, block: null };

  return {
    ruleId: rule.id,
    block: createBlock({
      vendor,
      outcome: meaning.outcome,
      certainty: documentedMeaning ? 'confirmed' : 'likely',
      code,
      reason: meaning.reason,
      evidence: [{ from: 'body', found: `${rule.codeName}=${code}` }],
    }),
  };
}

function readCode(layouts: readonly PageLayout[], body: string): string | null {
  for (const { startsWith = '', marker, code } of layouts) {
    if (!body.startsWith(startsWith) || !body.includes(marker)) continue;

    const match = code.exec(body);
    if (match?.[1]) return match[1];
  }
  return null;
}

function findEvidence(
  signals: readonly Signal[],
  response: NormalizedResponse,
): Evidence[] {
  return signals
    .map((signal) => matchSignal(signal, response))
    .filter((evidence) => evidence !== null);
}

function matchSignal(
  signal: Signal,
  response: NormalizedResponse,
): Evidence | null {
  if (signal.from === 'header') return matchHeader(signal, response);
  if (signal.from === 'cookie') return matchCookie(signal, response);

  if ('pattern' in signal) {
    return signal.pattern.test(response.body)
      ? { from: 'body', found: signal.name }
      : null;
  }
  return response.body.includes(signal.text)
    ? { from: 'body', found: signal.text }
    : null;
}

function matchCookie(
  { namePrefix }: CookieSignal,
  response: NormalizedResponse,
): Evidence | null {
  for (const name of response.cookieNames) {
    if (name.startsWith(namePrefix)) {
      return { from: 'cookie', found: namePrefix };
    }
  }
  return null;
}

function matchHeader(
  { name, value }: HeaderSignal,
  response: NormalizedResponse,
): Evidence | null {
  const values = response.headers.get(name);
  if (!values) return null;
  // Only the name is reported, because the value may be private.
  if (value === undefined) return { from: 'header', found: name };

  const isMatch = values.some((item) => item.toLowerCase() === value);
  return isMatch ? { from: 'header', found: `${name}: ${value}` } : null;
}
