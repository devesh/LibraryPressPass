(function (root, factory) {
  const value = factory();
  if (typeof module === 'object' && module.exports) module.exports = value;
  else root.LibraryAccessPaywall = value;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const DEFAULT_CONFIG = Object.freeze({
    selectors: [
      '[data-testid*="paywall" i]',
      '[data-testid*="regwall" i]',
      '[data-paywall]',
      '[class*="paywall" i]',
      '[id*="paywall" i]',
      '[class*="regwall" i]',
      '[id*="regwall" i]',
      '[class*="subscriber-only" i]',
      '[class*="metered" i]',
      '.tp-modal',
      '.tp-backdrop',
      '#piano-modal',
      '[id^="piano"]'
    ],
    textPatterns: [
      'subscribe to continue reading',
      'subscribe to keep reading',
      'to continue reading',
      'continue reading with a subscription',
      'already a subscriber',
      'this article is reserved for subscribers',
      'this story is for subscribers',
      'subscriber-only content',
      'you have reached your limit',
      'you\u2019ve reached your limit',
      'free articles remaining',
      'free articles left',
      'create a free account to continue',
      'create a free account to read',
      'sign in to continue reading',
      'log in to continue reading',
      'become a member to read',
      'become a subscriber to read'
    ],
    meterPatterns: [
      /\b\d+\s+free\s+(?:articles?|stories?)\s+(?:remaining|left)\b/i,
      /\byou(?:'ve| have) reached your (?:free )?(?:article|story) limit\b/i,
      /\bmonthly limit\b/i
    ],
    articleSelectors: ['article', '[role="main"] article', 'main article']
  });

  function mergePaywallConfig(siteConfig) {
    const site = siteConfig || {};
    return {
      selectors: Array.from(new Set([...(site.selectors || []), ...DEFAULT_CONFIG.selectors])),
      textPatterns: Array.from(new Set([...(site.textPatterns || []), ...DEFAULT_CONFIG.textPatterns])),
      meterPatterns: [...(site.meterPatterns || []), ...DEFAULT_CONFIG.meterPatterns],
      articleSelectors: Array.from(new Set([...(site.articleSelectors || []), ...DEFAULT_CONFIG.articleSelectors]))
    };
  }

  function matchesPattern(text, pattern) {
    if (!text) return false;
    if (pattern instanceof RegExp) {
      pattern.lastIndex = 0;
      return pattern.test(text);
    }
    return text.toLowerCase().includes(String(pattern).toLowerCase());
  }

  function matchesAny(text, patterns) {
    return (patterns || []).some((pattern) => matchesPattern(text, pattern));
  }

  /*
   * Pure scoring function. The content script gathers the booleans from the
   * page; this function makes the decision easy to unit test.
   */
  function scoreSignals(signals) {
    const input = signals || {};
    let score = 0;
    const reasons = [];

    if (input.lockedMetadata) {
      score += 4;
      reasons.push('page metadata marks the article as locked');
    }
    if (input.schemaLocked) {
      score += 3;
      reasons.push('structured data says the article is not freely accessible');
    }
    if (input.wallVisible) {
      score += 3;
      reasons.push('a visible paywall/regwall container is present');
    }
    if (input.paywallText) {
      score += 3;
      reasons.push('visible wall text asks the reader to subscribe or sign in');
    }
    if (input.meteredText) {
      score += 3;
      reasons.push('visible text mentions a metered article limit');
    }
    if (input.scrollLocked) {
      score += 1;
      reasons.push('the page has locked scrolling behind an overlay');
    }
    if (input.paywallScript) {
      score += 1;
      reasons.push('a known paywall vendor script is loaded');
    }
    if (input.articleContext) {
      score += 1;
      reasons.push('the page looks like an article');
    } else {
      score -= 3;
      reasons.push('the page does not look like an article');
    }
    if (
      input.articleContentVisible &&
      !input.wallVisible &&
      !input.paywallText &&
      !input.meteredText
    ) {
      score -= 2;
      reasons.push('a substantial article body is visible without a wall');
    }

    const hasStrongSignal = Boolean(
      input.lockedMetadata ||
        input.schemaLocked ||
        input.wallVisible ||
        input.paywallText ||
        input.meteredText
    );
    if (!hasStrongSignal) score = Math.min(score, 2);

    const level = score >= 7 ? 'high' : score >= 4 ? 'medium' : 'low';
    return {
      score,
      level,
      detected: level === 'high',
      reasons
    };
  }

  return {
    DEFAULT_CONFIG,
    mergePaywallConfig,
    matchesPattern,
    matchesAny,
    scoreSignals
  };
});
