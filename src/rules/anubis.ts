import type { VendorRules } from './rule.js';

const CODE = 'https://github.com/TecharoHQ/anubis/blob/main';

export const anubis: VendorRules = {
  vendor: 'anubis',
  technology: {
    id: 'anubis.technology',
    name: 'Anubis',
    category: 'Bot management',
    signals: [{ from: 'cookie', namePrefix: 'techaro.lol-anubis' }],
    source: `${CODE}/anubis.go`,
    checkedOn: '2026-12-30',
  },
  signalRules: [
    {
      id: 'anubis.challenge-page',
      outcome: 'browser-check',
      certainty: 'likely',
      // Its other pages have the same element, but with "null" inside.
      signals: [
        {
          from: 'body',
          name: 'anubis_challenge',
          pattern: /<script id="anubis_challenge"[^<>]{0,200}>\{/,
        },
      ],
      source: `${CODE}/web/index.templ`,
      checkedOn: '2026-12-30',
    },
    {
      id: 'anubis.denied-page',
      outcome: 'denied',
      certainty: 'likely',
      // The image is also on its server error pages, and the text is translated.
      // Only a refusal ends with the code of a rule, in every language.
      signals: [
        { from: 'body', text: '<img id="image" alt="Sad Anubis"' },
        {
          from: 'body',
          name: 'error code',
          pattern: /<p>[^<>]{1,200} [0-9a-f]{8,64}\.<\/p>/,
        },
      ],
      source: `${CODE}/lib/anubis.go`,
      checkedOn: '2026-12-31',
    },
  ],
  codeRules: [],
};
