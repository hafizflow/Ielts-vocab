import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { searchWords } from './search.js';

const load = (deck) => JSON.parse(readFileSync(new URL(`../data/${deck}.json`, import.meta.url)));
const easy = load('easy');
const gre = load('gre');
const find = (q, words = easy) => searchWords(words, q).list.map((w) => w.w);

test('the word itself always comes first', () => {
  for (const words of [easy, gre]) for (const { w } of words) assert.equal(find(w, words)[0].toLowerCase(), w.toLowerCase());
});
test('words that start with the letters come before other matches', () => {
  assert.deepEqual(find('stat').slice(0, 2).sort(), ['statistics', 'status']);
  assert.ok(find('a').every((w) => w.toLowerCase().startsWith('a')));
});
test('letters inside an unrelated word do not count', () => {
  for (const w of ['commission', 'credit', 'fee']) assert.ok(!find('aid').includes(w)); // "paid"
  assert.ok(!find('age').includes('benefit')); // "advantage"
});
test('Bangla meanings match, whichever way য় is encoded', () => {
  assert.equal(find('নিরাপত্তা')[0], 'security');
  assert.deepEqual(find('সহায়তা'.normalize('NFD')), find('সহায়তা'.normalize('NFC')));
});
test('definitions are used when nothing else matches, in any word order', () => {
  assert.ok(find('careful study').includes('analysis'));
  assert.deepEqual(find('study careful').sort(), find('careful study').sort());
});
test('other forms of a word are found', () => assert.equal(find('policies')[0], 'policy'));
test('a misspelling offers the closest words and says so', () => {
  const r = searchWords(easy, 'analisis');
  assert.equal(r.list[0].w, 'analysis');
  assert.equal(r.close, true);
  assert.equal(searchWords(easy, 'analysis').close, false);
  assert.ok(!find('goverment').includes('migration')); // "movement" is further away than "government"
  assert.deepEqual(searchWords([], 'word').list, []);
});
test('nonsense finds nothing and symbols do not break it', () => {
  for (const q of ['zzzz', '(', '.*', '[', '\\']) assert.deepEqual(find(q), []);
  assert.equal(find('   ').length, easy.length);
});
test('spaces and capitals make no difference', () => assert.deepEqual(find('  POLICY '), find('policy')));
