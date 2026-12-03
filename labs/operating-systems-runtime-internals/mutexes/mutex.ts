// A mutex built on a futex word, with three states, in the style OSTEP
// chapter 28 describes for glibc: one integer says whether the lock is held
// and whether anyone may be waiting, so the uncontended paths never enter
// the kernel.
//
//   0  unlocked
//   1  locked, no waiter
//   2  locked, and a thread may be waiting in the kernel
//
// lock:   if the word is 0, set it to 1 with one atomic compare-and-swap
//         (fast path). Otherwise set it to 2 and call futex wait, which
//         sleeps while the word is still 2 (slow path).
// unlock: set the word to 0. If it was 2, call futex wake for one waiter
//         (slow path); if it was 1, no system call (fast path).
// A woken thread sets the word to 2, because it cannot tell whether others
// still wait, and takes the lock. Assumptions: a woken thread runs before
// any other thread touches the lock, waiters wake in the order they slept
// (futex itself promises no order), and spinning before sleeping is left
// out. The values 0, 1 and 2 are this model's; real libraries choose their
// own encodings.

export type Event = { thread: string; op: 'lock' | 'unlock' };

export interface MutexState {
  word: 0 | 1 | 2;
  holder: string | null;
  /** Threads asleep in futex wait, longest-waiting first. */
  waiting: string[];
  futexWaits: number;
  futexWakes: number;
  /** Lock and unlock calls that needed no system call. */
  fastPaths: number;
}

export type Path =
  | 'fast lock'
  | 'slow lock: futex wait'
  | 'fast unlock'
  | 'slow unlock: futex wake'
  | 'slow unlock: futex wake, then the woken thread takes it';

export interface Trace {
  event: Event;
  path: Path;
  after: MutexState;
}

export function trace(events: Event[]): Trace[] {
  const s: MutexState = {
    word: 0,
    holder: null,
    waiting: [],
    futexWaits: 0,
    futexWakes: 0,
    fastPaths: 0,
  };
  const out: Trace[] = [];
  for (const event of events) {
    const { thread, op } = event;
    if (typeof thread !== 'string' || thread === '')
      throw new RangeError('An event needs a thread name');
    if (s.waiting.includes(thread))
      throw new RangeError(`${thread} is asleep and cannot act`);
    let path: Path;
    if (op === 'lock') {
      if (s.holder === thread)
        throw new RangeError(`${thread} already holds the mutex`);
      if (s.word === 0) {
        s.word = 1;
        s.holder = thread;
        s.fastPaths++;
        path = 'fast lock';
      } else {
        s.word = 2;
        s.waiting.push(thread);
        s.futexWaits++;
        path = 'slow lock: futex wait';
      }
    } else if (op === 'unlock') {
      if (s.holder !== thread)
        throw new RangeError(`${thread} does not hold the mutex`);
      if (s.word === 1) {
        s.word = 0;
        s.holder = null;
        s.fastPaths++;
        path = 'fast unlock';
      } else {
        s.futexWakes++;
        const woken = s.waiting.shift();
        if (woken) {
          // The woken thread marks the word 2 and owns the lock.
          s.word = 2;
          s.holder = woken;
          path = 'slow unlock: futex wake, then the woken thread takes it';
        } else {
          s.word = 0;
          s.holder = null;
          path = 'slow unlock: futex wake';
        }
      }
    } else {
      throw new TypeError(`Unknown op ${String(op)}`);
    }
    out.push({ event, path, after: { ...s, waiting: [...s.waiting] } });
  }
  return out;
}

export function run(events: Event[]): MutexState {
  const t = trace(events);
  return t.length
    ? t.at(-1)!.after
    : {
        word: 0,
        holder: null,
        waiting: [],
        futexWaits: 0,
        futexWakes: 0,
        fastPaths: 0,
      };
}

const e = (thread: string, op: Event['op']): Event => ({ thread, op });

/** The lesson's example: A alone, then B and C arrive while A holds it. */
export const EXAMPLE: Event[] = [
  e('A', 'lock'),
  e('A', 'unlock'),
  e('A', 'lock'),
  e('B', 'lock'),
  e('C', 'lock'),
  e('A', 'unlock'),
  e('B', 'unlock'),
  e('C', 'unlock'),
];

export function mutexExample(): string {
  return [
    ...trace(EXAMPLE).map(
      (t) => `${t.event.thread} ${t.event.op}: ${t.path}; word ${t.after.word}`,
    ),
    (() => {
      const s = run(EXAMPLE);
      return `${s.fastPaths} fast paths, ${s.futexWaits} futex waits, ${s.futexWakes} futex wakes`;
    })(),
  ].join('\n');
}
