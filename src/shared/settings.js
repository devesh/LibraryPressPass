(function (root, factory) {
  const value = factory();
  if (typeof module === 'object' && module.exports) module.exports = value;
  else root.LibraryAccessSettings = value;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const DEFAULTS = Object.freeze({
    libraries: [],
    autoRedirect: true,
    redirectDelaySeconds: 5,
    disabledNewspapers: []
  });

  function cloneDefaults() {
    return {
      libraries: [],
      autoRedirect: DEFAULTS.autoRedirect,
      redirectDelaySeconds: DEFAULTS.redirectDelaySeconds,
      disabledNewspapers: []
    };
  }

  function normalizeSettings(raw) {
    const input = raw || {};
    const delay = Number(input.redirectDelaySeconds);
    return {
      libraries: Array.isArray(input.libraries)
        ? Array.from(new Set(input.libraries.filter((id) => typeof id === 'string')))
        : [],
      autoRedirect: input.autoRedirect !== false,
      redirectDelaySeconds: [3, 5, 10].includes(delay) ? delay : DEFAULTS.redirectDelaySeconds,
      disabledNewspapers: Array.isArray(input.disabledNewspapers)
        ? Array.from(new Set(input.disabledNewspapers.filter((id) => typeof id === 'string')))
        : []
    };
  }

  function storageArea() {
    return (chrome.storage.sync || chrome.storage.local);
  }

  function getSettings(callback) {
    storageArea().get(cloneDefaults(), (raw) => {
      callback(normalizeSettings(raw));
    });
  }

  function saveSettings(settings, callback) {
    const normalized = normalizeSettings(settings);
    storageArea().set(normalized, () => {
      if (callback) callback(normalized);
    });
  }

  function updateSettings(patch, callback) {
    getSettings((current) => {
      saveSettings({ ...current, ...patch }, callback);
    });
  }

  return {
    DEFAULTS,
    normalizeSettings,
    getSettings,
    saveSettings,
    updateSettings
  };
});
