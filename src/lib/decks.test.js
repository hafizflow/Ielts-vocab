import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DECKS, savedWords } from './decks.js';

/* The home page shows these without downloading the word lists, so they are written by hand in decks.js. */
for (const deck of Object.values(DECKS)) {
  test(`${deck.id}: count and samples match its word list`, () => {
    const words = JSON.parse(readFileSync(new URL(`../data/${deck.id}.json`, import.meta.url)));
    assert.equal(deck.count, words.length);
    assert.deepEqual(deck.samples, words.slice(0, 3).map((w) => w.w));
  });
}

test('saved progress is split by deck and keys turn back into words', () => {
  const progress = { analysis: 'k', document: 'l', 'gre:document': 'k', 'gre:strut#2': 'l' };
  assert.deepEqual(savedWords(DECKS.easy, progress).map((w) => w.w), ['analysis', 'document']);
  assert.deepEqual(savedWords(DECKS.gre, progress), [{ key: 'gre:document', w: 'document' }, { key: 'gre:strut#2', w: 'strut' }]);
});

test('index.html paints the same headlines as the app', () => {
  const read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8');
  const headline = read('../../index.html').match(/<h1>(.*?)<\/h1>/)?.[1];
  assert.ok(headline);
  assert.ok(read('../components/Home.jsx').includes(`<h1>${headline}</h1>`));
  for (const { id, title } of Object.values(DECKS)) assert.ok(read('../../index.html').includes(`'#${id}': '${title}'`), id);
});
