# Configuring Library Press Pass

There are three catalog files. They are plain JavaScript arrays, so they work in the browser and in Node tests without a bundler.

- `src/config/newspapers.js` describes newspaper sites and paywall clues.
- `src/config/libraries.js` describes library cards and their access pages.
- `src/config/services.js` classifies non-newspaper resources as paid products or library-only services.

After editing either file, run:

```bash
npm test
npm run build
```

The build regenerates the content-script matches and host permissions from the newspaper catalog.

---

## Adding a newspaper

Add an entry to `src/config/newspapers.js`:

```js
{
  id: 'example-paper',
  name: 'The Example Paper',
  shortName: 'Example Paper',
  hostnames: ['examplepaper.com'],
  providers: ['example-paper', 'pressreader'],
  paywall: {
    selectors: ['[data-testid="example-paywall"]'],
    textPatterns: [
      'subscribe to keep reading',
      'already a subscriber'
    ]
  }
}
```

### Newspaper fields

| Field | Required | Meaning |
| --- | --- | --- |
| `id` | yes | Stable identifier used by library access entries. |
| `name` | yes | Full display name. |
| `shortName` | no | Compact label used in chips and summaries. |
| `hostnames` | yes | Domains owned by the newspaper. Subdomains match automatically. |
| `providers` | yes | Access provider IDs that can unlock this paper. Use `pressreader` if the library's PressReader subscription is a useful route. |
| `paywall` | no | Site-specific selectors and phrases merged with the generic heuristics. |

To add a domain to an existing newspaper, add it to `hostnames`:

```js
hostnames: ['examplepaper.com', 'examplepapernews.com']
```

The matcher only accepts an exact domain or a real subdomain. `examplepaper.com.evil.test` does not match.

### Paywall clues

The generic detector runs on every catalogued newspaper. Site-specific clues are additive:

```js
paywall: {
  selectors: [
    '#special-gateway',
    '[class*="special-regwall"]'
  ],
  textPatterns: [
    'continue with an Example Paper subscription',
    /you have \d+ stories left/i
  ],
  meterPatterns: [
    /another \d+ days? of unlimited access/i
  ],
  articleSelectors: [
    '[data-page-type="article"]'
  ]
}
```

- Strings are case-insensitive substring matches.
- Regular expressions are also accepted.
- `selectors` are checked for visibility before their text is used.
- `articleSelectors` supplement the generic article-context checks.

The scoring logic lives in `src/shared/paywall-heuristics.js`. Strong signals include locked page metadata, `isAccessibleForFree: false` structured data, visible paywall text, and metered-limit text. A match without article context is deliberately penalized.

---

## Adding a library

Add an entry to `src/config/libraries.js`:

```js
{
  id: 'example-library',
  name: 'Example Public Library',
  shortName: 'Example Library',
  location: 'Example, CA',
  eResourcesUrl: 'https://example.gov/library/e-resources',
  extras: ['Example Paid Resource', 'Example Library Service'],
  access: [
    {
      provider: 'nyt',
      url: 'https://example.gov/library/nyt',
      kind: 'portal'
    },
    {
      provider: 'pressreader',
      label: 'PressReader',
      url: 'https://example.gov/library/pressreader',
      kind: 'portal'
    }
  ]
}
```

### Library fields

| Field | Required | Meaning |
| --- | --- | --- |
| `id` | yes | Stable identifier saved in extension storage. |
| `name` | yes | Full library system or card name. |
| `shortName` | yes | Compact label used in the redirect card and priority list. |
| `location` | yes | City or county shown under the library name. |
| `eResourcesUrl` | yes | The library's newspaper/database landing page. Used for the fallback route. |
| `extras` | no | Other online resources to show in the options summary. Each label must be classified in `services.js`. |
| `access` | yes | Ordered access points for that card. It may be empty. |

### Access fields

| Field | Required | Meaning |
| --- | --- | --- |
| `provider` | yes | A newspaper ID from the newspaper catalog, or `pressreader`. |
| `label` | no | Human-readable access-point name. Defaults to the provider's display name from `newspapers.js`, or `PressReader`. |
| `url` | yes | The page to open. Use HTTPS. |
| `kind` | no | `direct`, `portal`, or `search`. Defaults to `portal`. |

`label` is only needed when the access route should be described differently from the newspaper itself. For example:

```js
{
  provider: 'sfchronicle',
  label: 'SF Chronicle (NewsBank)',
  url: 'https://example.gov/library/sf-chronicle',
  kind: 'direct'
}
```

Omitting it produces the provider name automatically:

```js
{
  provider: 'nyt',
  url: 'https://example.gov/library/nyt',
  kind: 'portal'
}
// displayed as "New York Times"
```

`kind` controls ranking:

1. `direct` - authenticated content, redemption code, or a specific database collection.
2. `portal` - a database or library landing page where the reader chooses the title.
3. `search` - a general e-resources page that requires manual searching.

Direct and portal routes are eligible for the automatic countdown. Search routes are not.

If two cards provide the same provider and URL, the router keeps only the first one. Model a shared card system once, at the card level, rather than listing every branch.

### Other online resources

`extras` holds non-newspaper online resources included with a card. It can include commercial products and library-only services:

```js
extras: [
  'Example Paid Resource',
  'Example Library Service'
]
```

Labels are classified in `src/config/services.js`:

```js
[
  { label: 'Example Paid Resource', category: 'paid' },
  { label: 'Example Library Service', category: 'library' }
]
```

Available categories are:

- `paid` - a commercial product that normally has a subscription price.
- `library` - a service that is only usable through a library card or library-provided platform.

The options page groups these as **Resources that normally cost money** and **Library-only services**. It shows a count when several selected cards include the same item. Keep the list to resources you can verify on the library's own site; offerings change frequently. Add every new label to `services.js` - the tests fail when a label is unclassified.

### Adding another provider

If a library has a newspaper not yet in the newspaper catalog:

1. Add the newspaper with a new `id` and `providers` entry.
2. Add an access entry to each library that offers it, using the same provider ID.
3. Add the newspaper's domain to `hostnames`.

No manifest editing is needed. The build script derives all match patterns and host permissions from the newspaper catalog.

---

## Testing a configuration

The test suite checks:

- Every library from the starter list is present.
- IDs are unique.
- Links use HTTPS.
- Every access provider exists in the newspaper catalog.
- Hostname matching does not accept lookalike domains.
- Direct routes outrank search pages.
- Library priority is respected.
- PressReader fallback works.
- Every extra resource has an explicit classification.
- Paywall scoring rejects weak matches.

Run:

```bash
npm test
```

To smoke-test the options UI without installing the extension, open `src/options/options.html` in a browser after providing a `chrome.storage` shim, or load the built extension in Chrome/Firefox and open its settings page.

---

## Data maintenance notes

- Library subscriptions change. Prefer linking to the library's own e-resources page when a deep link is unstable.
- Do not add card numbers, PINs, passwords, or personalized redemption codes to the config. The catalog only stores public access URLs.
- Some libraries share a card system. Model the card, not each branch: Cupertino and Los Altos are one Santa Clara County Library District card.
- PressReader availability varies. Only add `pressreader` to a newspaper's `providers` when it is a plausible route.
