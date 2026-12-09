(function () {
  'use strict';

  const catalog = globalThis.LibraryAccessCatalog;
  const reportApi = globalThis.LibraryAccessReport;

  const form = document.getElementById('report-form');
  const issueType = document.getElementById('issue-type');
  const resource = document.getElementById('resource');
  const resourceOptions = document.getElementById('resource-options');
  const resourceField = document.getElementById('resource-field');
  const resourceLabel = document.getElementById('resource-label');
  const library = document.getElementById('library');
  const libraryField = document.getElementById('library-field');
  const pageField = document.getElementById('page-field');
  const pageLabel = document.getElementById('page-label');
  const currentUrl = document.getElementById('current-url');
  const accessField = document.getElementById('access-field');
  const accessPage = document.getElementById('access-page');
  const libraryNameField = document.getElementById('library-name-field');
  const libraryName = document.getElementById('library-name');
  const libraryLocationField = document.getElementById('library-location-field');
  const libraryLocation = document.getElementById('library-location');
  const resourcePagesField = document.getElementById('resource-pages-field');
  const resourcePages = document.getElementById('resource-pages');
  const status = document.getElementById('status');
  const issueLink = document.getElementById('issue-link');
  const params = new URLSearchParams(location.search);

  function addOption(select, value, label) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    select.append(option);
  }

  function init() {
    for (const category of reportApi.CATEGORIES) {
      addOption(issueType, category.id, category.label);
    }

    const libraries = [...catalog.LIBRARIES].sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of libraries) {
      addOption(library, entry.id, `${entry.name} \u2014 ${entry.location}`);
    }

    const resources = new Set();
    for (const newspaper of catalog.NEWSPAPERS) resources.add(newspaper.name);
    for (const entry of catalog.LIBRARIES) {
      for (const extra of entry.extras || []) resources.add(extra);
    }
    for (const value of [...resources].sort((a, b) => a.localeCompare(b))) {
      const option = document.createElement('option');
      option.value = value;
      resourceOptions.append(option);
    }

    prefill();
    issueType.addEventListener('change', () => {
      issueLink.hidden = true;
      status.textContent = '';
      updateForm();
    });
    form.addEventListener('submit', onSubmit);
    updateForm();
  }

  function prefill() {
    const requestedIssue = params.get('issue');
    if (requestedIssue && reportApi.CATEGORIES.some((category) => category.id === requestedIssue)) {
      issueType.value = requestedIssue;
    }

    const newspaperId = params.get('newspaper');
    if (newspaperId) {
      const newspaper = catalog.getNewspaperById(newspaperId);
      if (newspaper) resource.value = newspaper.name;
    }

    const libraryId = params.get('library');
    if (libraryId && catalog.getLibraryById(libraryId)) library.value = libraryId;

    if (params.get('url')) currentUrl.value = params.get('url');
    if (params.get('access')) accessPage.value = params.get('access');
    if (!requestedIssue && newspaperId) issueType.value = 'paywall-detection';
  }

  function updateForm() {
    const type = issueType.value;
    const isAddLibrary = type === 'add-library';
    const isOther = type === 'other';
    const isNewspaper = type === 'newspaper-site';
    const isIncorrect = type === 'incorrect-access';

    resourceField.hidden = isAddLibrary;
    if (isOther) {
      resourceLabel.textContent = 'Summary';
      resource.placeholder = 'A short description of the issue or idea';
    } else if (isNewspaper) {
      resourceLabel.textContent = 'Newspaper name';
      resource.placeholder = 'The Example Times';
    } else {
      resourceLabel.textContent = 'Newspaper or resource';
      resource.placeholder = 'The New York Times';
    }

    libraryField.hidden = isAddLibrary || isOther;
    pageField.hidden = isAddLibrary || isOther;
    pageLabel.textContent = isNewspaper ? 'Newspaper website' : 'Page where you saw the problem';
    accessField.hidden = !isIncorrect;
    libraryNameField.hidden = !isAddLibrary;
    libraryLocationField.hidden = !isAddLibrary;
    resourcePagesField.hidden = !isAddLibrary;
  }

  function getExtensionVersion() {
    if (typeof chrome === 'undefined' || !chrome.runtime || !chrome.runtime.getManifest) return '';
    try {
      return chrome.runtime.getManifest().version || '';
    } catch {
      return '';
    }
  }

  function buildIssueFromForm() {
    const selectedLibrary = catalog.getLibraryById(library.value);
    const type = issueType.value;
    return reportApi.buildIssue({
      category: type,
      resource: resource.value,
      summary: type === 'other' ? resource.value : '',
      library: selectedLibrary ? selectedLibrary.name : '',
      currentUrl: currentUrl.value,
      accessPage: accessPage.value,
      libraryName: libraryName.value,
      libraryLocation: libraryLocation.value,
      resourcePages: resourcePages.value,
      extensionVersion: getExtensionVersion(),
      browser: navigator.userAgent
    });
  }

  function openExternal(url) {
    if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.create) {
      chrome.tabs.create({ url });
    } else {
      window.open(url, '_blank', 'noopener');
    }
  }

  function onSubmit(event) {
    event.preventDefault();
    const issue = buildIssueFromForm();
    issueLink.href = issue.url;
    issueLink.hidden = false;
    openExternal(issue.url);
    status.textContent = 'Opened GitHub in a new tab. Review the template before submitting.';
  }

  init();
})();
