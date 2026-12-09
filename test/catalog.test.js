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
    'Cupertino Library',
    'Los Altos Library',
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
      assert.match(access.url, /^https:\/\//, `${library.name}: ${access.label}`);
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
