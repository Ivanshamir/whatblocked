import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { inspect } from 'whatblocked';
import { cleanResponse, cleanText } from '../scripts/clean-sample.ts';

const samplesFolder = new URL('../samples/', import.meta.url);

for (const name of await readdir(samplesFolder)) {
  const sample = JSON.parse(
    await readFile(new URL(name, samplesFolder), 'utf8'),
  );

  test(`${name} gives the expected result`, () => {
    assert.deepEqual(inspect(sample.response), sample.expected);
  });

  test(`${name} has no private data left to clean`, () => {
    assert.deepEqual(cleanResponse(sample.response), sample.response);
    assert.equal(
      cleanText(sample.description, 'example.com'),
      sample.description,
    );
  });
}
