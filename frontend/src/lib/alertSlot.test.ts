/** Run with: npm test */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createAlertSlot } from './alertSlot.ts';

/** A scheduler whose answers arrive when told to, and what is still due to fire. */
function phone() {
  const due = new Set<string>();
  const answers: (() => void)[] = [];
  let n = 0;
  return {
    due,
    schedule: () =>
      new Promise<string>((resolve) => {
        const id = `a${++n}`;
        due.add(id);
        answers.push(() => resolve(id));
      }),
    async answer() {
      answers.splice(0).forEach((f) => f());
      await new Promise((r) => setTimeout(r));
    },
    cancel: (id: string) => void due.delete(id),
  };
}

test('+15 tapped quickly leaves one alert, the last', async () => {
  const p = phone();
  const slot = createAlertSlot(p.cancel);
  for (let i = 0; i < 4; i++) void slot.set(p.schedule);
  await p.answer();
  assert.deepEqual([...p.due], ['a4']);
});

test('skipped before the phone has answered, nothing is left to fire', async () => {
  const p = phone();
  const slot = createAlertSlot(p.cancel);
  void slot.set(p.schedule);
  void slot.set(p.schedule);
  slot.clear();
  await p.answer();
  assert.deepEqual([...p.due], []);
});

test('one at a time: the next replaces it, and clear drops it', async () => {
  const p = phone();
  const slot = createAlertSlot(p.cancel);
  void slot.set(p.schedule);
  await p.answer();
  void slot.set(p.schedule);
  await p.answer();
  assert.deepEqual([...p.due], ['a2']);
  slot.clear();
  assert.deepEqual([...p.due], []);
});
