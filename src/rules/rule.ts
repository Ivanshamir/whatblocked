import type { BlockReason, Certainty, Outcome, Vendor } from '../types.js';

/** Everything we know about one vendor. Each vendor has its own file. */
export interface VendorRules {
  vendor: Vendor;
  technology: TechnologyRule;
  signalRules: readonly SignalRule[];
  codeRules: readonly CodeRule[];
}

interface RuleOrigin {
  id: string;
  /** A page of the vendor's documentation, or "observed". */
  source: string;
  checkedOn: string;
}

/** Shows that the vendor is in front of the site. Any one signal is enough. */
export interface TechnologyRule extends RuleOrigin {
  name: string;
  category: string;
  signals: readonly Signal[];
}

/** Shows that the vendor blocked the request. Every signal must be present. */
export interface SignalRule extends RuleOrigin {
  outcome: Outcome;
  certainty: Certainty;
  signals: readonly Signal[];
}

/** Reads the code on a vendor's error page and looks up what it means. */
export interface CodeRule extends RuleOrigin {
  certainty: Certainty;
  /** Names the code in the evidence, such as "error_code=1015". */
  codeName: string;
  layouts: readonly PageLayout[];
  meanings: Readonly<Record<string, CodeMeaning>>;
  /** What a code means when it is missing from `meanings`. */
  otherCodes: CodeMeaning | 'not-a-block';
}

export interface CodeMeaning {
  outcome: Outcome;
  reason: BlockReason | null;
}

export interface PageLayout {
  /** How the body begins, for formats where text further down proves nothing. */
  startsWith?: string;
  /** Text that only this error page contains. */
  marker: string;
  /** Captures the code in its first group. */
  code: RegExp;
}

export type Signal = HeaderSignal | BodyTextSignal | BodyPatternSignal;

export interface HeaderSignal {
  from: 'header';
  name: string;
  /** Lower case. Leave it out when the header only has to exist. */
  value?: string;
}

export interface BodyTextSignal {
  from: 'body';
  text: string;
}

export interface BodyPatternSignal {
  from: 'body';
  pattern: RegExp;
  /** Names the signal in the evidence, because the match may be private. */
  name: string;
}
