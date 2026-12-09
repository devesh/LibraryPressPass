(function () {
  'use strict';

  const catalog = globalThis.LibraryAccessCatalog;
  const settingsApi = globalThis.LibraryAccessSettings;
  const permissionsApi = globalThis.LibraryAccessPermissions;

  const state = {
    settings: null,
    query: ''
  };

  const libraryList = document.getElementById('library-list');
  const noResults = document.getElementById('no-results');
  const searchInput = document.getElementById('library-search');
  const selectedCount = document.getElementById('selected-count');
  const accessSummary = document.getElementById('access-summary');
  const priorityList = document.getElementById('priority-list');
  const autoRedirect = document.getElementById('auto-redirect');
  const redirectDelay = document.getElementById('redirect-delay');
  const resetButton = document.getElementById('reset-settings');
  const permissionCopy = document.getElementById('permission-copy');
  const requestPermissions = document.getElementById('request-permissions');
  const reportIssue = document.getElementById('report-issue');
  const status = document.getElementById('status');

  const newspaperOrigins = permissionsApi.originsForNewspapers(catalog.NEWSPAPERS);

  let saveTimer = null;
  let statusTimer = null;

  settingsApi.getSettings((settings) => {
    state.settings = settings;
    autoRedirect.checked = settings.autoRedirect;
    redirectDelay.value = String(settings.redirectDelaySeconds);
    render();
    refreshPermissionState();
  });

  requestPermissions.addEventListener('click', () => {
    permissionsApi.request(newspaperOrigins, (granted) => {
      showStatus(granted ? 'Newspaper access granted' : 'Access was not granted');
      refreshPermissionState();
    });
  });

  reportIssue.addEventListener('click', () => {
    const url = chrome.runtime.getURL('report/report.html');
    if (chrome.tabs && chrome.tabs.create) chrome.tabs.create({ url });
    else window.open(url, '_blank', 'noopener');
  });

  searchInput.addEventListener('input', () => {
    state.query = searchInput.value.trim().toLowerCase();
    renderLibraryList();
  });

  libraryList.addEventListener('change', (event) => {
    const input = event.target.closest('input[type="checkbox"][data-library-id]');
    if (!input) return;
    const id = input.dataset.libraryId;
    const libraries = [...state.settings.libraries];
    if (input.checked && !libraries.includes(id)) libraries.push(id);
    if (!input.checked) {
      const index = libraries.indexOf(id);
      if (index !== -1) libraries.splice(index, 1);
    }
    commit({ libraries }, input.checked ? 'Card added' : 'Card removed');
  });

  priorityList.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const { action, libraryId } = button.dataset;
    const libraries = [...state.settings.libraries];
    const index = libraries.indexOf(libraryId);
    if (index === -1) return;

    if (action === 'up' && index > 0) {
      [libraries[index - 1], libraries[index]] = [libraries[index], libraries[index - 1]];
      commit({ libraries }, 'Priority updated');
    }
    if (action === 'down' && index < libraries.length - 1) {
      [libraries[index + 1], libraries[index]] = [libraries[index], libraries[index + 1]];
      commit({ libraries }, 'Priority updated');
    }
    if (action === 'remove') {
      libraries.splice(index, 1);
      commit({ libraries }, 'Card removed');
    }
  });

  autoRedirect.addEventListener('change', () => {
    commit({ autoRedirect: autoRedirect.checked }, 'Setting saved');
  });

  redirectDelay.addEventListener('change', () => {
    commit({ redirectDelaySeconds: Number(redirectDelay.value) }, 'Setting saved');
  });

  resetButton.addEventListener('click', () => {
    if (!window.confirm('Clear all selected cards and restore the default settings?')) return;
    commit({ libraries: [], autoRedirect: true, redirectDelaySeconds: 5, disabledNewspapers: [] }, 'Settings cleared');
  });

  function commit(patch, message) {
    state.settings = settingsApi.normalizeSettings({ ...state.settings, ...patch });
    autoRedirect.checked = state.settings.autoRedirect;
    redirectDelay.value = String(state.settings.redirectDelaySeconds);
    render();
    showStatus('Saving\u2026', 1000);
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      settingsApi.saveSettings(state.settings, () => showStatus(message));
    }, 120);
  }

  function showStatus(message, duration = 1800) {
    clearTimeout(statusTimer);
    status.textContent = message;
    status.classList.add('visible');
    statusTimer = setTimeout(() => status.classList.remove('visible'), duration);
  }

  function refreshPermissionState() {
    permissionsApi.contains(newspaperOrigins, (granted) => {
      if (granted) {
        permissionCopy.textContent = `Allowed on ${catalog.NEWSPAPERS.length} catalogued newspaper sites.`;
        requestPermissions.hidden = true;
      } else {
        permissionCopy.textContent = 'Firefox needs site access before the paywall redirects can run.';
        requestPermissions.hidden = false;
      }
    });
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function matchesQuery(library) {
    if (!state.query) return true;
    const haystack = [
      library.name,
      library.location,
      ...(library.extras || []),
      ...(library.access || []).map((access) => catalog.getAccessLabel(access))
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(state.query);
  }

  function render() {
    renderLibraryList();
    renderSummary();
    renderPriority();
    selectedCount.textContent = `${state.settings.libraries.length} selected`;
  }

  function renderLibraryList() {
    const scrollTop = libraryList.scrollTop;
    const selected = new Set(state.settings.libraries);
    const libraries = catalog.LIBRARIES
      .filter(matchesQuery)
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name));

    libraryList.replaceChildren();
    noResults.hidden = libraries.length !== 0;

    for (const library of libraries) {
      const card = element('div', selected.has(library.id) ? 'library-card selected' : 'library-card');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.id = `library-${library.id}`;
      checkbox.dataset.libraryId = library.id;
      checkbox.checked = selected.has(library.id);

      const main = element('div', 'library-main');
      const titleRow = element('div', 'library-title-row');
      const label = element('label', 'library-name', library.name);
      label.htmlFor = checkbox.id;
      titleRow.append(label, element('span', 'library-location', library.location));
      main.append(titleRow);

      const chips = element('div', 'chips');
      for (const access of library.access || []) {
        chips.append(element('span', 'chip', catalog.getAccessLabel(access)));
      }
      for (const extra of library.extras || []) {
        const service = catalog.getServiceDefinition(extra);
        chips.append(element('span', `chip service ${service.category}`, extra));
      }
      if (chips.childElementCount) main.append(chips);

      const visit = element('a', 'visit-link', 'E-resources \u2197');
      visit.href = library.eResourcesUrl;
      visit.target = '_blank';
      visit.rel = 'noopener';
      visit.style.display = 'inline-block';
      visit.style.marginTop = '6px';
      main.append(visit);

      card.append(checkbox, main);

      if (selected.has(library.id)) {
        const index = state.settings.libraries.indexOf(library.id);
        card.append(element('span', 'library-order', String(index + 1)));
      }

      libraryList.append(card);
    }

    libraryList.scrollTop = scrollTop;
  }

  function renderSummary() {
    accessSummary.replaceChildren();
    if (!state.settings.libraries.length) {
      accessSummary.append(
        element('p', 'summary-empty', 'Pick a card and this panel will list the newspapers and services it unlocks.')
      );
      return;
    }

    const summary = catalog.summarizeAccess(state.settings.libraries);
    const groups = [
      { title: 'Newspapers', match: (item) => item.type === 'newspaper' },
      { title: 'Resources that normally cost money', match: (item) => item.category === 'paid' },
      { title: 'Library-only services', match: (item) => item.category === 'library' }
    ];

    for (const group of groups) {
      const items = summary.filter(group.match);
      if (!items.length) continue;
      const wrapper = element('div', 'summary-group');
      wrapper.append(element('h3', '', group.title));
      const chips = element('div', 'chips');
      for (const item of items) {
        const chip = element('span', `chip ${item.category || ''}`, item.count > 1 ? `${item.label} \u00b7 ${item.count}` : item.label);
        const names = item.libraryIds
          .map((id) => catalog.getLibraryById(id))
          .filter(Boolean)
          .map((library) => library.shortName);
        chip.title = names.join(', ');
        chips.append(chip);
      }
      wrapper.append(chips);
      accessSummary.append(wrapper);
    }
  }

  function renderPriority() {
    priorityList.replaceChildren();
    if (!state.settings.libraries.length) {
      priorityList.append(element('p', 'priority-empty', 'No cards selected yet.'));
      return;
    }

    state.settings.libraries.forEach((id, index) => {
      const library = catalog.getLibraryById(id);
      if (!library) return;
      const item = element('li', 'priority-item');
      item.append(element('span', 'priority-index', String(index + 1)));
      item.append(element('span', 'priority-name', library.shortName));

      const actions = element('div', 'icon-actions');
      const up = element('button', 'icon-button', '\u2191');
      up.type = 'button';
      up.dataset.action = 'up';
      up.dataset.libraryId = id;
      up.disabled = index === 0;
      up.setAttribute('aria-label', `Move ${library.name} up`);

      const down = element('button', 'icon-button', '\u2193');
      down.type = 'button';
      down.dataset.action = 'down';
      down.dataset.libraryId = id;
      down.disabled = index === state.settings.libraries.length - 1;
      down.setAttribute('aria-label', `Move ${library.name} down`);

      const remove = element('button', 'icon-button remove', '\u00d7');
      remove.type = 'button';
      remove.dataset.action = 'remove';
      remove.dataset.libraryId = id;
      remove.setAttribute('aria-label', `Remove ${library.name}`);

      actions.append(up, down, remove);
      item.append(actions);
      priorityList.append(item);
    });
  }
})();
