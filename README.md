# Library Press Pass

A Chrome/Firefox extension for people with multiple library cards. Pick the cards you actually hold, and when a newspaper paywall appears, the extension routes you to a library-provided access page instead of leaving you at the subscribe screen.

It does not bypass paywalls. It sends you to the legitimate access page your library already pays for, where you sign in with your library account.

## What it does

- Detects likely paywalls on catalogued newspaper sites using page metadata, structured data, visible paywall/regwall containers, metered-limit messages, and common paywall scripts.
- Uses the library cards you selected to find a matching access page.
- Ranks direct newspaper access ahead of database portals, then follows your library priority order.
- Shows a short, cancellable countdown before redirecting. Automatic redirects can be turned off.
- Summarizes the newspapers and other online resources your selected cards unlock.
- Never asks for or stores card numbers, PINs, or passwords.

## Screenshots

**Settings: choose cards and see everything they unlock**

![Settings page showing selected library cards and the newspapers and online resources they provide](docs/screenshots/options.png)

**Paywall redirect card (illustrative)**

![Synthetic newspaper paywall with the Library Press Pass redirect card](docs/screenshots/paywall-card.png)

*This is a synthetic article page, not a real New York Times page. The “Daily Example” masthead is fictional; the extension card uses a real library route for demonstration.*

**Popup**

<img src="docs/screenshots/popup.png" alt="Extension popup showing the best library access route and alternatives" width="370" />

**Report flow**

![Report page with issue type and prefilled context](docs/screenshots/report.png)

## Your library cards

The catalog starts with these 24 library cards:

Pasadena Public Library, Japan Foundation Library, Palos Verdes Library District, San Francisco Public Library, Los Angeles Public Library, Long Beach Public Library, Contra Costa County Library, Monterey Public Library, Monterey County Free Libraries, Oceanside Public Library, National City Public Library, San Diego County Library, Santa Clara County Library District, Santa Monica Public Library, Irvine Public Library, Berkeley Public Library, Oakland Public Library, Mountain View Public Library, Sunnyvale Public Library, Palo Alto City Library, Riverside Public Library, San Diego Public Library, Huntington Beach Public Library, and Marin County Free Library.

The Santa Clara County Library District entry covers both Cupertino Library and Los Altos Library, because they use the same library card. Cards are modeled at the card level rather than per branch.

## Install

### Chrome

1. Run `npm run build`.
2. Open `chrome://extensions`.
3. Turn on **Developer mode**.
4. Choose **Load unpacked** and select `dist/chrome`.

### Firefox

1. Run `npm run build`.
2. Open `about:debugging#/runtime/this-firefox`.
3. Choose **Load Temporary Add-on** and select `dist/firefox/manifest.json`.
4. Open the extension settings and, if Firefox shows **Newspaper site access** as not granted, choose **Grant access**. Firefox does not grant Manifest V3 host permissions automatically.

For a permanent Firefox install, the build needs to be signed through addons.mozilla.org. The Firefox manifest already includes a Gecko extension ID.

After installing, open the extension settings and select every library card you hold. The options page immediately shows the newspapers and online resources those cards unlock, and lets you reorder cards when more than one library offers the same paper.

## Supported newspapers

The initial newspaper catalog covers:

- The New York Times
- The Wall Street Journal
- The Washington Post
- Los Angeles Times
- San Francisco Chronicle
- San Francisco Examiner
- The Mercury News
- East Bay Times
- The San Diego Union-Tribune
- The Orange County Register
- The Press-Enterprise
- Pasadena Star-News
- Marin Independent Journal
- Press-Telegram
- Monterey Herald
- The Economist
- The Guardian
- USA Today
- The Boston Globe
- Chicago Tribune

PressReader coverage varies by library and by title. The access summary is deliberately based on what a library's page advertises, not on the assumption that every PressReader title is available at every library.

## Other online resources

The access summary lists only non-newspaper resources that a library card helps access, in two groups:

- **Resources that normally cost money:** products with a standalone consumer or institutional subscription.
- **Library-only services:** platforms that are only usable through a library card or library-provided service.

The classification is defined in [`src/config/services.js`](src/config/services.js). Availability is per card and changes over time. The options page shows the union of everything your selected cards unlock, with counts when more than one card provides the same resource. This catalog is informational; the extension's redirect behavior is focused on newspaper paywalls.

## Reporting an issue

Use **Report** from the popup, the settings page, or the paywall card. The report form can prefill:

- A broken paywall detection
- An incorrect or expired library access page
- A missing library-provided resource
- A library system that should be added, including its online-resource pages
- A newspaper site that is not recognized
- Anything else, including feature requests

The form opens a prefilled GitHub issue form for review; nothing is submitted automatically. The extension page is intentionally limited to **choose type → review context → open GitHub**; the GitHub template collects the remaining details and enforces its own required fields. Templates live in [`.github/ISSUE_TEMPLATE`](.github/ISSUE_TEMPLATE). Reports are public, so the form warns against including card numbers, PINs, passwords, or other personal information.

## How access is chosen

Each library entry has access points such as:

- A direct New York Times or Wall Street Journal redemption page.
- A PressReader portal.
- A NewsBank collection for a local paper.
- A general e-resources page when the library has a database but no stable deep link.

When a paywall is detected, the router:

1. Finds the newspaper from the current hostname.
2. Looks through the selected cards in your priority order.
3. Prefers `direct` links, then `portal` links, then `search` pages.
4. Deduplicates identical URLs shared by branch libraries.
5. Redirects only when there is a matching access point. A general fallback is offered in the popup, but is not auto-redirected.

## Privacy and permissions

- **storage**: saves your library selections and preferences.
- **activeTab**: lets the popup read the current tab's URL after you open it.
- **Host access**: limited to the newspaper domains in the catalog. The extension does not run on other sites.

The extension does not collect analytics, browsing history, account credentials, or card numbers. Library selections stay in the browser's extension storage.

## Development

```bash
npm test
npm run build
```

- `npm test` runs unit tests for the catalog, routing, and paywall scoring.
- `npm run build` creates `dist/chrome` and `dist/firefox` from `src`.
- The manifest content-script matches and host permissions are generated from the newspaper catalog, so adding a newspaper domain does not require editing the manifests by hand.

GitHub Actions runs the tests, builds both browser variants, and uploads a Chrome ZIP and a Firefox XPI. The workflow is in [`.github/workflows/build.yml`](.github/workflows/build.yml). Pushing a tag matching `v*` runs [`.github/workflows/release.yml`](.github/workflows/release.yml), which creates a GitHub Release with directly downloadable Chrome ZIP and Firefox XPI assets.

## Configuration

The extension is intentionally data-driven. Libraries, newspaper domains, access pages, paywall clues, and non-newspaper resource classifications live in editable config files:

- [`src/config/libraries.js`](src/config/libraries.js)
- [`src/config/newspapers.js`](src/config/newspapers.js)
- [`src/config/services.js`](src/config/services.js)

See [docs/CONFIGURATION.md](docs/CONFIGURATION.md) for the schema and examples.

## Limitations

- Library access pages and redemption links change often. The links were checked against library websites in December 2026, but a library may change providers without notice.
- Some library subscriptions provide database replicas or archives rather than the newspaper's own website. The interface labels those routes accordingly.
- A library login is still required. The extension only takes you to the front door.
- Detection is heuristic. If a newspaper changes its paywall markup, add a selector or phrase to that newspaper's `paywall` config.
- This project is not affiliated with any library, newspaper, PressReader, NewsBank, ProQuest, or OverDrive/Libby.
