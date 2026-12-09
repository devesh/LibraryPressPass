const test = require('node:test');
const assert = require('node:assert/strict');
const router = require('../src/shared/router.js');

function route(hostname, libraries, disabledNewspapers = []) {
  return router.resolveRoute({ hostname, libraries, disabledNewspapers });
}

test('routes a NYT paywall to a direct library access point', () => {
  const result = route('www.nytimes.com', ['sfpl']);
  assert.equal(result.status, 'matched');
  assert.equal(result.newspaper.id, 'nyt');
  assert.equal(result.best.provider, 'nyt');
  assert.equal(result.best.kind, 'direct');
  assert.equal(result.best.libraryId, 'sfpl');
});

test('respects selected library priority', () => {
  const result = route('nytimes.com', ['lapl', 'sfpl']);
  assert.equal(result.best.libraryId, 'lapl');
  assert.ok(result.alternatives.some((option) => option.libraryId === 'sfpl'));
});

test('prefers a direct route over a lower-priority library search page', () => {
  const result = route('nytimes.com', ['riverside', 'sfpl']);
  assert.equal(result.best.libraryId, 'sfpl');
  assert.equal(result.best.kind, 'direct');
});

test('uses PressReader as a portal when no direct paper link exists', () => {
  const result = route('washingtonpost.com', ['sfpl']);
  assert.equal(result.status, 'matched');
  assert.equal(result.best.provider, 'pressreader');
  assert.equal(result.best.kind, 'portal');
});

test('returns a fallback when no selected card lists the paper', () => {
  const result = route('wsj.com', ['marin-county']);
  assert.equal(result.status, 'no-access');
  assert.equal(result.best, null);
  assert.equal(result.fallback.libraryId, 'marin-county');
  assert.match(result.fallback.url, /marinlibrary/);
});

test('reports when no cards are selected', () => {
  const result = route('nytimes.com', []);
  assert.equal(result.status, 'no-libraries');
});

test('reports a deliberately disabled newspaper', () => {
  const result = route('nytimes.com', ['sfpl'], ['nyt']);
  assert.equal(result.status, 'disabled');
});

test('ignores unknown sites', () => {
  const result = route('example.com', ['sfpl']);
  assert.equal(result.status, 'unknown-site');
});

test('deduplicates identical access URLs across branches', () => {
  const result = route('nytimes.com', ['cupertino', 'los-altos']);
  assert.equal(result.status, 'matched');
  assert.equal(result.best.libraryId, 'cupertino');
  assert.equal(result.alternatives.length, 0);
});
