import { createBlock, strongestBlock } from './block.js';
import { matchBlockRules, matchTechnology } from './match.js';
import { type NormalizedResponse, normalizeResponse } from './normalize.js';
import { allVendorRules } from './rules/index.js';
import type {
  Block,
  Evidence,
  InspectResult,
  ResponseInput,
  Technology,
} from './types.js';

export function inspect(response: ResponseInput): InspectResult {
  const normalized = normalizeResponse(response);
  return {
    block: findBlock(normalized),
    technologies: findTechnologies(normalized),
  };
}

function findBlock(response: NormalizedResponse): Block | null {
  const matches = allVendorRules.flatMap((rules) =>
    matchBlockRules(rules, response),
  );
  // A recognised page explains its own status, even when it is not a block.
  // Cloudflare sends some DNS errors with a 403, for example.
  return matches.length > 0
    ? strongestBlock(matches)
    : blockFromStatus(response.status);
}

function blockFromStatus(status: number | null): Block | null {
  const evidence: Evidence[] = [{ from: 'status', found: String(status) }];

  if (status === 429) {
    return createBlock({
      vendor: null,
      outcome: 'rate-limited',
      certainty: 'likely',
      reason: 'rate',
      evidence,
    });
  }
  if (status === 403) {
    return createBlock({
      vendor: null,
      outcome: 'unknown',
      certainty: 'possible',
      evidence,
    });
  }
  return null;
}

function findTechnologies(response: NormalizedResponse): Technology[] {
  return allVendorRules
    .flatMap(({ technology }) => technology ?? [])
    .map((rule) => matchTechnology(rule, response))
    .filter((technology) => technology !== null);
}
