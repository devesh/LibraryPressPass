(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(
      require('../config/newspapers.js'),
      require('../config/libraries.js'),
      require('../config/services.js')
    );
  } else {
    root.LibraryAccessCatalog = factory(
      root.LibraryAccessNewspapers,
      root.LibraryAccessLibraries,
      root.LibraryAccessServices
    );
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (NEWSPAPERS, LIBRARIES, SERVICES) {
  const newspaperById = new Map(NEWSPAPERS.map((newspaper) => [newspaper.id, newspaper]));
  const libraryById = new Map(LIBRARIES.map((library) => [library.id, library]));
  const serviceByLabel = new Map((SERVICES || []).map((service) => [service.label, service]));

  function normalizeHostname(hostname) {
    return String(hostname || '')
      .toLowerCase()
      .trim()
      .replace(/:\d+$/, '')
      .replace(/^\.+/, '')
      .replace(/\.+$/, '');
  }

  function getNewspaperById(id) {
    return newspaperById.get(id) || null;
  }

  function getLibraryById(id) {
    return libraryById.get(id) || null;
  }

  function getNewspaperForHostname(hostname) {
    const host = normalizeHostname(hostname);
    if (!host) return null;

    let best = null;
    let bestLength = -1;
    for (const newspaper of NEWSPAPERS) {
      for (const domain of newspaper.hostnames) {
        const candidate = normalizeHostname(domain);
        if (host === candidate || host.endsWith(`.${candidate}`)) {
          if (candidate.length > bestLength) {
            best = newspaper;
            bestLength = candidate.length;
          }
        }
      }
    }
    return best;
  }

  function getLibrariesByIds(ids) {
    const seen = new Set();
    const result = [];
    for (const id of ids || []) {
      if (seen.has(id)) continue;
      const library = libraryById.get(id);
      if (!library) continue;
      seen.add(id);
      result.push(library);
    }
    return result;
  }

  function getProviderLabel(provider) {
    if (provider === 'pressreader') return 'PressReader';
    const newspaper = newspaperById.get(provider);
    if (newspaper) return newspaper.shortName || newspaper.name;
    return String(provider)
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  }

  function getAccessLabel(access) {
    if (!access) return '';
    const explicit = typeof access.label === 'string' ? access.label.trim() : '';
    return explicit || getProviderLabel(access.provider);
  }

  function getServiceDefinition(label) {
    return serviceByLabel.get(label) || { label, category: 'library' };
  }

  function getLibraryLabels(library) {
    const labels = [];
    const seen = new Set();
    for (const access of library.access || []) {
      const label = getAccessLabel(access);
      if (seen.has(label)) continue;
      seen.add(label);
      labels.push(label);
    }
    for (const extra of library.extras || []) {
      if (seen.has(extra)) continue;
      seen.add(extra);
      labels.push(extra);
    }
    return labels;
  }

  /*
   * Aggregate the newspapers and services represented by a set of cards.
   * Used by the options page to answer "what do my cards get me?".
   */
  function summarizeAccess(libraryIds) {
    const summary = new Map();

    function add(key, label, libraryId, type, category) {
      if (!summary.has(key)) {
        summary.set(key, { key, label, type, category: category || null, count: 0, libraryIds: [] });
      }
      const item = summary.get(key);
      if (!item.libraryIds.includes(libraryId)) {
        item.libraryIds.push(libraryId);
        item.count += 1;
      }
    }

    for (const library of getLibrariesByIds(libraryIds)) {
      const seenInLibrary = new Set();
      for (const access of library.access || []) {
        const key = access.provider;
        if (seenInLibrary.has(key)) continue;
        seenInLibrary.add(key);
        add(
          key,
          getProviderLabel(key),
          library.id,
          key === 'pressreader' ? 'service' : 'newspaper',
          key === 'pressreader' ? 'library' : null
        );
      }
      for (const extra of library.extras || []) {
        const key = `extra:${extra}`;
        if (seenInLibrary.has(key)) continue;
        seenInLibrary.add(key);
        const service = getServiceDefinition(extra);
        add(key, extra, library.id, 'service', service.category);
      }
    }

    return Array.from(summary.values());
  }

  return {
    NEWSPAPERS,
    LIBRARIES,
    SERVICES: SERVICES || [],
    normalizeHostname,
    getNewspaperById,
    getLibraryById,
    getNewspaperForHostname,
    getLibrariesByIds,
    getProviderLabel,
    getAccessLabel,
    getServiceDefinition,
    getLibraryLabels,
    summarizeAccess
  };
});
