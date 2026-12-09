(function (root, factory) {
  const value = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = value;
  else root.LibraryAccessPermissions = value;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  function originPatternsForHostname(hostname) {
    return [`*://${hostname}/*`, `*://*.${hostname}/*`];
  }

  function originsForNewspaper(newspaper) {
    const origins = new Set();
    for (const hostname of (newspaper && newspaper.hostnames) || []) {
      for (const pattern of originPatternsForHostname(hostname)) origins.add(pattern);
    }
    return Array.from(origins);
  }

  function originsForNewspapers(newspapers) {
    const origins = new Set();
    for (const newspaper of newspapers || []) {
      for (const origin of originsForNewspaper(newspaper)) origins.add(origin);
    }
    return Array.from(origins);
  }

  function contains(origins, callback) {
    const browserPermissions = root.browser && root.browser.permissions;
    const chromePermissions = root.chrome && root.chrome.permissions;
    if (browserPermissions) {
      browserPermissions.contains({ origins }).then(
        (granted) => callback(Boolean(granted)),
        () => callback(false)
      );
      return;
    }
    if (chromePermissions) {
      chromePermissions.contains({ origins }, (granted) => callback(Boolean(granted)));
      return;
    }
    callback(true);
  }

  function request(origins, callback) {
    const browserPermissions = root.browser && root.browser.permissions;
    const chromePermissions = root.chrome && root.chrome.permissions;
    if (browserPermissions) {
      browserPermissions.request({ origins }).then(
        (granted) => callback(Boolean(granted)),
        () => callback(false)
      );
      return;
    }
    if (chromePermissions) {
      chromePermissions.request({ origins }, (granted) => callback(Boolean(granted)));
      return;
    }
    callback(true);
  }

  return {
    originPatternsForHostname,
    originsForNewspaper,
    originsForNewspapers,
    contains,
    request
  };
});
