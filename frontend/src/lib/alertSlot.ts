/**
 * Holds at most one scheduled alert.
 *
 * Scheduling answers with the alert's id a moment later. Asked again before it
 * had (two taps on the Lock Screen card are applied in one go), the first alert
 * had no id to be cancelled by yet and was left behind: "Rest complete" for a
 * rest already skipped. So each answer is checked against what has been asked
 * since, and an alert nobody wants any more is cancelled once its id is known.
 *
 * Pure, with what it needs passed in, so `node --test` covers it. See
 * alertSlot.test.ts.
 */
export function createAlertSlot(cancel: (id: string) => Promise<void> | void) {
  let latest = 0;
  let held: string | null = null;

  const clear = (): void => {
    latest += 1;
    if (held !== null) void cancel(held);
    held = null;
  };

  return {
    /** Drops the alert there is, or the one on its way. */
    clear,
    /** Puts another in its place. `schedule` answers null when it set none. */
    async set(schedule: () => Promise<string | null>): Promise<void> {
      clear();
      const mine = latest;
      const id = await schedule();
      if (id === null) return;
      if (mine === latest) held = id;
      else void cancel(id);
    },
  };
}
