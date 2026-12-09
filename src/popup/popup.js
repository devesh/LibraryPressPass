(function () {
  'use strict';

  const catalog = globalThis.LibraryAccessCatalog;
  const router = globalThis.LibraryAccessRouter;
  const settingsApi = globalThis.LibraryAccessSettings;
  const permissionsApi = globalThis.LibraryAccessPermissions;

  const state = { settings: null, tab: null };
  let permissionToken = 0;
  const paperName = document.getElementById('paper-name');
  const siteHost = document.getElementById('site-host');
  const subtitle = document.getElementById('subtitle');
  const permissionArea = document.getElementById('permission-area');
  const routeArea = document.getElementById('route-area');
  const cardCount = document.getElementById('card-count');
  const cardsHint = document.getElementById('cards-hint');

  document.getElementById('manage-cards').addEventListener('click', openOptions);
  document.getElementById('open-options').addEventListener('click', openOptions);
  document.getElementById('report-issue').addEventListener('click', openReport);

  settingsApi.getSettings((settings) => {
    state.settings = settings;
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      state.tab = tabs && tabs[0] ? tabs[0] : null;
      render();
    });
  });

  function openOptions() {
    if (chrome.runtime.openOptionsPage) chrome.runtime.openOptionsPage();
    else chrome.tabs.create({ url: chrome.runtime.getURL('options/options.html') });
  }

  function openReport() {
    const params = new URLSearchParams();
    const url = state.tab && state.tab.url ? state.tab.url : '';
    if (url) {
      params.set('url', url);
      try {
        const newspaper = catalog.getNewspaperForHostname(new URL(url).hostname);
        if (newspaper) {
          params.set('issue', 'paywall-detection');
          params.set('newspaper', newspaper.id);
        }
      } catch {
        /* Ignore malformed tab URLs. */
      }
    }
    if (state.settings.libraries.length === 1) params.set('library', state.settings.libraries[0]);

    const base = chrome.runtime.getURL('report/report.html');
    const reportUrl = params.toString() ? `${base}?${params.toString()}` : base;
    chrome.tabs.create({ url: reportUrl });
    window.close();
  }

  function openUrl(url) {
    chrome.tabs.create({ url });
    window.close();
  }

  function button(label, className, onClick) {
    const element = document.createElement('button');
    element.type = 'button';
    element.className = className;
    element.textContent = label;
    element.addEventListener('click', onClick);
    return element;
  }

  function paragraph(text, className) {
    const element = document.createElement('p');
    element.className = className;
    element.textContent = text;
    return element;
  }

  function appendRoute(best) {
    const actions = document.createElement('div');
    actions.className = 'actions';
    actions.appendChild(button('Open access page', 'primary', () => openUrl(best.url)));
    actions.appendChild(button('Open in new tab', 'secondary', () => openUrl(best.url)));
    return actions;
  }

  function renderAlternatives(route) {
    if (!route.alternatives || !route.alternatives.length) return null;
    const list = document.createElement('ul');
    list.className = 'alternative-list';
    for (const option of route.alternatives.slice(0, 4)) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = option.url;
      link.textContent = `${option.label} \u2014 ${option.libraryName}`;
      link.addEventListener('click', (event) => {
        event.preventDefault();
        openUrl(option.url);
      });
      const note = document.createElement('small');
      note.textContent = option.kind === 'search' ? 'Library e-resources' : 'Library access page';
      item.append(link, note);
      list.appendChild(item);
    }
    return list;
  }

  function renderCurrentSite() {
    const url = state.tab && state.tab.url ? state.tab.url : '';
    const hostname = url ? new URL(url).hostname : '';
    const newspaper = hostname ? catalog.getNewspaperForHostname(hostname) : null;

    paperName.textContent = newspaper ? newspaper.name : 'Current site';
    siteHost.textContent = hostname || 'No active page';
    subtitle.textContent = newspaper ? 'Newspaper access is available here.' : 'Open a newspaper article to use the pass.';
    renderPermissionArea(newspaper);

    if (!newspaper) {
      const title = document.createElement('p');
      title.className = 'empty-title';
      title.textContent = 'Not a catalogued newspaper';
      const copy = document.createElement('p');
      copy.className = 'empty-copy';
      copy.textContent = 'Library Press Pass only checks the newspaper sites in its catalog.';
      routeArea.replaceChildren(title, copy);
      return;
    }

    const route = router.resolveRoute({
      hostname,
      libraries: state.settings.libraries,
      disabledNewspapers: state.settings.disabledNewspapers
    });

    if (route.status === 'disabled') {
      routeArea.replaceChildren(
        paragraph('Paused on this newspaper', 'route-lead'),
        paragraph('Redirects are turned off for this site.', 'route-detail'),
        button('Turn back on', 'secondary', () => toggleDisabled(newspaper.id))
      );
      return;
    }

    if (route.status === 'no-libraries') {
      routeArea.replaceChildren(
        paragraph('Choose a library card first', 'route-lead'),
        paragraph('Select the cards you have, and the extension will show what they unlock.', 'route-detail'),
        button('Choose library cards', 'primary', openOptions)
      );
      return;
    }

    if (route.best) {
      const note = route.best.kind === 'search'
        ? 'This opens the library e-resources page. Search for the newspaper there.'
        : 'Your library login happens on the library or database page.';
      const fragment = document.createDocumentFragment();
      fragment.append(
        paragraph(`${route.best.libraryShortName} has access`, 'route-lead'),
        paragraph(`${route.best.label} \u00b7 ${newspaper.name}`, 'route-detail'),
        paragraph(note, 'route-note'),
        appendRoute(route.best)
      );
      const alternatives = renderAlternatives(route);
      if (alternatives) fragment.append(alternatives);
      fragment.append(
        paragraph('', 'muted'),
        button('Pause on this newspaper', 'text-button', () => toggleDisabled(newspaper.id))
      );
      routeArea.replaceChildren(fragment);
      return;
    }

    const fragment = document.createDocumentFragment();
    fragment.append(
      paragraph('No direct access found', 'route-lead'),
      paragraph(`None of your selected cards lists ${newspaper.name}.`, 'route-detail')
    );
    if (route.fallback) {
      fragment.append(
        button(route.fallback.label, 'secondary', () => openUrl(route.fallback.url))
      );
    }
    routeArea.replaceChildren(fragment);
  }

  function toggleDisabled(newspaperId) {
    const disabled = new Set(state.settings.disabledNewspapers);
    if (disabled.has(newspaperId)) disabled.delete(newspaperId);
    else disabled.add(newspaperId);
    settingsApi.updateSettings({ disabledNewspapers: Array.from(disabled) }, (saved) => {
      state.settings = saved;
      render();
    });
  }

  function renderPermissionArea(newspaper) {
    const token = ++permissionToken;
    permissionArea.replaceChildren();
    if (!newspaper) return;

    const origins = permissionsApi.originsForNewspaper(newspaper);
    permissionsApi.contains(origins, (granted) => {
      if (granted || token !== permissionToken) return;
      const note = document.createElement('div');
      note.className = 'permission-note';
      note.append('Site access is needed for this newspaper. ');
      const grant = document.createElement('button');
      grant.type = 'button';
      grant.textContent = 'Grant access';
      grant.addEventListener('click', () => {
        permissionsApi.request(origins, () => renderCurrentSite());
      });
      note.append(grant);
      permissionArea.append(note);
    });
  }

  function renderCards() {
    const count = state.settings.libraries.length;
    cardCount.textContent = `${count} selected`;
    if (!count) {
      cardsHint.textContent = 'Select at least one card to activate the paywall redirects.';
      return;
    }
    const summary = catalog.summarizeAccess(state.settings.libraries);
    const labels = summary.slice(0, 4).map((item) => item.label);
    const extra = summary.length > labels.length ? ` +${summary.length - labels.length} more` : '';
    cardsHint.textContent = `${labels.join(' \u00b7 ')}${extra}`;
  }

  function render() {
    renderCards();
    renderCurrentSite();
  }
})();
