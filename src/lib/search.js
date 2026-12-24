/* Word search. Results are ranked, and matches count only from the start of a word, so "aid" does not find "paid".
   Definitions are a fallback: they would otherwise bury the word being looked for. */
const LETTERS = '\\p{L}\\p{M}\\p{N}';
const clean = (s) => s.normalize('NFC').toLowerCase();
const split = (s) => clean(s).match(new RegExp(`[${LETTERS}]+`, 'gu')) || [];
const plain = (s) => split(s).join(' ');

const indexed = new WeakMap();
function indexOf(w) {
  let x = indexed.get(w);
  if (!x) {
    const near = [...w.syn, ...w.bn.split(/[;,]/)].map(plain);
    x = { word: plain(w.w), near, wordTokens: split(w.w), nearTokens: near.flatMap((s) => s.split(' ')), enTokens: split(w.en) };
    indexed.set(w, x);
  }
  return x;
}

/* Lower is better, Infinity is no match. */
function rank(w, terms, meanings) {
  const x = indexOf(w);
  const q = terms.join(' ');
  const all = (tokens) => terms.every((t) => tokens.some((k) => k.startsWith(t)));
  if (x.word === q) return 0;
  if (x.word.startsWith(q)) return 1;
  if (all(x.wordTokens)) return 2;
  if (q.length < 2) return Infinity; // one letter: only words that start with it
  if (x.near.includes(q)) return 3;
  if (all([...x.wordTokens, ...x.nearTokens])) return 4;
  if (q.length > 2 && x.word.includes(q)) return 5;
  return meanings && all([...x.wordTokens, ...x.nearTokens, ...x.enTokens]) ? 6 : Infinity;
}

function ranked(words, score) {
  return words.map((w) => [score(w), w]).filter(([s]) => s < Infinity).sort((a, b) => a[0] - b[0]).map(([, w]) => w);
}

/* policies -> policy, increasing -> increas(e) */
function base(t) {
  if (t.length < 5) return t;
  return t.replace(/ies$/, 'y').replace(/(?:ing|ed|es|s)$/, '');
}

/* Number of single-letter edits between two words, counting a swap of neighbours as one. */
function edits(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

/* `terms` is what to highlight. `close` means nothing matched and these are spelling suggestions. */
export function searchWords(words, query) {
  const terms = split(query);
  if (!terms.length) return { list: query.trim() ? [] : words, terms, close: false };
  const bases = terms.map(base);
  for (const [t, meanings] of [[terms, false], [bases, false], [terms, true], [bases, true]]) {
    const list = ranked(words, (w) => rank(w, t, meanings));
    if (list.length) return { list, terms: t, close: false };
  }
  const q = terms.join(' ');
  const limit = q.length < 4 ? 0 : q.length < 7 ? 1 : 2;
  const distance = new Map(words.map((w) => {
    const x = indexOf(w);
    return [w, Math.min(edits(q, x.word), Math.min(...x.near.map((s) => edits(q, s))) + 0.5)]; // the word itself wins a tie
  }));
  const nearest = Math.floor(Math.min(...distance.values()));
  const list = nearest > limit ? [] : ranked(words, (w) => (distance.get(w) < nearest + 1 ? distance.get(w) : Infinity));
  return { list, terms: [], close: list.length > 0 };
}

/* Splits text into [part, matched] pairs. Bangla is marked by whole words, since cutting a word breaks its joined letters. */
export function highlight(text, terms, anywhere = false) {
  const s = text.normalize('NFC');
  if (!terms.length) return [[s, false]];
  const alts = [...terms].sort((a, b) => b.length - a.length).map((t) => (/\p{Script=Bengali}/u.test(t) ? `${t}[${LETTERS}]*` : t)).join('|');
  const parts = s.split(new RegExp(`(?<![${LETTERS}])(${alts})`, 'giu'));
  if (parts.length === 1 && anywhere) return s.split(new RegExp(`(${alts})`, 'giu')).map((p, i) => [p, i % 2 === 1]);
  return parts.map((p, i) => [p, i % 2 === 1]);
}
