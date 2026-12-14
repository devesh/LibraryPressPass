(function () {
  'use strict';

  const catalog = globalThis.LibraryAccessCatalog;
  const heuristics = globalThis.LibraryAccessPaywall;
  if (!catalog || !heuristics) return;

  const newspaper = catalog.getNewspaperForHostname(location.hostname);
  if (!newspaper) return;

  const config = heuristics.mergePaywallConfig(newspaper.paywall);
  const dismissKey = `libraryPressPass:dismissed:${location.hostname}${location.pathname}`;
  const redirectKey = 'libraryPressPass:lastRedirectAt';
  const startedAt = Date.now();
  const state = {
    stopped: false,
    shown: false,
    observer: null,
    mutationTimer: null,
    scrollTimer: null
  };

  if (safeSessionGet(dismissKey)) return;

  function safeSessionGet(key) {
    try {
      return sessionStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function safeSessionSet(key, value) {
    try {
      sessionStorage.setItem(key, value);
    } catch {
      /* Storage can be unavailable in private or sandboxed contexts. */
    }
  }

  function isVisible(element) {
    if (!element || !element.isConnected) return false;
    const style = getComputedStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) < 0.05) {
      return false;
    }
    const rect = element.getBoundingClientRect();
    return rect.width >= 20 && rect.height >= 20;
  }

  function visibleText(element) {
    return String(element.innerText || element.textContent || '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 5000);
  }

  function uniqueVisibleMatches(selectors, limit = 60) {
    const result = [];
    const seen = new Set();
    for (const selector of selectors) {
      let elements;
      try {
        elements = document.querySelectorAll(selector);
      } catch {
        continue;
      }
      for (const element of elements) {
        if (result.length >= limit) return result;
        if (seen.has(element) || !isVisible(element)) continue;
        seen.add(element);
        result.push(element);
      }
    }
    return result;
  }

  function metaContent(selector) {
    const element = document.querySelector(selector);
    return element ? String(element.getAttribute('content') || '') : '';
  }

  function hasLockedMetadata() {
    const values = [
      metaContent('meta[property="article:content_tier"]'),
      metaContent('meta[name="article:content_tier"]'),
      metaContent('meta[property="og:article:content_tier"]'),
      metaContent('meta[name="paywall"]'),
      metaContent('meta[name="access"]')
    ].filter(Boolean);
    return values.some((value) => /locked|paid|subscriber|true/i.test(value) && !/free|false/i.test(value));
  }

  function valueHasLockedSchema(value, depth = 0) {
    if (!value || depth > 5) return false;
    if (Array.isArray(value)) return value.some((item) => valueHasLockedSchema(item, depth + 1));
    if (typeof value !== 'object') return false;
    if (value.isAccessibleForFree === false) return true;
    return valueHasLockedSchema(value['@graph'], depth + 1);
  }

  function readJsonLd() {
    const values = [];
    const scripts = Array.from(document.querySelectorAll('script[type="application/ld+json"]')).slice(0, 20);
    for (const script of scripts) {
      try {
        values.push(JSON.parse(script.textContent));
      } catch {
        /* Ignore malformed structured data. */
      }
    }
    return values;
  }

  function hasSchemaLocked(jsonLd) {
    return jsonLd.some((value) => valueHasLockedSchema(value));
  }

  function hasArticleContext(jsonLd) {
    if (/article/i.test(metaContent('meta[property="og:type"]'))) return true;
    if (document.querySelector(config.articleSelectors.join(','))) return true;
    if (jsonLd.some((value) => JSON.stringify(value).match(/NewsArticle|ReportageNewsArticle|"Article"/))) {
      return true;
    }
    const path = location.pathname;
    if (/\/(?:20\d{2}|article|news|story|opinion)\//i.test(path)) return true;
    const lastSegment = path.split('/').filter(Boolean).pop() || '';
    return /[a-z0-9]+(?:-[a-z0-9]+){3,}/i.test(lastSegment);
  }

  function visibleArticleTextLength() {
    let element = null;
    try {
      element = document.querySelector(config.articleSelectors.join(','));
    } catch {
      /* Ignore an invalid site-specific selector. */
    }
    if (!element) element = document.querySelector('main');
    if (!element) return 0;
    return String(element.innerText || '').replace(/\s+/g, ' ').trim().length;
  }

  function hasPaywallScript() {
    const scripts = document.querySelectorAll('script[src]');
    for (const script of scripts) {
      const src = String(script.src || '').toLowerCase();
      if (/(tinypass|piano\.io|poool|paywall|subscriber)/.test(src)) return true;
    }
    return false;
  }

  function collectSignals() {
    const jsonLd = readJsonLd();
    const wallElements = uniqueVisibleMatches(config.selectors);
    const modalElements = uniqueVisibleMatches(['[role="dialog"]', 'dialog[open]', '[aria-modal="true"]'], 20);
    const texts = [...wallElements, ...modalElements].map(visibleText).filter(Boolean);

    const paywallText = texts.some((text) => heuristics.matchesAny(text, config.textPatterns));
    const meteredText = texts.some((text) => heuristics.matchesAny(text, config.meterPatterns));
    const wallVisible = Boolean(wallElements.length && (paywallText || meteredText));

    const htmlOverflow = getComputedStyle(document.documentElement).overflow;
    const bodyOverflow = document.body ? getComputedStyle(document.body).overflow : '';
    const scrollLocked = /hidden|clip/i.test(`${htmlOverflow} ${bodyOverflow}`) && (wallVisible || modalElements.length > 0);

    return {
      lockedMetadata: hasLockedMetadata(),
      schemaLocked: hasSchemaLocked(jsonLd),
      wallVisible,
      paywallText,
      meteredText,
      scrollLocked,
      paywallScript: hasPaywallScript(),
      articleContext: hasArticleContext(jsonLd),
      articleContentVisible: visibleArticleTextLength() >= 1200
    };
  }

  function stopWatching() {
    state.stopped = true;
    if (state.observer) state.observer.disconnect();
    if (state.mutationTimer) clearTimeout(state.mutationTimer);
    if (state.scrollTimer) clearTimeout(state.scrollTimer);
  }

  function checkForPaywall() {
    if (state.stopped || state.shown) return;
    if (Date.now() - startedAt > 90000) {
      stopWatching();
      return;
    }

    const signals = collectSignals();
    const result = heuristics.scoreSignals(signals);
    if (!result.detected) return;

    state.stopped = true;
    if (state.observer) state.observer.disconnect();

    let sent = false;
    try {
      sent = true;
      chrome.runtime.sendMessage(
        {
          type: 'library-press-pass:resolve',
          hostname: location.hostname,
          url: location.href,
          title: document.title
        },
        (response) => {
          if (chrome.runtime.lastError || !response || !response.route) return;
          if (!response.route.best) return;
          state.shown = true;
          showOverlay(response.route, response.settings || {});
        }
      );
    } catch {
      /* The extension may have been reloaded while this page was open. */
    }
    if (!sent) state.stopped = false;
  }

  function startWatching() {
    const scheduleCheck = () => {
      if (state.stopped) return;
      if (state.mutationTimer) clearTimeout(state.mutationTimer);
      state.mutationTimer = setTimeout(checkForPaywall, 700);
    };

    state.observer = new MutationObserver(scheduleCheck);
    state.observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'style', 'hidden', 'aria-hidden']
    });

    window.addEventListener(
      'scroll',
      () => {
        if (state.stopped || state.scrollTimer) return;
        state.scrollTimer = setTimeout(() => {
          state.scrollTimer = null;
          checkForPaywall();
        }, 500);
      },
      { passive: true }
    );

    setTimeout(checkForPaywall, 1200);
    setTimeout(checkForPaywall, 6000);
  }

  function showOverlay(route, settings) {
    const best = route.best;
    const host = document.createElement('div');
    host.id = 'library-press-pass-root';
    host.style.all = 'initial';
    const shadow = host.attachShadow({ mode: 'closed' });

    shadow.innerHTML = `
      <style>
        :host { all: initial; }
        .card {
          position: fixed; right: 20px; bottom: 20px; z-index: 2147483647;
          width: min(390px, calc(100vw - 32px)); box-sizing: border-box;
          background: #fbfaf5; color: #16302e;
          border: 1px solid rgba(22, 48, 46, .18);
          border-radius: 16px; padding: 18px;
          box-shadow: 0 18px 60px rgba(6, 25, 23, .28), 0 2px 8px rgba(6, 25, 23, .12);
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          font-size: 14px; line-height: 1.45;
        }
        .top { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 10px; }
        .badge {
          display: inline-flex; align-items: center; gap: 7px;
          color: #0d4f4a; font-size: 11px; font-weight: 800;
          letter-spacing: .08em; text-transform: uppercase;
        }
        .dot { width: 8px; height: 8px; border-radius: 50%; background: #d8793d; box-shadow: 0 0 0 4px rgba(216, 121, 61, .14); }
        .close {
          border: 0; background: transparent; color: #5e726f; font-size: 22px;
          line-height: 1; width: 30px; height: 30px; border-radius: 8px; cursor: pointer;
        }
        .close:hover, .close:focus-visible { background: #e8e5da; color: #16302e; outline: none; }
        h2 { margin: 0 0 6px; font-size: 19px; line-height: 1.2; letter-spacing: -.02em; color: #0d2826; }
        p { margin: 0; }
        .desc { color: #526663; }
        .route {
          margin: 13px 0 14px; padding: 11px 12px; border-radius: 10px;
          background: #eef3ec; border: 1px solid #d6e1d5;
        }
        .route strong { display: block; color: #0d4f4a; font-size: 13px; }
        .route span { display: block; color: #59706b; font-size: 12px; margin-top: 2px; overflow-wrap: anywhere; }
        .actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
        button, a { font: inherit; }
        .primary {
          appearance: none; border: 0; border-radius: 9px; padding: 9px 13px;
          background: #0d4f4a; color: white; font-weight: 700; cursor: pointer;
        }
        .primary:hover, .primary:focus-visible { background: #0a3e3a; outline: 3px solid rgba(13, 79, 74, .22); outline-offset: 2px; }
        .secondary, .ghost {
          appearance: none; border: 1px solid #cbd8d4; border-radius: 9px; padding: 8px 11px;
          background: #fff; color: #23413e; cursor: pointer;
        }
        .ghost { border-color: transparent; background: transparent; color: #5c706d; }
        .secondary:hover, .secondary:focus-visible, .ghost:hover, .ghost:focus-visible { background: #eff3ef; outline: none; }
        .countdown { margin-top: 10px; color: #6b7c79; font-size: 12px; min-height: 17px; }
        .report-link {
          margin: 2px 0 0; padding: 0; border: 0; background: transparent;
          color: #0d5b55; font: inherit; font-size: 11.5px; font-weight: 650;
          text-decoration: underline; text-underline-offset: 2px; cursor: pointer;
        }
        .report-link:hover, .report-link:focus-visible { color: #083f3b; outline: none; }
        .report-link:disabled { opacity: .6; cursor: default; }
        details { margin-top: 10px; color: #526663; }
        summary { cursor: pointer; font-size: 12px; font-weight: 650; }
        ul { margin: 8px 0 0; padding-left: 18px; }
        li { margin: 5px 0; }
        li a { color: #0d5b55; font-weight: 600; text-decoration: underline; text-underline-offset: 2px; }
        li small { color: #6b7c79; display: block; }
      </style>
      <section class="card" role="dialog" aria-labelledby="lpp-title" aria-describedby="lpp-desc">
        <div class="top">
          <span class="badge"><span class="dot"></span>Library Press Pass</span>
          <button class="close" type="button" aria-label="Close">&times;</button>
        </div>
        <h2 id="lpp-title"></h2>
        <p class="desc" id="lpp-desc"></p>
        <div class="route">
          <strong class="route-title"></strong>
          <span class="route-url"></span>
        </div>
        <div class="actions">
          <button class="primary" type="button"></button>
          <button class="secondary" type="button">Open in new tab</button>
          <button class="ghost" type="button">Stay here</button>
        </div>
        <p class="countdown" aria-live="polite"></p>
        <button class="report-link" type="button">Report a problem</button>
        <details class="alternatives" hidden>
          <summary>Other access options</summary>
          <ul></ul>
        </details>
      </section>
    `;

    const card = shadow.querySelector('.card');
    const title = shadow.querySelector('#lpp-title');
    const desc = shadow.querySelector('#lpp-desc');
    const routeTitle = shadow.querySelector('.route-title');
    const routeUrl = shadow.querySelector('.route-url');
    const primary = shadow.querySelector('.primary');
    const secondary = shadow.querySelector('.secondary');
    const stay = shadow.querySelector('.ghost');
    const close = shadow.querySelector('.close');
    const countdown = shadow.querySelector('.countdown');
    const reportLink = shadow.querySelector('.report-link');
    const alternatives = shadow.querySelector('.alternatives');
    const alternativeList = shadow.querySelector('.alternatives ul');

    title.textContent = `${newspaper.name} paywall`;
    desc.textContent = `You have a card at ${best.libraryName}.`;
    routeTitle.textContent = best.label;
    routeUrl.textContent = new URL(best.url).hostname.replace(/^www\./, '');
    primary.textContent = best.kind === 'search' ? 'Open library e-resources' : `Open ${best.libraryShortName} access`;

    let timer = null;
    let remaining = Number(settings.redirectDelaySeconds) || 5;
    let paused = false;

    const lastRedirect = Number(safeSessionGet(redirectKey) || 0);
    const canAutoRedirect = settings.autoRedirect !== false && best.kind !== 'search' && Date.now() - lastRedirect > 60000;

    function clearTimer() {
      if (timer) clearInterval(timer);
      timer = null;
    }

    function markRedirect() {
      safeSessionSet(redirectKey, String(Date.now()));
    }

    function go(url) {
      markRedirect();
      window.location.assign(url);
    }

    function dismiss() {
      clearTimer();
      safeSessionSet(dismissKey, '1');
      host.remove();
    }

    function updateCountdown() {
      if (!canAutoRedirect) return;
      countdown.textContent = paused
        ? 'Redirect paused while you decide.'
        : `Opening the library access page in ${remaining} second${remaining === 1 ? '' : 's'}.`;
    }

    if (canAutoRedirect) {
      updateCountdown();
      timer = setInterval(() => {
        if (paused || document.hidden) return;
        remaining -= 1;
        if (remaining <= 0) {
          clearTimer();
          go(best.url);
          return;
        }
        updateCountdown();
      }, 1000);
    } else {
      countdown.hidden = true;
    }

    primary.addEventListener('click', () => go(best.url));
    secondary.addEventListener('click', () => {
      clearTimer();
      markRedirect();
      window.open(best.url, '_blank', 'noopener');
      countdown.textContent = 'Opened in a new tab.';
    });
    stay.addEventListener('click', dismiss);
    close.addEventListener('click', dismiss);
    reportLink.addEventListener('click', () => {
      paused = true;
      clearTimer();
      updateCountdown();
      reportLink.disabled = true;
      reportLink.textContent = 'Opening report\u2026';
      try {
        chrome.runtime.sendMessage(
          {
            type: 'library-press-pass:open-report',
            issueType: 'paywall-detection',
            newspaperId: newspaper.id,
            libraryId: best.libraryId,
            url: location.href,
            accessUrl: best.url
          },
          (response) => {
            if (chrome.runtime.lastError || !response || !response.opened) {
              reportLink.disabled = false;
              reportLink.textContent = 'Report a problem';
              countdown.textContent = 'Could not open the report page.';
              return;
            }
            countdown.textContent = 'Report opened in a new tab.';
          }
        );
      } catch {
        reportLink.disabled = false;
        reportLink.textContent = 'Report a problem';
      }
    });

    card.addEventListener('mouseenter', () => {
      paused = true;
      updateCountdown();
    });
    card.addEventListener('mouseleave', () => {
      paused = false;
      updateCountdown();
    });
    card.addEventListener('focusin', () => {
      paused = true;
      updateCountdown();
    });
    card.addEventListener('focusout', (event) => {
      if (card.contains(event.relatedTarget)) return;
      paused = false;
      updateCountdown();
    });

    const options = route.alternatives || [];
    if (options.length) {
      alternatives.hidden = false;
      for (const option of options.slice(0, 6)) {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = option.url;
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = `${option.label} \u2014 ${option.libraryName}`;
        link.addEventListener('click', () => {
          clearTimer();
          markRedirect();
        });
        const note = document.createElement('small');
        note.textContent = option.kind === 'search' ? 'Library e-resources' : 'Library access page';
        item.append(link, note);
        alternativeList.appendChild(item);
      }
    }

    document.documentElement.appendChild(host);
    if (!canAutoRedirect) primary.focus({ preventScroll: true });
  }

  startWatching();
})();
