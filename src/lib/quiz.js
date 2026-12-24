import { firstBn, shuffle, wordRegex } from './words.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];

function distractors(w, words, k, label) {
  /* A word sharing a synonym with the answer could also be correct, so it is not offered. */
  const mine = [w.w, ...w.syn];
  const far = words.filter((x) => x.i !== w.i && !mine.some((t) => t === x.w || x.syn.includes(t)));
  const samePos = far.filter((x) => x.p === w.p);
  /* Different words can share a Bangla meaning, so keep only options that read differently. */
  const out = new Set();
  for (const x of shuffle(samePos.length < k + 6 ? far : samePos)) {
    if (out.size === k) break;
    if (label(x) !== label(w)) out.add(label(x));
  }
  return [...out];
}

function makeQuestion(w, words) {
  let type = pick(['def', 'bn', 'cloze']);
  let sentence = null;
  if (type === 'cloze') {
    const fits = w.s.filter(([, text]) => wordRegex(w.w, 'i').test(text));
    if (fits.length) sentence = pick(fits)[1]; else type = 'def';
  }
  const label = type === 'bn' ? firstBn : (x) => x.w;
  const opts = [{ t: label(w), ok: true }, ...distractors(w, words, 3, label).map((t) => ({ t, ok: false }))];
  const prompt = type === 'def' ? w.en : type === 'bn' ? w.w : sentence.replace(wordRegex(w.w, 'i'), '_____');
  return { i: w.i, type, prompt, opts: shuffle(opts) };
}

export function makeQuiz(pool, words, n) {
  const qs = shuffle(pool).slice(0, n).map((w) => makeQuestion(w, words));
  return { qs, pos: 0, score: 0, sel: -1, missed: [], done: false };
}
