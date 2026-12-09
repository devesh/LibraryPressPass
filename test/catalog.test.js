const test = require('node:test');
const assert = require('node:assert/strict');
const catalog = require('../src/shared/catalog.js');

test('catalog contains every library from the user list', () => {
  const expected = [
    'Pasadena Public Library',
    'Japan Foundation Library',
    'Palos Verdes Library District',
    'San Francisco Public Library',
    'Los Angeles Public Library',
    'Long Beach Public Library',
    'Contra Costa County Library',
    'Monterey Public Library',
    'Monterey County Free Libraries',
    'Oceanside Public Library',
    'National City Public Library',
    'San Diego County Library',
    'Santa Clara County Library District',
    'Santa Monica Public Library',
    'Irvine Public Library',
    'Berkeley Public Library',
    'Oakland Public Library',
    'Mountain View Public Library',
    'Sunnyvale Public Library',
    'Palo Alto City Library',
    'Riverside Public Library',
    'San Diego Public Library',
    'Huntington Beach Public Library',
    'Marin County Free Library'
  ];
  assert.equal(catalog.LIBRARIES.length, expected.length);
  for (const name of expected) {
    assert.ok(catalog.LIBRARIES.some((library) => library.name === name), `missing ${name}`);
  }
});

test('library and newspaper ids are unique', () => {
  const libraryIds = catalog.LIBRARIES.map((library) => library.id);
  const newspaperIds = catalog.NEWSPAPERS.map((newspaper) => newspaper.id);
  assert.equal(new Set(libraryIds).size, libraryIds.length);
  assert.equal(new Set(newspaperIds).size, newspaperIds.length);
});

test('all configured links are https', () => {
  for (const library of catalog.LIBRARIES) {
    assert.match(library.eResourcesUrl, /^https:\/\//, library.name);
    for (const access of library.access) {
      assert.match(access.url, /^https:\/\//, `${library.name}: ${catalog.getAccessLabel(access)}`);
    }
  }
});

test('library access providers exist in the newspaper catalog', () => {
  const providers = new Set(catalog.NEWSPAPERS.flatMap((newspaper) => newspaper.providers));
  for (const library of catalog.LIBRARIES) {
    for (const access of library.access) {
      assert.ok(providers.has(access.provider), `${library.name} uses unknown provider ${access.provider}`);
    }
  }
});

test('hostname matching is suffix-aware but not fooled by lookalikes', () => {
  assert.equal(catalog.getNewspaperForHostname('www.nytimes.com').id, 'nyt');
  assert.equal(catalog.getNewspaperForHostname('edition.nytimes.com').id, 'nyt');
  assert.equal(catalog.getNewspaperForHostname('nytimes.com.evil.example'), null);
  assert.equal(catalog.getNewspaperForHostname('example.com'), null);
});

test('access labels fall back to provider names', () => {
  assert.equal(catalog.getAccessLabel({ provider: 'nyt' }), 'New York Times');
  assert.equal(catalog.getAccessLabel({ provider: 'pressreader' }), 'PressReader');
  assert.equal(catalog.getAccessLabel({ provider: 'nyt', label: 'Custom NYT route' }), 'Custom NYT route');
});

test('access summary aggregates newspapers and services', () => {
  const summary = catalog.summarizeAccess(['sfpl', 'palo-alto']);
  const nyt = summary.find((item) => item.key === 'nyt');
  assert.ok(nyt);
  assert.equal(nyt.count, 2);
  assert.equal(nyt.type, 'newspaper');

  const pressreader = summary.find((item) => item.key === 'pressreader');
  assert.ok(pressreader);
  assert.equal(pressreader.count, 2);
});

test('access summary includes categorized non-newspaper resources', () => {
  const summary = catalog.summarizeAccess(['sfpl', 'san-diego-public', 'santa-clara-county']);
  const resources = summary.filter((item) => item.type === 'service' && item.key.startsWith('extra:'));
  assert.ok(resources.some((item) => item.category === 'paid'));
  assert.ok(resources.some((item) => item.category === 'library'));
  for (const item of resources) {
    const label = item.key.slice('extra:'.length);
    assert.equal(item.category, catalog.getServiceDefinition(label).category);
  }
});

test('service classifications use the documented categories', () => {
  const allowed = new Set(['paid', 'library']);
  for (const service of catalog.SERVICES) {
    assert.ok(allowed.has(service.category), `unexpected category for ${service.label}: ${service.category}`);
  }
});

test('every extra resource has an explicit classification', () => {
  const classified = new Set(catalog.SERVICES.map((service) => service.label));
  const extras = new Set(catalog.LIBRARIES.flatMap((library) => library.extras || []));
  for (const label of extras) {
    assert.ok(classified.has(label), `unclassified resource: ${label}`);
  }
});
