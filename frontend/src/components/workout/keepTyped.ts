/**
 * Reading the stored workout again while someone is typing in it.
 *
 * The workout screen does so whenever the app comes back to the foreground or
 * the screen regains focus. What it read then replaced what the fields held:
 * "102." is stored as 102, so the point was gone and the 5 typed next made it
 * 1025.
 *
 * Pure, so `node --test` covers it. See keepTyped.test.ts.
 */
import { inputToKg, type Unit, weightText } from '../../domain/units.ts';

type SetLike = { id: string; weight: string };
type ExerciseLike<S extends SetLike> = { id: string; sets: S[] };

/**
 * `stored`, with each weight left written as it is `shown` where the two are
 * one number. Both are in `unit`; after a unit switch there is nothing to keep,
 * so don't call it then.
 */
export function keepTyped<S extends SetLike, E extends ExerciseLike<S>>(
  stored: E[],
  shown: readonly E[],
  unit: Unit,
): E[] {
  const typed = new Map(shown.flatMap((e) => e.sets.map((s) => [s.id, s.weight] as const)));
  return stored.map((e) => ({
    ...e,
    sets: e.sets.map((s) => {
      const was = typed.get(s.id);
      const same = was !== undefined && weightText(inputToKg(was, unit), unit) === s.weight;
      return same ? { ...s, weight: was } : s;
    }),
  }));
}
