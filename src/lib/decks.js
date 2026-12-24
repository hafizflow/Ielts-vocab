import easy from '../data/easy.json';
import gre from '../data/gre.json';
import { ART } from './art.js';

/* `prefix` goes on saved-progress keys, so a word in both decks is tracked separately. */
function makeDeck({ data, prefix, ...rest }) {
  const words = data.map((w, i) => ({ ...w, i, key: prefix + (w.id || w.w), art: ART[rest.id][w.w] }));
  return {
    ...rest,
    words,
    byWord: new Map(words.map((w) => [w.w.toLowerCase(), w.i])),
  };
}

export const DECKS = {
  easy: makeDeck({
    id: 'easy',
    data: easy,
    prefix: '',
    icon: 'library',
    title: 'Academic essentials',
    desc: 'Academic Word List, plus essay linking terms.',
  }),
  gre: makeDeck({
    id: 'gre',
    data: gre,
    prefix: 'gre:',
    icon: 'graduation-cap',
    title: 'Barrons GRE words',
    desc: 'The 333 high-frequency GRE words from Barron’s, in A–Z order.',
  }),
};
