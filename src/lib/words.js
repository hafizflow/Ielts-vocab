const POS = { n: 'noun', v: 'verb', adj: 'adjective', adv: 'adverb', prep: 'preposition', conj: 'conjunction', phr: 'phrase', det: 'determiner' };

export const STATUS = {
  all: { name: 'All statuses', icon: 'layers' },
  n: { name: 'New', icon: 'circle-dashed' },
  l: { name: 'Learning', icon: 'clock' },
  k: { name: 'Known', icon: 'circle-check' },
};

export const statusOf = (progress, w) => progress[w.key] || 'n';
/* The local calendar day, as YYYY-MM-DD. */
export function dayStamp(d = new Date()) {
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
}
export const changedToday = (words, progress, days) => words.filter((w) => progress[w.key] && days[w.key] === dayStamp());
export const plural = (n, s) => `${n} ${s}${n === 1 ? '' : 's'}`;
export const posLabel = (p) => p.split(/[,/]\s*/).map((x) => POS[x.trim()] || x.trim()).join(' / ');
export const firstBn = (w) => w.bn.split(/[;,]/)[0].trim();

export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function countStatuses(words, progress) {
  const c = { all: words.length, k: 0, l: 0, n: 0 };
  words.forEach((w) => { c[statusOf(progress, w)]++; });
  return c;
}

export const filterWords = (words, status, progress) => words.filter((w) => status === 'all' || statusOf(progress, w) === status);

/* Matches a word and its inflections (assume, assumed, assuming) by trimming the ending. */
export function wordRegex(word, flags) {
  const s = word.toLowerCase();
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&');
  if (/\s/.test(s)) return new RegExp(`\\b${esc(s)}\\b`, flags);
  let stem = s;
  if (stem.length > 3 && stem.endsWith('y')) stem = stem.slice(0, -1);
  if (stem.length > 6) stem = stem.slice(0, -2);
  else if (stem.length > 4) stem = stem.slice(0, -1);
  return new RegExp(`\\b${esc(stem)}[a-z]*`, flags);
}
