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

  test(`an article that shows the page of ${name} is not a block`, () => {
    const code = sample.response.body.replaceAll('<', '&lt;');
    const article = { status: 200, body: `<pre>${code}</pre>` };

    assert.equal(inspect(article).block, null);
  });

  test(`${name} has no private data left to clean`, () => {
    assert.deepEqual(cleanResponse(sample.response), sample.response);
    assert.equal(
      cleanText(sample.description, 'example.com'),
      sample.description,
    );
  });
}
