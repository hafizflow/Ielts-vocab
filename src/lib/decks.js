/* What the home page needs to know about each deck. The word lists are large, so they load only when a deck opens.
   `count` and `samples` repeat facts from the list; decks.test.js checks that they agree.
   `prefix` goes on saved-progress keys, so a word in both decks is tracked separately. */
export const DECKS = {
  easy: {
    id: 'easy',
    prefix: '',
    icon: 'library',
    title: 'Academic essentials',
    desc: 'Academic Word List, plus essay linking terms.',
    count: 584,
    samples: ['analysis', 'approach', 'area'],
    data: () => import('../data/easy.json'),
  },
  gre: {
    id: 'gre',
    prefix: 'gre:',
    icon: 'graduation-cap',
    title: 'Barrons GRE words',
    desc: 'The 333 high-frequency GRE words from Barron’s, in A–Z order.',
    count: 333,
    samples: ['abate', 'aberrant', 'abeyance'],
    data: () => import('../data/gre.json'),
  },
};

/* The words of a deck that have a status, read from the progress keys alone. */
export function savedWords({ prefix }, progress) {
  const others = Object.values(DECKS).map((d) => d.prefix).filter((p) => p && p !== prefix);
  return Object.keys(progress)
    .filter((key) => key.startsWith(prefix) && !others.some((p) => key.startsWith(p)))
    .map((key) => ({ key, w: key.slice(prefix.length).replace(/#\d+$/, '') })); // "strut#2" is the second entry for strut
}

async function build({ data, ...deck }) {
  const [{ default: list }, { ART, cardArt }] = await Promise.all([data(), import('./art.js')]);
  const words = list.map((w, i) => ({ ...w, i, key: deck.prefix + (w.id || w.w), art: ART[deck.id][w.id || w.w], cardArt: cardArt(deck.id, w.id || w.w) }));
  return { ...deck, words, byWord: new Map(words.map((w) => [w.w.toLowerCase(), w.i])) };
}

/* Each deck loads once. A failed load is forgotten, so it can be tried again. */
const loading = {};
export function loadDeck(id) {
  loading[id] ??= build(DECKS[id]).catch((error) => { delete loading[id]; throw error; });
  return loading[id];
}
