import type { BlockReason, Certainty, Outcome, Vendor } from '../types.js';

/** Everything we know about one vendor. Each vendor has its own file. */
export interface VendorRules {
  vendor: Vendor;
  /** Left out for a single site, and when we only know the block page. */
  technology?: TechnologyRule;
  signalRules: readonly SignalRule[];
  codeRules: readonly CodeRule[];
}

interface RuleOrigin {
  id: string;
  /** A page or public code of the vendor, or "observed". */
  source: string;
  checkedOn: string;
}

/** Shows that the site uses a product. Any one signal is enough. */
export interface TechnologyRule extends RuleOrigin {
  name: string;
  category: string;
  signals: readonly Signal[];
}

/** Shows that the vendor blocked the request. Every signal must be present. */
export interface SignalRule extends RuleOrigin {
  outcome: Outcome;
  /** Leave it out when the signals do not show why. */
  reason?: BlockReason;
  certainty: Certainty;
  signals: readonly Signal[];
}

/**
 * Reads the code on a vendor's error page and looks up what it means. A code in
 * `meanings` is documented by the vendor, so the result is "confirmed". Any
 * other code is "likely".
 */
export interface CodeRule extends RuleOrigin {
  /** Names the code in the evidence, such as "error_code=1015". */
  codeName: string;
  layouts: readonly PageLayout[];
  meanings: Readonly<Record<string, CodeMeaning>>;
  otherCodes: CodeMeaning;
}

export type CodeMeaning =
  { outcome: Outcome; reason: BlockReason | null } | 'not-a-block';

export interface PageLayout {
  /** How the body begins, for formats where text further down proves nothing. */
  startsWith?: string;
  /** Text that only this error page contains. */
  marker: string;
  /** Captures the code in its first group. */
  code: RegExp;
}

export type Signal =
  | StatusSignal
  | HeaderSignal
  | CookieSignal
  | BodyTextSignal
  | BodyPatternSignal
  | ScriptSignal
  | GeneratorSignal;

/** Only for a status that the vendor reserves for its own blocks. */
export interface StatusSignal {
  from: 'status';
  status: number;
}

export interface HeaderSignal {
  from: 'header';
  name: string;
  /** Lower case. Leave it out when the header only has to exist. */
  value?: string;
  /** Lower case. For values that start the same but end with private data. */
  valuePrefix?: string;
}

export interface CookieSignal {
  from: 'cookie';
  /** Only the start of the name, because the rest can identify the site. */
  namePrefix: string;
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

export interface ScriptSignal {
  from: 'body';
  /** Part of the address of a script. Start with "//" to match a whole host. */
  script: string;
}

export interface GeneratorSignal {
  from: 'body';
  /** How the generator tag begins. A version can follow. */
  generator: string;
}
