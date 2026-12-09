/*
 * Non-newspaper resource classification
 * -------------------------------------
 * Library `extras` are matched to these entries by label.
 *
 * category:
 *   "paid"    A commercial product that normally has a consumer or
 *             institutional subscription price.
 *   "library" A service that is only usable through a library card or a
 *             library-provided platform.
 */
(function (root, factory) {
  const value = factory();
  if (typeof module === 'object' && module.exports) module.exports = value;
  else root.LibraryAccessServices = value;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  return [
    { label: 'Alexander Street', category: 'library' },
    { label: 'Ancestry Library', category: 'library' },
    { label: 'Brainfuse', category: 'library' },
    { label: 'Brainfuse HelpNow', category: 'library' },
    { label: 'Cloud Library NewsStand', category: 'library' },
    { label: 'cloudLibrary', category: 'library' },
    { label: 'ComicsPlus', category: 'library' },
    { label: 'Consumer Reports', category: 'paid' },
    { label: 'Coursera', category: 'paid' },
    { label: 'Creativebug', category: 'paid' },
    { label: 'Flipster', category: 'library' },
    { label: 'Freegal', category: 'library' },
    { label: 'HomeworkCA', category: 'library' },
    { label: 'hoopla', category: 'library' },
    { label: 'JSTOR', category: 'library' },
    { label: 'JobNow', category: 'library' },
    { label: 'Kanopy', category: 'library' },
    { label: 'LearningExpress', category: 'library' },
    { label: 'Libby', category: 'library' },
    { label: 'Libby digital library', category: 'library' },
    { label: 'Libby magazines', category: 'library' },
    { label: 'LinkedIn Learning', category: 'paid' },
    { label: 'LOTE4Kids', category: 'library' },
    { label: 'Mango Languages', category: 'paid' },
    { label: 'Morningstar', category: 'paid' },
    { label: 'myfilmfriend', category: 'library' },
    { label: 'NewsBank', category: 'library' },
    { label: 'NewsBank local papers', category: 'library' },
    { label: 'Newspaper Source', category: 'library' },
    { label: 'NYT Cooking', category: 'paid' },
    { label: "O'Reilly Learning", category: 'paid' },
    { label: 'Palace Project', category: 'library' },
    { label: 'ProQuest', category: 'library' },
    { label: 'ProQuest historical newspapers', category: 'library' },
    { label: 'ProQuest news', category: 'library' },
    { label: 'ProQuest newspapers', category: 'library' },
    { label: 'Pronunciator', category: 'library' },
    { label: 'Rosetta Stone', category: 'paid' },
    { label: 'Tutor.com', category: 'library' },
    { label: 'Udemy', category: 'paid' },
    { label: 'Value Line', category: 'paid' },
    { label: 'VetNow', category: 'library' }
  ];
});
