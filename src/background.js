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
