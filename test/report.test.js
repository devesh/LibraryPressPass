const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const report = require('../src/shared/report.js');

const sample = {
  resource: 'The New York Times',
  library: 'San Francisco Public Library',
  currentUrl: 'https://www.nytimes.com/2026/12/08/example.html',
  accessPage: 'https://example.org/access',
  libraryName: 'Example County Library',
  libraryLocation: 'Example County, CA',
  resourcePages: 'https://example.org/resources\nhttps://example.org/newspapers',
  details: 'The paywall appeared but no redirect card was shown.',
  extensionVersion: '1.0.0',
  browser: 'Test Browser 1.0'
};

function issueFor(category, overrides = {}) {
  return report.buildIssue({ category, ...sample, ...overrides });
}

test('ships one issue-form template for each report category', () => {
  assert.equal(report.CATEGORIES.length, 6);
  const templates = new Set(report.CATEGORIES.map((category) => category.template));
  assert.equal(templates.size, report.CATEGORIES.length);
});

test('paywall report prefills the matching GitHub issue form', () => {
  const issue = issueFor('paywall-detection');
  const params = new URL(issue.url).searchParams;
  assert.equal(params.get('template'), 'paywall-detection.yml');
  assert.match(params.get('title'), /^\[Paywall\]/);
  assert.equal(params.get('resource'), 'The New York Times');
  assert.equal(params.get('library'), 'San Francisco Public Library');
  assert.equal(params.get('page_url'), sample.currentUrl);
  assert.equal(params.get('details'), sample.details);
  assert.match(params.get('environment'), /Library Press Pass 1\.0\.0/);
  assert.match(params.get('environment'), /Test Browser 1\.0/);
});

test('incorrect access report includes the bad access page', () => {
  const params = new URL(issueFor('incorrect-access').url).searchParams;
  assert.equal(params.get('template'), 'incorrect-access.yml');
  assert.equal(params.get('access_page'), sample.accessPage);
  assert.equal(params.get('resource'), sample.resource);
});

test('library request includes the library name and resource pages', () => {
  const params = new URL(issueFor('add-library').url).searchParams;
  assert.equal(params.get('template'), 'add-library.yml');
  assert.equal(params.get('library_name'), sample.libraryName);
  assert.equal(params.get('library_location'), sample.libraryLocation);
  assert.equal(params.get('resource_pages'), sample.resourcePages);
});

test('newspaper-site report maps the resource and URL to its template fields', () => {
  const params = new URL(issueFor('newspaper-site').url).searchParams;
  assert.equal(params.get('template'), 'newspaper-site.yml');
  assert.equal(params.get('newspaper_name'), sample.resource);
  assert.equal(params.get('site_url'), sample.currentUrl);
});

test('other report uses the summary field', () => {
  const params = new URL(issueFor('other', { resource: 'Please add dark mode' }).url).searchParams;
  assert.equal(params.get('template'), 'other.yml');
  assert.equal(params.get('summary'), 'Please add dark mode');
});

test('every prefilled field exists in its GitHub issue form', () => {
  for (const category of report.CATEGORIES) {
    const issue = issueFor(category.id);
    const template = readFileSync(
      path.join(__dirname, '..', '.github', 'ISSUE_TEMPLATE', category.template),
      'utf8'
    );
    const ids = new Set(Array.from(template.matchAll(/^\s+id: ([a-z_]+)$/gm), (match) => match[1]));
    for (const field of Object.keys(issue.fields)) {
      assert.ok(ids.has(field), `${category.template} is missing field id "${field}"`);
    }
  }
});
