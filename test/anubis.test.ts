import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inspect } from 'whatblocked';

function errorPage(message: string): string {
  return `<h1 id="title">Oh nein!</h1><img id="image" alt="Sad Anubis" src="/reject.webp"><p>${message}.</p>`;
}

const refusals = [
  { language: 'German', message: 'Zugriff verweigert: Fehlercode 0123abcd' },
  { language: 'Chinese', message: '拒绝访问：错误代码 0123abcd' },
];

for (const { language, message } of refusals) {
  test(`recognises an Anubis refusal in ${language}`, () => {
    const { block } = inspect({ status: 200, body: errorPage(message) });

    assert.equal(block?.vendor, 'anubis');
    assert.equal(block?.outcome, 'denied');
  });
}

test('does not call the Anubis page about disabled cookies a refusal', () => {
  const { block } = inspect({
    status: 500,
    body: errorPage('Bitte aktiviere Cookies für diese Domain'),
  });

  assert.equal(block, null);
});
