(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./catalog.js'));
  } else {
    root.LibraryAccessRouter = factory(root.LibraryAccessCatalog);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (catalog) {
  const KIND_RANK = { direct: 0, portal: 1, search: 2 };

  function resolveRoute({ hostname, libraries = [], disabledNewspapers = [] }) {
    const newspaper = catalog.getNewspaperForHostname(hostname);
    if (!newspaper) {
      return { status: 'unknown-site', newspaper: null, best: null, alternatives: [], fallback: null };
    }

    if (disabledNewspapers.includes(newspaper.id)) {
      return { status: 'disabled', newspaper, best: null, alternatives: [], fallback: null };
    }

    if (!libraries.length) {
      return { status: 'no-libraries', newspaper, best: null, alternatives: [], fallback: null };
    }

    const selectedLibraries = catalog.getLibrariesByIds(libraries);
    const candidates = [];
    const seen = new Set();

    selectedLibraries.forEach((library, libraryIndex) => {
      (library.access || []).forEach((access, accessIndex) => {
        if (!newspaper.providers.includes(access.provider)) return;

        const dedupeKey = `${access.provider}|${access.url}`;
        if (seen.has(dedupeKey)) return;
        seen.add(dedupeKey);

        const kind = access.kind || 'portal';
        candidates.push({
          newspaperId: newspaper.id,
          newspaperName: newspaper.name,
          libraryId: library.id,
          libraryName: library.name,
          libraryShortName: library.shortName,
          provider: access.provider,
          label: catalog.getAccessLabel(access),
          url: access.url,
          kind,
          rank: KIND_RANK[kind] ?? KIND_RANK.portal,
          libraryIndex,
          accessIndex
        });
      });
    });

    candidates.sort((a, b) => {
      if (a.rank !== b.rank) return a.rank - b.rank;
      if (a.libraryIndex !== b.libraryIndex) return a.libraryIndex - b.libraryIndex;
      return a.accessIndex - b.accessIndex;
    });

    const firstLibrary = selectedLibraries[0];
    const fallback = firstLibrary
      ? {
          libraryId: firstLibrary.id,
          libraryName: firstLibrary.name,
          libraryShortName: firstLibrary.shortName,
          label: `Search ${firstLibrary.shortName} e-resources`,
          url: firstLibrary.eResourcesUrl,
          kind: 'search'
        }
      : null;

    if (!candidates.length) {
      return {
        status: 'no-access',
        newspaper,
        best: null,
        alternatives: [],
        fallback
      };
    }

    return {
      status: 'matched',
      newspaper,
      best: candidates[0],
      alternatives: candidates.slice(1),
      fallback
    };
  }

  function isAutoRedirectEligible(route) {
    return Boolean(route && route.best && route.best.kind !== 'search');
  }

  return { resolveRoute, isAutoRedirectEligible, KIND_RANK };
});
