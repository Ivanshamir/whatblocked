import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { check } from 'recheck';
import { matchBlockRules, VERSION_AFTER_NAME } from '../dist/match.js';
import {
  GENERATOR,
  normalizeResponse,
  SCRIPT_ADDRESS,
} from '../dist/normalize.js';
import { allVendorRules } from '../dist/rules/index.js';

const samplesFolder = new URL('../samples/', import.meta.url);
const samples = await Promise.all(
  (await readdir(samplesFolder)).map(async (name) => ({
    name,
    ...JSON.parse(await readFile(new URL(name, samplesFolder), 'utf8')),
  })),
);

test('every rule has a sample, and no rule matches a sample of another vendor', () => {
  const matchedRuleIds = new Set<string>();
  for (const sample of samples) {
    const response = normalizeResponse(sample.response);
    for (const rules of allVendorRules) {
      for (const match of matchBlockRules(rules, response)) {
        matchedRuleIds.add(match.ruleId);
        if (match.block) {
          assert.equal(match.block.vendor, sample.expected.block?.vendor);
        }
      }
    }
  }

  const ruleIds = allVendorRules.flatMap(({ signalRules, codeRules }) =>
    [...signalRules, ...codeRules].map((rule) => rule.id),
  );
  assert.deepEqual([...matchedRuleIds].sort(), ruleIds.sort());
});

const rulePatterns = allVendorRules.flatMap(({ signalRules, codeRules }) => [
  ...signalRules.flatMap((rule) =>
    rule.signals.flatMap((signal) =>
      'pattern' in signal ? [signal.pattern] : [],
    ),
  ),
  ...codeRules.flatMap((rule) => rule.layouts.map((layout) => layout.code)),
]);

// On a slow machine, `recheck` can need more than its default of 10 seconds. It
// then answers "unknown", which looks like an unsafe pattern.
const RECHECK_TIMEOUT_MS = 60_000;

for (const pattern of [
  SCRIPT_ADDRESS,
  GENERATOR,
  VERSION_AFTER_NAME,
  ...rulePatterns,
]) {
  test(`${pattern} cannot be slowed down by a hostile page`, async () => {
    const { status } = await check(pattern.source, pattern.flags, {
      timeout: RECHECK_TIMEOUT_MS,
    });
    assert.equal(status, 'safe');
  });
}
