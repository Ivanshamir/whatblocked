import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inspect } from 'whatblocked';

test('finds a LiteSpeed CAPTCHA page that the site has changed', () => {
  const { block } = inspect({
    status: 403,
    body: '<title>Nur einen Moment</title><h1>Sind Sie ein Mensch?</h1><form method="POST" action="/.lsrecap/recaptcha"><div id="recaptchadiv"></div></form>',
  });

  assert.equal(block?.vendor, 'litespeed');
  assert.equal(block?.outcome, 'captcha');
});
