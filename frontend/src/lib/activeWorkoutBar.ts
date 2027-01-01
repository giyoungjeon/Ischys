/**
 * The running workout that the tabs offer to go back to. Kept outside the
 * screens: the tab bar's accessory shows it on every tab, and the system draws
 * that twice, once for each size.
 */
import { useSyncExternalStore } from 'react';

import type { WorkoutListItem } from '../api/types';
import { listWorkouts } from '../api/workouts';
import { onProfileSwitch } from './activeProfile';

let active: WorkoutListItem | null = null;
let asked = 0;
const listeners = new Set<() => void>();

const set = (next: WorkoutListItem | null) => {
  active = next;
  listeners.forEach((l) => l());
};

// The question under way was put to the profile before; its answer is dropped.
onProfileSwitch(() => {
  asked++;
  set(null);
});

/** Reads it again. A failure keeps what was known; an answer overtaken by a later question is dropped. */
export async function refreshActiveWorkout(): Promise<void> {
  const mine = ++asked;
  const found = await listWorkouts({ status: 'active', limit: 1 }).catch(() => null);
  if (!found || mine !== asked) return;
  set(found[0] ?? null);
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export const useActiveWorkoutBar = (): WorkoutListItem | null => useSyncExternalStore(subscribe, () => active, () => active);
