import assert from 'node:assert/strict';
import test from 'node:test';
import { balance } from './columns.js';

const items = Array.from({ length: 600 }, (_, n) => 1 + ((n * 7) % 8) / 10);
const same = (x) => x;

test('columns end within one item of each other', () => {
  for (const count of [1, 2, 3]) {
    const heights = balance(items, count, same).map((c) => c.reduce((a, b) => a + b, 0));
    assert.ok(Math.max(...heights) - Math.min(...heights) <= Math.max(...items) + 1e-9);
  }
});
test('loading more keeps earlier items in place', () => {
  const all = balance(items, 3, same);
  balance(items.slice(0, 60), 3, same).forEach((c, n) => assert.deepEqual(all[n].slice(0, c.length), c));
});
