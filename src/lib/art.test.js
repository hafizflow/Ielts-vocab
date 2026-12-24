import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ART, cardArt } from './art.js';

for (const [deck, pictures] of Object.entries(ART)) {
  test(`${deck} illustrations match vocabulary and use self-contained assets`, () => {
    const words = JSON.parse(readFileSync(new URL(`../data/${deck}.json`, import.meta.url)));
    const names = new Set(words.map(({ id, w }) => id || w));
    for (const name of names) assert.ok(cardArt(deck, name), name);
    for (const [word, file] of Object.entries(pictures)) {
      assert.ok(names.has(word), word);
      const bytes = readFileSync(new URL(`../../public/art/${file}`, import.meta.url));
      if (file.endsWith('.webp')) {
        assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', file);
        const credits = readFileSync(new URL('../../public/art/scenes/storyset/credits.txt', import.meta.url), 'utf8');
        assert.ok(credits.includes(file.split('/').pop() + '  https://storyset.com/illustration/'));
        continue;
      }
      const data = bytes.toString('utf8');
      if (file.endsWith('.svg')) {
        assert.match(data, /<svg\b/, file);
        assert.doesNotMatch(data, /<script|<image|href=["']https?:/i, file);
      } else {
        const animation = JSON.parse(data);
        assert.ok(animation.layers.length && animation.op > animation.ip, file);
        assert.ok(animation.assets.every((asset) => !asset.p), file);
      }
    }
  });
}

test('the preview includes original scenes and skips unmapped words', () => {
  assert.equal(cardArt('easy', 'computer'), 'laptop.json');
  assert.equal(cardArt('easy', 'chemical'), 'noto/test-tube.svg');
  assert.equal(cardArt('easy', 'overlap'), 'diagrams/overlap.svg');
  assert.equal(cardArt('gre', 'oscillate'), 'scenes/gre-oscillate.svg');
  assert.notEqual(cardArt('gre', 'strut'), cardArt('gre', 'strut#2'));
  assert.equal(cardArt('easy', 'whereas'), 'scenes/easy-whereas.svg');
  assert.equal(cardArt('easy', 'unknown-word'), undefined);
});

test('different vocabulary entries have distinct artwork', () => {
  const seen = new Map();
  for (const [deck, pictures] of Object.entries(ART)) {
    for (const [word, file] of Object.entries(pictures)) {
      const bytes = readFileSync(new URL(`../../public/art/${file}`, import.meta.url), 'base64');
      const entry = `${deck}/${word}`;
      assert.ok(!seen.has(bytes), `${entry} repeats the image for ${seen.get(bytes)}`);
      seen.set(bytes, entry);
    }
  }
});
