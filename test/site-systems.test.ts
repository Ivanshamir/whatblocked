import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inspect, type ResponseInput } from 'whatblocked';

// The page code comes from the source named in each rule.
const documentedPages = [
  {
    system: { name: 'WordPress', category: 'CMS', version: '6.9.1' },
    page: '<meta name="generator" content="WordPress 6.9.1" />',
    found: 'generator=WordPress',
  },
  {
    system: { name: 'WordPress', category: 'CMS', version: null },
    page: '<link rel="https://api.w.org/" href="https://example.com/wp-json/" />',
    found: '<link rel="https://api.w.org/"',
  },
  {
    system: { name: 'WordPress', category: 'CMS', version: null },
    page: '<script src="https://example.com/wp-includes/js/dist/vendor/wp-polyfill.min.js"></script>',
    found: '/wp-includes/js/',
  },
  {
    system: { name: 'WooCommerce', category: 'E-commerce', version: '10.4.2' },
    page: '<meta name="generator" content="WooCommerce 10.4.2">',
    found: 'generator=WooCommerce',
  },
  {
    system: { name: 'Drupal', category: 'CMS', version: '11' },
    page: '<meta name="Generator" content="Drupal 11 (https://www.drupal.org)" />',
    found: 'generator=Drupal',
  },
  {
    system: { name: 'Joomla', category: 'CMS', version: null },
    page: '<meta name="generator" content="Joomla! - Open Source Content Management">',
    found: 'generator=Joomla! - Open Source Content Management',
  },
  {
    system: { name: 'Joomla', category: 'CMS', version: '5.4.1' },
    page: '<meta name="generator" content="Joomla! - Open Source Content Management - Version 5.4.1">',
    found: 'generator=Joomla! - Open Source Content Management',
  },
  {
    system: { name: 'Shopify', category: 'E-commerce', version: null },
    page: '<script src="//example.com/cdn/shop/t/4/assets/cart.js?v=1" type="text/javascript"></script>',
    found: '/cdn/shop/t/',
  },
  {
    system: { name: 'Wix', category: 'Website builder', version: null },
    page: '<meta name="generator" content="Wix.com Website Builder"/>',
    found: 'generator=Wix.com Website Builder',
  },
  {
    system: { name: 'Wix', category: 'Website builder', version: null },
    page: '<script src="https://static.parastorage.com/services/wix-thunderbolt/dist/main.bundle.min.js"></script>',
    found: '//static.parastorage.com/services/wix-thunderbolt/',
  },
  {
    system: { name: 'Squarespace', category: 'Website builder', version: null },
    page: '<script src="https://static1.squarespace.com/static/site.js"></script>',
    found: '//static1.squarespace.com/',
  },
  {
    system: { name: 'Squarespace', category: 'Website builder', version: null },
    page: '<script src="//assets.squarespace.com/@sqs/polyfiller/1.6/legacy.js" nomodule></script>',
    found: '//assets.squarespace.com/',
  },
];

for (const { system, page, found } of documentedPages) {
  test(`lists ${system.name} with version ${system.version} from ${found}`, () => {
    assert.deepEqual(inspect({ status: 200, body: page }), {
      block: null,
      technologies: [{ ...system, evidence: [{ from: 'body', found }] }],
    });
  });
}

test('lists Drupal from its header', () => {
  const headers = { 'X-Generator': 'Drupal 11 (https://www.drupal.org)' };

  assert.deepEqual(inspect({ status: 200, headers }).technologies, [
    {
      name: 'Drupal',
      category: 'CMS',
      version: null,
      evidence: [{ from: 'header', found: 'x-generator: drupal' }],
    },
  ]);
});

test('lists a shop together with the system it runs on', () => {
  const body = `
    <meta name="generator" content="WordPress 6.9.1" />
    <meta name="generator" content="WooCommerce 10.4.2" />`;

  assert.deepEqual(
    inspect({ status: 200, body }).technologies.map(
      ({ name, version }) => `${name} ${version}`,
    ),
    ['WordPress 6.9.1', 'WooCommerce 10.4.2'],
  );
});

test('does not report the version of a plugin as the version of WordPress', () => {
  const plugin =
    '<meta name="generator" content="WordPress Example Plugin 3.3" />';
  const core = '<meta name="generator" content="WordPress 6.9.1" />';
  const versionOf = (body: string) =>
    inspect({ body }).technologies[0]?.version;

  assert.equal(versionOf(plugin), null);
  assert.equal(versionOf(plugin + core), '6.9.1');
});

test('does not report the version of another generator', () => {
  const body = `
    <meta name="generator" content="Elementor 3.34.0">
    <link rel="https://api.w.org/" href="/wp-json/" />`;
  const [wordpress] = inspect({ body }).technologies;

  assert.equal(wordpress?.name, 'WordPress');
  assert.equal(wordpress?.version, null);
});

const responsesWithoutSystem: Record<string, ResponseInput> = {
  'an article that shows the generator tag': {
    body: '<pre>&lt;meta name="generator" content="WordPress 6.9.1" /&gt;</pre>',
  },
  'an article that shows the WordPress link tag': {
    body: '<pre>&lt;link rel="https://api.w.org/" href="/wp-json/" /></pre>',
  },
  'a description that names a system': {
    body: '<meta name="description" content="WordPress 6.9.1 hosting">',
  },
  'another generator': {
    body: '<meta name="generator" content="Hugo 0.150.0">',
  },
  'an image from a Shopify shop': {
    body: '<img src="https://example.com/cdn/shop/files/hero.jpg">',
  },
  'an image from Squarespace': {
    body: '<img src="https://static1.squarespace.com/static/1/photo.jpg">',
  },
  'a page of Wix itself': {
    body: '<script src="https://static.parastorage.com/services/wix-help-client/main.js"></script>',
  },
  'a header of another generator': {
    headers: { 'x-generator': 'Example 11' },
  },
};

for (const [description, response] of Object.entries(responsesWithoutSystem)) {
  test(`does not list a system for ${description}`, () => {
    assert.deepEqual(inspect({ status: 200, ...response }).technologies, []);
  });
}
