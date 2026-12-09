if (typeof importScripts === 'function' && typeof LibraryAccessCatalog === 'undefined') {
  importScripts(
    'config/newspapers.js',
    'config/libraries.js',
    'shared/catalog.js',
    'shared/router.js',
    'shared/settings.js'
  );
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message && message.type === 'library-press-pass:open-report') {
    const params = new URLSearchParams();
    const mapping = {
      issueType: 'issue',
      newspaperId: 'newspaper',
      libraryId: 'library',
      url: 'url',
      accessUrl: 'access'
    };
    for (const [source, target] of Object.entries(mapping)) {
      if (message[source]) params.set(target, message[source]);
    }
    const base = chrome.runtime.getURL('report/report.html');
    const url = params.toString() ? `${base}?${params.toString()}` : base;
    chrome.tabs.create({ url });
    sendResponse({ opened: true });
    return false;
  }

  if (!message || message.type !== 'library-press-pass:resolve') return undefined;

  LibraryAccessSettings.getSettings((settings) => {
    const route = LibraryAccessRouter.resolveRoute({
      hostname: message.hostname || '',
      libraries: settings.libraries,
      disabledNewspapers: settings.disabledNewspapers
    });
    sendResponse({ route, settings });
  });

  return true;
});
