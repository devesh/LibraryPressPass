const test = require('node:test');
const assert = require('node:assert/strict');
const permissions = require('../src/shared/permissions.js');
const catalog = require('../src/shared/catalog.js');

test('permission origins include the bare domain and subdomains', () => {
  const origins = permissions.originsForNewspaper(catalog.getNewspaperById('nyt'));
  assert.deepEqual(origins.sort(), ['*://*.nytimes.com/*', '*://nytimes.com/*'].sort());
});

test('permission origins are deduplicated across the catalog', () => {
  const origins = permissions.originsForNewspapers(catalog.NEWSPAPERS);
  assert.equal(new Set(origins).size, origins.length);
  assert.equal(origins.length, catalog.NEWSPAPERS.reduce((total, paper) => total + paper.hostnames.length * 2, 0));
});

test('contains falls back to granted when no permissions API exists', (t, done) => {
  permissions.contains(['*://nytimes.com/*'], (granted) => {
    assert.equal(granted, true);
    done();
  });
});
