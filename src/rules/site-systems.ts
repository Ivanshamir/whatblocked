import type { TechnologyRule } from './rule.js';

const CHECKED_ON = '2027-01-01';

/** What the site itself is built with. */
export const siteSystems: readonly TechnologyRule[] = [
  {
    id: 'wordpress.technology',
    name: 'WordPress',
    category: 'CMS',
    signals: [
      { from: 'body', generator: 'WordPress' },
      // Many sites remove the generator tag, but keep these two.
      { from: 'body', text: '<link rel="https://api.w.org/"' },
      { from: 'body', script: '/wp-includes/js/' },
    ],
    source:
      'https://developer.wordpress.org/reference/functions/get_the_generator/',
    checkedOn: CHECKED_ON,
  },
  {
    id: 'woocommerce.technology',
    name: 'WooCommerce',
    category: 'E-commerce',
    signals: [{ from: 'body', generator: 'WooCommerce' }],
    source:
      'https://github.com/woocommerce/woocommerce/blob/trunk/plugins/woocommerce/includes/wc-template-functions.php',
    checkedOn: CHECKED_ON,
  },
  {
    id: 'drupal.technology',
    name: 'Drupal',
    category: 'CMS',
    signals: [
      { from: 'body', generator: 'Drupal' },
      { from: 'header', name: 'x-generator', valuePrefix: 'drupal' },
    ],
    source:
      'https://github.com/drupal/drupal/blob/11.x/core/lib/Drupal/Core/EventSubscriber/ResponseGeneratorSubscriber.php',
    checkedOn: CHECKED_ON,
  },
  {
    id: 'joomla.technology',
    name: 'Joomla',
    category: 'CMS',
    signals: [
      {
        from: 'body',
        generator: 'Joomla! - Open Source Content Management',
      },
    ],
    source:
      'https://github.com/joomla/joomla-cms/blob/5.4-dev/libraries/src/Application/SiteApplication.php',
    checkedOn: CHECKED_ON,
  },
  {
    id: 'shopify.technology',
    name: 'Shopify',
    category: 'E-commerce',
    // Only theme files. Other sites can show an image from a shop.
    signals: [{ from: 'body', script: '/cdn/shop/t/' }],
    source: 'https://shopify.dev/docs/api/liquid/filters/script_tag',
    checkedOn: CHECKED_ON,
  },
  {
    id: 'wix.technology',
    name: 'Wix',
    category: 'Website builder',
    // Wix does not document these. Both come from public reports about Wix sites.
    signals: [
      { from: 'body', generator: 'Wix.com Website Builder' },
      {
        from: 'body',
        script: '//static.parastorage.com/services/wix-thunderbolt/',
      },
    ],
    source: 'observed',
    checkedOn: CHECKED_ON,
  },
  {
    id: 'squarespace.technology',
    name: 'Squarespace',
    category: 'Website builder',
    signals: [
      { from: 'body', script: '//static1.squarespace.com/' },
      // Not on the source page. It comes from public reports.
      { from: 'body', script: '//assets.squarespace.com/' },
    ],
    source: 'https://status.squarespace.com/incidents/pbn8bwh6w8wk',
    checkedOn: CHECKED_ON,
  },
];
