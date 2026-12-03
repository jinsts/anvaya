// Virtual threads on a few carrier threads, and what pinning does.
//
// Assumptions, from JEP 444: a virtual thread runs mounted on a carrier
// platform thread; when it blocks, for example in Thread.sleep, it unmounts
// and the carrier runs another virtual thread. In JDK 21 a virtual thread
// that blocks inside a synchronized block or method is pinned: it stays
// mounted and holds its carrier while it waits. Here each task is a list of
// steps, CPU work, a sleep, or a pinned sleep; ready threads take free
// carriers first come, first served (by when they became ready, then task
// order); a step runs to its end. Left out: time slicing, the scheduler's
// work stealing, and the carriers it adds to compensate for some blocking.

export type Step =
  { cpu: number } | { sleep: number } | { pinnedSleep: number };

export interface Outcome {
  /** Each task's finish time in ms. */
  finish: number[];
  /** Carrier time spent holding a pinned, sleeping thread. */
  pinnedMs: number;
}

export function schedule(tasks: Step[][], carriers: number): Outcome {
  if (!(Number.isInteger(carriers) && carriers >= 1))
    throw new RangeError('carriers must be a whole number of at least 1');
  const length = (s: Step) => {
    const v =
      'cpu' in s
        ? s.cpu
        : 'sleep' in s
          ? s.sleep
          : 'pinnedSleep' in s
            ? s.pinnedSleep
            : NaN;
    if (!(v >= 0)) throw new RangeError(`Invalid step ${JSON.stringify(s)}`);
    return v;
  };
  tasks.forEach((t) => t.forEach(length));
  const finish = tasks.map(() => 0);
  const step = tasks.map(() => -1);
  const busyUntil = tasks.map(() => -1); // mounted on a carrier until, or -1
  const wakeAt = tasks.map(() => -1); // unmounted, sleeping until, or -1
  const ready: { task: number; since: number }[] = [];
  let free = carriers;
  let pinnedMs = 0;
  let now = 0;
  // Moves a task to its next step. A mounted task keeps its carrier for
  // CPU work and pinned sleeps and gives it up to sleep or finish.
  const next = (task: number, mounted: boolean): void => {
    step[task]!++;
    const s = tasks[task]![step[task]!];
    if (!s) {
      finish[task] = now;
      if (mounted) free++;
      return;
    }
    if ('sleep' in s) {
      if (mounted) free++;
      if (s.sleep === 0) return next(task, false);
      wakeAt[task] = now + s.sleep;
      return;
    }
    if (!mounted) {
      step[task]!--;
      ready.push({ task, since: now });
      return;
    }
    const ms = 'cpu' in s ? s.cpu : s.pinnedSleep;
    if ('pinnedSleep' in s) pinnedMs += ms;
    if (ms === 0) return next(task, true);
    busyUntil[task] = now + ms;
  };
  tasks.forEach((_, task) => next(task, false));
  for (;;) {
    let changed = true;
    while (changed) {
      changed = false;
      tasks.forEach((_, task) => {
        if (busyUntil[task] === now) {
          busyUntil[task] = -1;
          changed = true;
          next(task, true);
        }
        if (wakeAt[task] === now) {
          wakeAt[task] = -1;
          changed = true;
          next(task, false);
        }
      });
      ready.sort((a, b) => a.since - b.since || a.task - b.task);
      while (free > 0 && ready.length) {
        const { task } = ready.shift()!;
        free--;
        changed = true;
        next(task, true);
      }
    }
    const times = [...busyUntil, ...wakeAt].filter((t) => t > now);
    if (!times.length) break;
    now = Math.min(...times);
  }
  return { finish, pinnedMs };
}

/** The recording's pinning case: eight 100 ms sleeps on two carriers. */
export function pinningExample(): string {
  const eight = (s: Step) => Array.from({ length: 8 }, () => [s]);
  const show = (label: string, o: Outcome) =>
    `${label}: last finishes at ${Math.max(...o.finish)} ms, ${o.pinnedMs} ms pinned`;
  return [
    show('sleep inside synchronized', schedule(eight({ pinnedSleep: 100 }), 2)),
    show('sleep with a ReentrantLock', schedule(eight({ sleep: 100 }), 2)),
  ].join('\n');
}
