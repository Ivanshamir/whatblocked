import type { Block, Certainty, Level, Outcome } from './types.js';

export interface RuleMatch {
  ruleId: string;
  /** `null` when the page was recognised and is not a block. */
  block: Block | null;
}

const LEVELS: Record<Outcome, Level> = {
  'rate-limited': 1,
  'browser-check': 2,
  captcha: 3,
  denied: 4,
  unknown: null,
};

const CERTAINTY_RANK: Record<Certainty, number> = {
  confirmed: 3,
  likely: 2,
  possible: 1,
};

type BlockDetails = Pick<
  Block,
  'vendor' | 'outcome' | 'certainty' | 'evidence'
> &
  Partial<Pick<Block, 'code' | 'reason'>>;

export function createBlock(details: BlockDetails): Block {
  return {
    vendor: details.vendor,
    outcome: details.outcome,
    level: LEVELS[details.outcome],
    certainty: details.certainty,
    code: details.code ?? null,
    reason: details.reason ?? null,
    evidence: details.evidence,
  };
}

export function strongestBlock(matches: readonly RuleMatch[]): Block | null {
  const blocks = matches.flatMap(({ ruleId, block }) =>
    block ? [{ ruleId, block }] : [],
  );
  blocks.sort(
    (a, b) =>
      CERTAINTY_RANK[b.block.certainty] - CERTAINTY_RANK[a.block.certainty] ||
      (b.block.level ?? 0) - (a.block.level ?? 0) ||
      // Two equal rules still need a fixed winner, whatever order they ran in.
      (a.ruleId < b.ruleId ? -1 : 1),
  );
  return blocks[0]?.block ?? null;
}
