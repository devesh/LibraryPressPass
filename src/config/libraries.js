/*
 * Library catalog
 * ---------------
 * Each card is one library. `access` is an ordered list of newspaper access
 * points for that card. Add a library by copying an entry and changing the
 * values; the options page and router pick it up automatically.
 *
 * access[].provider  A newspaper id from config/newspapers.js, or
 *                    "pressreader" for the PressReader portal.
 * access[].url       Where the browser should send the reader.
 * access[].kind      "direct"  -> authenticated content / redemption page
 *                    "portal"  -> database landing page (for example PressReader)
 *                    "search"  -> general e-resource page to search manually
 */
(function (root, factory) {
  const value = factory();
  if (typeof module === 'object' && module.exports) module.exports = value;
  else root.LibraryAccessLibraries = value;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  return [
    {
      id: 'pasadena',
      name: 'Pasadena Public Library',
      shortName: 'Pasadena',
      location: 'Pasadena, CA',
      eResourcesUrl: 'https://www.cityofpasadena.net/library/research/',
      extras: ['Libby magazines', 'hoopla', 'Consumer Reports', 'Kanopy', 'Freegal', 'Palace Project', 'ComicsPlus', 'LOTE4Kids', 'myfilmfriend'],
      access: [
        {
          provider: 'pressreader',
                    url: 'https://www-pressreader-com.pasadena.idm.oclc.org/catalog',
          kind: 'portal'
        },
        {
          provider: 'pasadenastarnews',
                    url: 'https://infoweb-newsbank-com.pasadena.idm.oclc.org/home',
          kind: 'direct'
        }
      ]
    },
    {
      id: 'japan-foundation',
      name: 'Japan Foundation Library',
      shortName: 'Japan Foundation',
      location: 'Los Angeles, CA',
      eResourcesUrl: 'https://www.la.jpf.go.jp/libby',
      extras: ['Libby digital library'],
      access: []
    },
    {
      id: 'palos-verdes',
      name: 'Palos Verdes Library District',
      shortName: 'Palos Verdes',
      location: 'Palos Verdes, CA',
      eResourcesUrl: 'https://www.pvld.org/databases',
      extras: ['ProQuest historical newspapers', 'Consumer Reports', 'Mango Languages', 'Kanopy', 'hoopla', 'JSTOR', 'Morningstar', 'Value Line', 'Tutor.com', 'ComicsPlus', 'Ancestry Library', 'Libby'],
      access: [
        {
          provider: 'nyt',
                    url: 'https://www.pvld.org/nytimes',
          kind: 'portal'
        },
        {
          provider: 'pressreader',
                    url: 'https://www.pvld.org/pressreader',
          kind: 'portal'
        }
      ]
    },
    {
      id: 'sfpl',
      name: 'San Francisco Public Library',
      shortName: 'SF Public Library',
      location: 'San Francisco, CA',
      eResourcesUrl: 'https://sfpl.org/research-learn/elibrary/emagazines-enews',
      extras: ['ProQuest news', 'Rosetta Stone', 'Mango Languages', 'LinkedIn Learning', 'Consumer Reports', 'Flipster', 'hoopla'],
      access: [
        {
          provider: 'nyt',
                    url: 'https://ezproxy.sfpl.org/login/nyt',
          kind: 'direct'
        },
        {
          provider: 'wsj',
                    url: 'https://ezproxy.sfpl.org/login?url=https://partner.wsj.com/p/1148200010/enter-redemption-code/P43606U85WE7',
          kind: 'direct'
        },
        {
          provider: 'pressreader',
                    url: 'https://ezproxy.sfpl.org/login?url=https://pressreader.com',
          kind: 'portal'
        },
        {
          provider: 'sfchronicle',
          label: 'SF Chronicle (NewsBank)',
          url: 'https://ezproxy.sfpl.org/login?url=https://infoweb.newsbank.com/apps/news/browse-pub?p=WORLDNEWS&t=pubname%3ASFC-EEDT%21San%2BFrancisco%2BChronicle%2B%2528CA%2529&action=browse',
          kind: 'direct'
        },
        {
          provider: 'mercurynews',
          label: 'Mercury News (NewsBank)',
          url: 'https://ezproxy.sfpl.org/login?url=https://infoweb.newsbank.com/apps/news/browse-pub?p=WORLDNEWS&t=pubname%3ASJMN-EEDT%21Mercury%2BNews%252C%2BThe%2B%2528San%2BJose%252C%2BCA%2529&action=browse',
          kind: 'direct'
        },
        {
          provider: 'eastbaytimes',
          label: 'East Bay Times (NewsBank)',
          url: 'https://ezproxy.sfpl.org/login?url=https://infoweb.newsbank.com/apps/news/browse-pub?p=WORLDNEWS&t=pubname%3ACAEBT-EEDT%21East%2BBay%2BTimes%2B%2528CA%2529&action=browse',
          kind: 'direct'
        },
        {
          provider: 'marinij',
          label: 'Marin IJ (NewsBank)',
          url: 'https://ezproxy.sfpl.org/login?url=https://infoweb.newsbank.com/apps/news/browse-pub?p=WORLDNEWS&t=pubname%3AMIJN-EEDT%21Marin%2BIndependent%2BJournal%2B%2528San%2BRafael%252C%2BCA%2529&action=browse',
          kind: 'direct'
        }
      ]
    },
    {
      id: 'lapl',
      name: 'Los Angeles Public Library',
      shortName: 'LA Public Library',
      location: 'Los Angeles, CA',
      eResourcesUrl: 'https://www.lapl.org/digital-library/newspapers-magazines',
      extras: ['Mango Languages', 'LinkedIn Learning', 'Coursera', 'Kanopy', 'hoopla', 'Libby'],
      access: [
        {
          provider: 'nyt',
                    url: 'https://login.lapl.idm.oclc.org/login?url=https://ezmyaccount.nytimes.com/group-pass',
          kind: 'direct'
        },
        {
          provider: 'wsj',
                    url: 'https://login.lapl.idm.oclc.org/login?url=https://partner.wsj.com/p/1148200010/enter-redemption-code/P243PJRHHM6A',
          kind: 'direct'
        },
        {
          provider: 'wapo',
                    url: 'https://www.lapl.org/digital-library/washington-post',
          kind: 'portal'
        },
        {
          provider: 'pressreader',
                    url: 'https://www.lapl.org/digital-library/pressreader',
          kind: 'portal'
        }
      ]
    },
    {
      id: 'long-beach',
      name: 'Long Beach Public Library',
      shortName: 'Long Beach',
      location: 'Long Beach, CA',
      eResourcesUrl: 'https://longbeach.gov/library/digital-resources/',
      extras: ['Consumer Reports', 'LinkedIn Learning', 'Mango Languages', 'Kanopy', 'hoopla', 'Udemy', 'Creativebug', 'LearningExpress', 'Brainfuse', 'Ancestry Library', 'Libby'],
      access: [
        {
          provider: 'nyt',
                    url: 'https://nytimes.com/subscription/redeem?campaignId=8JXJX&gift_code=98e471d27ef41b3b',
          kind: 'direct'
        },
        {
          provider: 'pressreader',
                    url: 'https://www.pressreader.com/catalog',
          kind: 'portal'
        },
        {
          provider: 'presstelegram',
          label: 'Press-Telegram (NewsBank)',
          url: 'https://infoweb.newsbank.com/apps/news/user/librarycard/LongBeachPublicLibrary?destination=browse-multi%3Fp%3DNewsBank%26t%3Dfavorite%253ALBPBLBPT%2521Long%2520Beach%2520Press-Telegram%2520Collection',
          kind: 'direct'
        }
      ]
    },
    {
      id: 'contra-costa',
      name: 'Contra Costa County Library',
      shortName: 'Contra Costa',
      location: 'Contra Costa County, CA',
      eResourcesUrl: 'https://ccclib.org/resources-types/newspapers/',
      extras: ['NewsBank local papers', 'Consumer Reports', 'NYT Cooking', 'LinkedIn Learning'],
      access: [
        {
          provider: 'nyt',
                    url: 'https://login.ccclez.idm.oclc.org/login?url=https://ezmyaccount.nytimes.com/group-pass',
          kind: 'direct'
        },
        {
          provider: 'wsj',
                    url: 'https://login.ccclez.idm.oclc.org/login?url=https://partner.wsj.com/p/1148200010/enter-redemption-code/P12936XIIVDN',
          kind: 'direct'
        },
        {
          provider: 'wapo',
                    url: 'https://www.washingtonpost.com/subscribe/signin/special-offers/?s_oe=SPECIALOFFER_CONTRACOSTACOUNTYLIBRARY',
          kind: 'direct'
        },
        {
          provider: 'pressreader',
                    url: 'https://login.ccclez.idm.oclc.org/login?url=https://www.pressreader.com',
          kind: 'portal'
        },
        {
          provider: 'eastbaytimes',
          label: 'East Bay Times (NewsBank)',
          url: 'https://login.ccclez.idm.oclc.org/login?url=https://infoweb.newsbank.com/apps/news/browse-pub?p=AWNB&t=pubname%3ACAEBT-EEDT!East%2BBay%2BTimes%2B%2528CA%2529',
          kind: 'direct'
        },
        {
          provider: 'mercurynews',
          label: 'Mercury News (NewsBank)',
          url: 'https://login.ccclez.idm.oclc.org/login?url=https://infoweb-newsbank-com.ccclez.idm.oclc.org/apps/news/browse-multi?p=AWNB&t=favorite%3AMNWESSJM%21San%2520Jose%2520Mercury%2520News%2520Collection&action=browse',
          kind: 'direct'
        },
        {
          provider: 'sfchronicle',
          label: 'SF Chronicle (NewsBank)',
          url: 'https://login.ccclez.idm.oclc.org/login?url=https://infoweb.newsbank.com/apps/news/browse-multi?p=AWNB&t=favorite%3ASFCWSSFC%21San%20Francisco%20Chronicle%20Collection',
          kind: 'direct'
        }
      ]
    },
    {
      id: 'monterey-public',
      name: 'Monterey Public Library',
      shortName: 'Monterey',
      location: 'Monterey, CA',
      eResourcesUrl: 'https://monterey.gov/library/library_services/eresources.php',
      extras: ['Monterey Herald obituary index', 'Libby', 'Palace Project', 'Ancestry Library', 'Tutor.com', 'Rosetta Stone'],
      access: [
        {
          provider: 'nyt',
                    url: 'https://monterey.gov/monterey_public_library/library_services/new_york_times.php',
          kind: 'portal'
        }
      ]
    },
    {
      id: 'monterey-county',
      name: 'Monterey County Free Libraries',
      shortName: 'Monterey County',
      location: 'Monterey County, CA',
      eResourcesUrl: 'https://www.countyofmonterey.gov/government/departments-i-z/library/books-more/online-resources/online-resources-list',
      extras: ['Consumer Reports'],
      access: [
        {
          provider: 'nyt',
                    url: 'https://www.countyofmonterey.gov/government/departments-i-z/library/books-more/online-resources/online-resources-list',
          kind: 'search'
        }
      ]
    },
    {
      id: 'oceanside',
      name: 'Oceanside Public Library',
      shortName: 'Oceanside',
      location: 'Oceanside, CA',
      eResourcesUrl: 'https://www.oceansidelibrary.org/browse/learning-and-research/databases',
      extras: ['California Digital Newspaper Collection'],
      access: []
    },
    {
      id: 'national-city',
      name: 'National City Public Library',
      shortName: 'National City',
      location: 'National City, CA',
      eResourcesUrl: 'https://www.nationalcityca.gov/government/library/electronic-resources',
      extras: ['New York Times (in-library)', 'Newspaper Source', 'Rosetta Stone'],
      access: [
        {
          provider: 'sdut',
          label: 'San Diego Union-Tribune',
          url: 'https://access.medianewsgroup.com/d/national-city',
          kind: 'direct'
        }
      ]
    },
    {
      id: 'san-diego-county',
      name: 'San Diego County Library',
      shortName: 'San Diego County',
      location: 'San Diego County, CA',
      eResourcesUrl: 'https://www.sdcl.org/resources/magazines-newspapers/',
      extras: ['Libby magazines', 'Rosetta Stone', 'LinkedIn Learning', 'Morningstar', 'Palace Project'],
      access: [
        {
          provider: 'nyt',
                    url: 'https://nytimes.com/subscription/redeem/all-access?campaignId=89K8L&gift_code=45adbc3e1457c837',
          kind: 'direct'
        },
        {
          provider: 'pressreader',
                    url: 'https://www.sdcl.org/resource/pressreader/',
          kind: 'portal'
        },
        {
          provider: 'sdut',
          label: 'San Diego Union-Tribune',
          url: 'https://infoweb.newsbank.com/signin/SanDiegoCountyLibrary/NEWSBANK',
          kind: 'direct'
        }
      ]
    },
    {
      id: 'santa-clara-county',
      name: 'Santa Clara County Library District',
      shortName: 'Santa Clara County',
      location: 'Cupertino & Los Altos, CA',
      eResourcesUrl: 'https://sccld.org/magazines-news/',
      extras: [
        'LinkedIn Learning',
        'Mango Languages',
        'Creativebug',
        "O'Reilly Learning",
        'LearningExpress',
        'Brainfuse HelpNow',
        'JobNow',
        'VetNow'
      ],
      access: [
        {
          provider: 'nyt',
                    url: 'https://sccld.org/nyt-online/',
          kind: 'portal'
        },
        {
          provider: 'wsj',
                    url: 'https://sccld.org/magazines-news/',
          kind: 'portal'
        },
        {
          provider: 'wapo',
                    url: 'https://sccld.org/magazines-news/',
          kind: 'portal'
        }
      ]
    },
    {
      id: 'santa-monica',
      name: 'Santa Monica Public Library',
      shortName: 'Santa Monica',
      location: 'Santa Monica, CA',
      eResourcesUrl: 'https://www.santamonica.gov/library-databases',
      extras: ['ProQuest newspapers', 'Mango Languages', 'LinkedIn Learning', 'Brainfuse HelpNow'],
      access: [
        {
          provider: 'nyt',
                    url: 'https://www.nytimes.com/subscription/redeem?campaignId=8JXJX&gift_code=98e471d27ef41b3b',
          kind: 'direct'
        },
        {
          provider: 'pressreader',
                    url: 'https://www.pressreader.com/catalog',
          kind: 'portal'
        }
      ]
    },
    {
      id: 'irvine',
      name: 'Irvine Public Library',
      shortName: 'Irvine',
      location: 'Irvine, CA',
      eResourcesUrl: 'https://cityofirvine.gov/irvine-public-library/digital-library',
      extras: ['ProQuest', 'Libby', 'Ancestry Library', 'Tutor.com', 'Palace Project'],
      access: [
        {
          provider: 'ocregister',
          label: 'Orange County Register (NewsBank)',
          url: 'https://infoweb.newsbank.com/apps/news/user/librarycard/HeritageParkRegionalLibrary?destination=browse-multi%3Fp%3DAWNB%26t%3Dfavorite%253AOCRBBOCR%2521Orange%252520County%252520Register%252520Collection%26action%3Dbrowse',
          kind: 'direct'
        }
      ]
    },
    {
      id: 'berkeley',
      name: 'Berkeley Public Library',
      shortName: 'Berkeley',
      location: 'Berkeley, CA',
      eResourcesUrl: 'https://www.berkeleypubliclibrary.org/enewspapers-magazines-comics',
      extras: ['Mango Languages', 'Consumer Reports'],
      access: [
        {
          provider: 'nyt',
                    url: 'https://services.berkeleypubliclibrary.org/nytimes_access.php',
          kind: 'direct'
        },
        {
          provider: 'wsj',
                    url: 'https://services.berkeleypubliclibrary.org/wsj_access.php',
          kind: 'direct'
        },
        {
          provider: 'wapo',
                    url: 'https://www.washingtonpost.com/subscribe/signin/special-offers?s_oe=SPECIALOFFER_BERKELEYPL',
          kind: 'direct'
        },
        {
          provider: 'sfchronicle',
                    url: 'https://www.berkeleypubliclibrary.org/enewspapers-magazines-comics',
          kind: 'search'
        }
      ]
    },
    {
      id: 'oakland',
      name: 'Oakland Public Library',
      shortName: 'Oakland',
      location: 'Oakland, CA',
      eResourcesUrl: 'https://oaklandlibrary.org/resources-types/newspapers/',
      extras: ['Libby', 'Kanopy'],
      access: [
        {
          provider: 'nyt',
                    url: 'https://oaklandlibrary.org/nytimes',
          kind: 'portal'
        },
        {
          provider: 'wsj',
                    url: 'https://partner.wsj.com/p/1148200010/enter-redemption-code/P4286TEHHRR4',
          kind: 'direct'
        },
        {
          provider: 'sfchronicle',
          label: 'SF Chronicle (NewsBank)',
          url: 'https://opl.idm.oclc.org/login?url=https://infoweb.newsbank.com/apps/news/browse-multi?p=AWNB&t=favorite%3ASFCWSSFC%21San%2520Francisco%2520Chronicle%2520Collection&action=browse',
          kind: 'direct'
        }
      ]
    },
    {
      id: 'mountain-view',
      name: 'Mountain View Public Library',
      shortName: 'Mountain View',
      location: 'Mountain View, CA',
      eResourcesUrl: 'https://library.mountainview.gov/borrow/magazines-newspapers',
      extras: ['LinkedIn Learning', 'Consumer Reports'],
      access: [
        {
          provider: 'nyt',
                    url: 'https://library.mountainview.gov/borrow/magazines-newspapers/new-york-times-online',
          kind: 'portal'
        }
      ]
    },
    {
      id: 'sunnyvale',
      name: 'Sunnyvale Public Library',
      shortName: 'Sunnyvale',
      location: 'Sunnyvale, CA',
      eResourcesUrl: 'https://www.library.sunnyvale.ca.gov/books-more/eresources-by-subject/newspapers-magazines',
      extras: ['LinkedIn Learning', 'Consumer Reports', 'Mango Languages'],
      access: [
        {
          provider: 'nyt',
                    url: 'https://www.library.sunnyvale.ca.gov/books-more/eresources-by-subject/newspapers-magazines',
          kind: 'search'
        }
      ]
    },
    {
      id: 'palo-alto',
      name: 'Palo Alto City Library',
      shortName: 'Palo Alto',
      location: 'Palo Alto, CA',
      eResourcesUrl: 'https://library.cityofpaloalto.org/browse-magazines-and-newspapers/',
      extras: ['Consumer Reports', 'Flipster', 'Libby'],
      access: [
        {
          provider: 'nyt',
                    url: 'https://pacl.idm.oclc.org/login/NYT',
          kind: 'direct'
        },
        {
          provider: 'wsj',
                    url: 'https://pacl.idm.oclc.org/login/wsj',
          kind: 'direct'
        },
        {
          provider: 'pressreader',
                    url: 'https://pacl.idm.oclc.org/login?url=https://www.pressreader.com/',
          kind: 'portal'
        }
      ]
    },
    {
      id: 'riverside',
      name: 'Riverside Public Library',
      shortName: 'Riverside',
      location: 'Riverside, CA',
      eResourcesUrl: 'https://riversideca.gov/library/library-services/online-resources',
      extras: ['LearningExpress', 'Pronunciator', 'Brainfuse', 'HomeworkCA', 'Cloud Library NewsStand', 'ProQuest', 'Alexander Street'],
      access: [
        {
          provider: 'nyt',
                    url: 'https://www.nytimes.com/subscription/redeem?campaignId=8JXJX&gift_code=98e471d27ef41b3b',
          kind: 'direct'
        },
        {
          provider: 'pressenterprise',
          label: 'Press-Enterprise (NewsBank)',
          url: 'https://infoweb.newsbank.com/apps/news/user/librarycard/RiversidePublic?destination=browse-multi%3Fp%3DNewsBank%26t%3Dfavorite%253APERBRENT%2521Press-Enterprise%2520Collection',
          kind: 'direct'
        }
      ]
    },
    {
      id: 'san-diego-public',
      name: 'San Diego Public Library',
      shortName: 'San Diego',
      location: 'San Diego, CA',
      eResourcesUrl: 'https://www.sandiego.gov/public-library/elibrary',
      extras: ['ProQuest newspapers', 'Rosetta Stone', 'Kanopy', 'JSTOR', 'Flipster', 'Brainfuse', 'Ancestry Library', 'Tutor.com'],
      access: [
        {
          provider: 'nyt',
                    url: 'https://sdpl.idm.oclc.org/login?url=https://ezmyaccount.nytimes.com/grouppass/redir',
          kind: 'direct'
        },
        {
          provider: 'sdut',
          label: 'San Diego Union-Tribune',
          url: 'https://infoweb-newsbank-com.sdpl.idm.oclc.org/apps/news/easy-search?p=NewsBank',
          kind: 'direct'
        }
      ]
    },
    {
      id: 'huntington-beach',
      name: 'Huntington Beach Public Library',
      shortName: 'Huntington Beach',
      location: 'Huntington Beach, CA',
      eResourcesUrl: 'https://hbpl.libguides.com/digital-library/home',
      extras: ['NewsBank', 'Consumer Reports', 'Kanopy', 'cloudLibrary'],
      access: [
        {
          provider: 'nyt',
                    url: 'https://hbpl.libguides.com/nyt',
          kind: 'portal'
        }
      ]
    },
    {
      id: 'marin-county',
      name: 'Marin County Free Library',
      shortName: 'Marin County',
      location: 'Marin County, CA',
      eResourcesUrl: 'https://marinlibrary.org/magazines/',
      extras: ['NewsBank', 'Consumer Reports', 'Flipster'],
      access: [
        {
          provider: 'nyt',
                    url: 'https://marinet.lib.ca.us/screens/resources_nyt.html',
          kind: 'portal'
        },
        {
          provider: 'wapo',
                    url: 'https://marinlibrary.org/washpost/',
          kind: 'portal'
        },
        {
          provider: 'sfchronicle',
          label: 'SF Chronicle (NewsBank)',
          url: 'https://infoweb.newsbank.com/apps/news/user/librarycard/MarinCountyMainLibrary?destination=browse-multi?p=NewsBank%26t=favorite%253ASFCWSSFC%2521San%2520Francisco%2520Chronicle%2520Collection',
          kind: 'direct'
        },
        {
          provider: 'marinij',
          label: 'Marin Independent Journal (NewsBank)',
          url: 'https://infoweb.newsbank.com/apps/news/user/librarycard/MarinCountyMainLibrary?destination=browse-multi%3Fp%3DAWNB%26t%3Dfavorite%253AMIJBMIJN%2521Marin%2BIndependent%2BJournal%2BCollection',
          kind: 'direct'
        }
      ]
    }
  ];
});
