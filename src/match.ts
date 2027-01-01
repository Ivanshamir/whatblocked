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

  return {
    name: rule.name,
    category: rule.category,
    version: readVersion(rule.signals, response.generators),
    evidence,
  };
}

// The version has to follow the name directly. In "WordPress Example Plugin 3.3"
// it belongs to the plugin.
export const VERSION_AFTER_NAME = /^ (?:- Version )?(\d[\w.-]{0,30})/;

function readVersion(
  signals: readonly Signal[],
  generators: readonly string[],
): string | null {
  for (const signal of signals) {
    if (!('generator' in signal)) continue;

    for (const generator of generators) {
      if (!generator.startsWith(signal.generator)) continue;

      const afterName = generator.slice(signal.generator.length);
      const version = VERSION_AFTER_NAME.exec(afterName)?.[1];
      if (version) return version;
    }
  }
  return null;
}

function matchSignalRule(
  vendor: Vendor,
  rule: SignalRule,
  response: NormalizedResponse,
): RuleMatch | null {
  const evidence = findEvidence(rule.signals, response);
  if (evidence.length < rule.signals.length) return null;

  const { outcome, reason = null, certainty } = rule;
  return {
    ruleId: rule.id,
    block: createBlock({ vendor, outcome, certainty, reason, evidence }),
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
  if (signal.from === 'status') {
    return response.status === signal.status
      ? { from: 'status', found: String(signal.status) }
      : null;
  }
  if (signal.from === 'header') return matchHeader(signal, response);
  if (signal.from === 'cookie') return matchCookie(signal, response);

  if ('pattern' in signal) {
    return signal.pattern.test(response.body)
      ? { from: 'body', found: signal.name }
      : null;
  }
  if ('script' in signal) {
    return response.scriptAddresses.some((address) =>
      address.includes(signal.script),
    )
      ? { from: 'body', found: signal.script }
      : null;
  }
  if ('generator' in signal) {
    return response.generators.some((generator) =>
      generator.startsWith(signal.generator),
    )
      ? { from: 'body', found: `generator=${signal.generator}` }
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
  { name, value, valuePrefix }: HeaderSignal,
  response: NormalizedResponse,
): Evidence | null {
  const values = response.headers.get(name)?.map((item) => item.toLowerCase());
  if (!values) return null;

  if (value !== undefined) {
    return values.includes(value)
      ? { from: 'header', found: `${name}: ${value}` }
      : null;
  }
  if (valuePrefix !== undefined) {
    return values.some((item) => item.startsWith(valuePrefix))
      ? { from: 'header', found: `${name}: ${valuePrefix}` }
      : null;
  }
  // Only the name is reported, because the value may be private.
  return { from: 'header', found: name };
}
