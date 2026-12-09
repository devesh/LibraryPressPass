const test = require('node:test');
const assert = require('node:assert/strict');
const paywall = require('../src/shared/paywall-heuristics.js');

test('scores locked metadata on an article as high confidence', () => {
  const result = paywall.scoreSignals({ lockedMetadata: true, articleContext: true });
  assert.equal(result.level, 'high');
  assert.equal(result.detected, true);
});

test('scores a visible paywall message on an article as detected', () => {
  const result = paywall.scoreSignals({
    wallVisible: true,
    paywallText: true,
    articleContext: true
  });
  assert.equal(result.detected, true);
  assert.ok(result.score >= 6);
});

test('does not flag a generic subscribe dialog without paywall wording', () => {
  const result = paywall.scoreSignals({
    wallVisible: false,
    paywallText: false,
    articleContext: true
  });
  assert.equal(result.detected, false);
  assert.equal(result.level, 'low');
});

test('penalizes matches without article context', () => {
  const result = paywall.scoreSignals({ wallVisible: true, paywallText: true, articleContext: false });
  assert.equal(result.detected, false);
});

test('matches substring and regular-expression patterns', () => {
  assert.equal(paywall.matchesAny('Subscribe to continue reading', ['subscribe to continue']), true);
  assert.equal(paywall.matchesAny('3 free articles left', [/\d+ free articles? left/i]), true);
  assert.equal(paywall.matchesAny('Nothing to see', ['subscriber']), false);
});

test('merges newspaper-specific paywall clues with defaults', () => {
  const merged = paywall.mergePaywallConfig({
    selectors: ['#special-wall'],
    textPatterns: ['special subscription message']
  });
  assert.ok(merged.selectors.includes('#special-wall'));
  assert.ok(merged.selectors.includes('[data-paywall]'));
  assert.ok(merged.textPatterns.includes('special subscription message'));
  assert.ok(merged.textPatterns.includes('subscribe to continue reading'));
});
