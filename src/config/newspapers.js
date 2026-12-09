/*
 * Newspaper catalog
 * -----------------
 * Add a newspaper here when you want the extension to recognize its site.
 *
 * id         Stable identifier. Library access entries refer to it through
 *            their `provider` field.
 * hostnames  Domains that belong to the newspaper. Subdomains match too.
 * providers  Access methods that can unlock this newspaper. `pressreader`
 *            means the library's PressReader subscription is a useful route.
 * paywall    Optional site-specific clues. They are added to the generic
 *            paywall heuristics in shared/paywall-heuristics.js.
 */
(function (root, factory) {
  const value = factory();
  if (typeof module === 'object' && module.exports) module.exports = value;
  else root.LibraryAccessNewspapers = value;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  return [
    {
      id: 'nyt',
      name: 'The New York Times',
      shortName: 'New York Times',
      hostnames: ['nytimes.com'],
      providers: ['nyt', 'pressreader'],
      paywall: {
        selectors: ['#gateway-content', '[data-testid="inline-message"]'],
        textPatterns: [
          'subscribe to continue reading',
          'already a subscriber',
          'log in to continue reading'
        ]
      }
    },
    {
      id: 'wsj',
      name: 'The Wall Street Journal',
      shortName: 'Wall Street Journal',
      hostnames: ['wsj.com'],
      providers: ['wsj'],
      paywall: {
        selectors: ['[class*="wsj-paywall"]'],
        textPatterns: [
          'continue reading your article with a wsj subscription',
          'already a subscriber'
        ]
      }
    },
    {
      id: 'wapo',
      name: 'The Washington Post',
      shortName: 'Washington Post',
      hostnames: ['washingtonpost.com'],
      providers: ['wapo', 'pressreader'],
      paywall: {
        textPatterns: ['subscribe to continue reading', 'already a subscriber']
      }
    },
    {
      id: 'latimes',
      name: 'Los Angeles Times',
      shortName: 'LA Times',
      hostnames: ['latimes.com'],
      providers: ['latimes', 'pressreader'],
      paywall: {
        selectors: ['[data-testid="meter-paywall"]'],
        textPatterns: ['subscribe to continue reading', 'already a subscriber']
      }
    },
    {
      id: 'sfchronicle',
      name: 'San Francisco Chronicle',
      shortName: 'SF Chronicle',
      hostnames: ['sfchronicle.com'],
      providers: ['sfchronicle', 'pressreader'],
      paywall: {
        textPatterns: ['subscribe to read more', 'already a subscriber']
      }
    },
    {
      id: 'sfexaminer',
      name: 'San Francisco Examiner',
      shortName: 'SF Examiner',
      hostnames: ['sfexaminer.com'],
      providers: ['pressreader']
    },
    {
      id: 'mercurynews',
      name: 'The Mercury News',
      shortName: 'Mercury News',
      hostnames: ['mercurynews.com'],
      providers: ['mercurynews', 'pressreader']
    },
    {
      id: 'eastbaytimes',
      name: 'East Bay Times',
      shortName: 'East Bay Times',
      hostnames: ['eastbaytimes.com'],
      providers: ['eastbaytimes', 'pressreader']
    },
    {
      id: 'sdut',
      name: 'The San Diego Union-Tribune',
      shortName: 'Union-Tribune',
      hostnames: ['sandiegouniontribune.com'],
      providers: ['sdut', 'pressreader'],
      paywall: {
        textPatterns: ['subscribe to continue reading', 'already a subscriber']
      }
    },
    {
      id: 'ocregister',
      name: 'The Orange County Register',
      shortName: 'OC Register',
      hostnames: ['ocregister.com'],
      providers: ['ocregister', 'pressreader']
    },
    {
      id: 'pressenterprise',
      name: 'The Press-Enterprise',
      shortName: 'Press-Enterprise',
      hostnames: ['pressenterprise.com'],
      providers: ['pressenterprise', 'pressreader']
    },
    {
      id: 'pasadenastarnews',
      name: 'Pasadena Star-News',
      shortName: 'Pasadena Star-News',
      hostnames: ['pasadenastarnews.com'],
      providers: ['pasadenastarnews', 'pressreader']
    },
    {
      id: 'marinij',
      name: 'Marin Independent Journal',
      shortName: 'Marin IJ',
      hostnames: ['marinij.com'],
      providers: ['marinij', 'pressreader']
    },
    {
      id: 'presstelegram',
      name: 'Press-Telegram',
      shortName: 'Press-Telegram',
      hostnames: ['presstelegram.com'],
      providers: ['presstelegram', 'pressreader']
    },
    {
      id: 'montereyherald',
      name: 'Monterey Herald',
      shortName: 'Monterey Herald',
      hostnames: ['montereyherald.com'],
      providers: ['montereyherald', 'pressreader']
    },
    {
      id: 'economist',
      name: 'The Economist',
      shortName: 'Economist',
      hostnames: ['economist.com'],
      providers: ['pressreader']
    },
    {
      id: 'guardian',
      name: 'The Guardian',
      shortName: 'Guardian',
      hostnames: ['theguardian.com'],
      providers: ['pressreader']
    },
    {
      id: 'usatoday',
      name: 'USA Today',
      shortName: 'USA Today',
      hostnames: ['usatoday.com'],
      providers: ['pressreader']
    },
    {
      id: 'bostonglobe',
      name: 'The Boston Globe',
      shortName: 'Boston Globe',
      hostnames: ['bostonglobe.com'],
      providers: ['pressreader']
    },
    {
      id: 'chicagotribune',
      name: 'Chicago Tribune',
      shortName: 'Chicago Tribune',
      hostnames: ['chicagotribune.com'],
      providers: ['pressreader']
    }
  ];
});
