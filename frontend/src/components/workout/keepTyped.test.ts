/** Run with: npm test */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { keepTyped } from './keepTyped.ts';

const one = (weight: string, done = false) => [{ id: 'e', sets: [{ id: 's', weight, done }] }];
const weightAfter = (shown: string, stored: string, unit: 'kg' | 'lb' = 'kg') =>
  keepTyped(one(stored), one(shown), unit)[0].sets[0].weight;

test('a half-typed number keeps its point, so the next digit goes behind it', () => {
  assert.equal(weightAfter('102.', '102'), '102.');
  assert.equal(weightAfter('102,', '102'), '102,');
  assert.equal(weightAfter('102.0', '102'), '102.0'); // on the way to 102.05
  assert.equal(weightAfter('225.', '225', 'lb'), '225.');
});

test('a weight changed elsewhere is shown', () => {
  assert.equal(weightAfter('102.', '105'), '105');
  assert.equal(weightAfter('', '105'), '105');
  assert.equal(weightAfter('105', ''), '');
});

test('everything but the typed weight comes from the store, new sets too', () => {
  const stored = one('102', true);
  stored[0].sets.push({ id: 'new', weight: '50', done: false });
  const [{ sets }] = keepTyped(stored, one('102.'), 'kg');
  assert.deepEqual(sets, [
    { id: 's', weight: '102.', done: true },
    { id: 'new', weight: '50', done: false },
  ]);
});
