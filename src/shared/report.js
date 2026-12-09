(function (root, factory) {
  const value = factory();
  if (typeof module === 'object' && module.exports) module.exports = value;
  else root.LibraryAccessReport = value;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const ISSUE_BASE_URL = 'https://github.com/devesh/LibraryPressPass/issues/new';

  const CATEGORIES = Object.freeze([
    {
      id: 'paywall-detection',
      label: 'Paywall detection is broken',
      template: 'paywall-detection.yml'
    },
    {
      id: 'incorrect-access',
      label: 'Library access page is incorrect',
      template: 'incorrect-access.yml'
    },
    {
      id: 'missing-resource',
      label: 'A library resource is missing',
      template: 'missing-resource.yml'
    },
    {
      id: 'add-library',
      label: 'Add a library system',
      template: 'add-library.yml'
    },
    {
      id: 'newspaper-site',
      label: 'Newspaper site is not recognized',
      template: 'newspaper-site.yml'
    },
    {
      id: 'other',
      label: 'Something else / feature request',
      template: 'other.yml'
    }
  ]);

  function getCategory(id) {
    return CATEGORIES.find((category) => category.id === id) || CATEGORIES[0];
  }

  function clean(value) {
    return String(value || '').replace(/\s+/g, ' ').trim();
  }

  function truncate(value, max) {
    const text = String(value || '').trim();
    return text.length > max ? `${text.slice(0, max - 1)}\u2026` : text;
  }

  function environmentText(input) {
    return [
      `- Extension: Library Press Pass ${clean(input.extensionVersion) || 'unknown version'}`,
      `- Browser: ${clean(input.browser) || 'unknown'}`
    ].join('\n');
  }

  function titleFor(input, category) {
    const resource = clean(input.resource);
    const library = clean(input.library);
    const libraryName = clean(input.libraryName) || library;
    const summary = clean(input.summary);

    if (category.id === 'add-library') {
      return truncate(`[Library] Add ${libraryName || 'library system'}`, 120);
    }
    if (category.id === 'newspaper-site') {
      return truncate(`[Newspaper] ${resource || 'Site not supported'}`, 120);
    }
    if (category.id === 'other') {
      return truncate(`[Other] ${summary || resource || 'Issue report'}`, 120);
    }

    const suffix = library ? ` at ${library}` : '';
    if (category.id === 'incorrect-access') {
      return truncate(`[Access page] ${resource || 'Resource'}${suffix}`, 120);
    }
    if (category.id === 'missing-resource') {
      return truncate(`[Missing resource] ${resource || 'Resource'}${suffix}`, 120);
    }
    return truncate(`[Paywall] ${resource || 'Newspaper'}${suffix}`, 120);
  }

  function fieldsFor(input, category) {
    const details = String(input.details || '').trim();
    const environment = environmentText(input);
    const common = { details, environment };

    if (category.id === 'add-library') {
      return {
        library_name: clean(input.libraryName || input.library),
        library_location: clean(input.libraryLocation),
        resource_pages: String(input.resourcePages || '').trim(),
        ...common
      };
    }
    if (category.id === 'incorrect-access') {
      return {
        resource: clean(input.resource),
        library: clean(input.library),
        page_url: clean(input.currentUrl),
        access_page: clean(input.accessPage),
        ...common
      };
    }
    if (category.id === 'missing-resource') {
      return {
        resource: clean(input.resource),
        library: clean(input.library),
        page_url: clean(input.currentUrl),
        ...common
      };
    }
    if (category.id === 'newspaper-site') {
      return {
        newspaper_name: clean(input.resource),
        site_url: clean(input.currentUrl),
        library: clean(input.library),
        ...common
      };
    }
    if (category.id === 'other') {
      return {
        summary: clean(input.summary || input.resource),
        ...common
      };
    }
    return {
      resource: clean(input.resource),
      library: clean(input.library),
      page_url: clean(input.currentUrl),
      ...common
    };
  }

  function buildBody(input, category) {
    const lines = ['## Report', '', `**Type:** ${category.label}`];

    if (clean(input.resource)) lines.push(`**Resource:** ${clean(input.resource)}`);
    if (clean(input.library)) lines.push(`**Library:** ${clean(input.library)}`);
    if (clean(input.libraryName)) lines.push(`**Library system to add:** ${clean(input.libraryName)}`);
    if (clean(input.libraryLocation)) lines.push(`**Library location:** ${clean(input.libraryLocation)}`);
    if (clean(input.currentUrl)) lines.push(`**Page where it happened:** ${clean(input.currentUrl)}`);
    if (clean(input.accessPage)) lines.push(`**Incorrect access page:** ${clean(input.accessPage)}`);

    lines.push('', '## Details', '', truncate(input.details, 5000) || '_Not provided._');

    const pages = String(input.resourcePages || '')
      .split(/\r?\n/)
      .map((page) => page.trim())
      .filter(Boolean);
    if (pages.length) {
      lines.push('', '## Library online-resource pages', '');
      for (const page of pages) lines.push(`- ${page}`);
    }

    lines.push('', '## Environment', '', environmentText(input));
    return lines.join('\n');
  }

  function buildIssue(input = {}) {
    const category = getCategory(input.category);
    const title = titleFor(input, category);
    const fields = fieldsFor(input, category);
    const body = buildBody(input, category);
    const params = new URLSearchParams({ template: category.template, title });

    for (const [key, value] of Object.entries(fields)) {
      if (value) params.set(key, value);
    }

    return {
      category,
      title,
      body,
      fields,
      template: category.template,
      url: `${ISSUE_BASE_URL}?${params.toString()}`
    };
  }

  return {
    ISSUE_BASE_URL,
    CATEGORIES,
    getCategory,
    buildIssue
  };
});
