// A bounded blocking queue, the producer–consumer problem of OSTEP
// chapter 30, and why a woken thread must check its condition again.
//
// Assumptions for `run`: events arrive one at a time. A put on a full queue
// blocks the producer with its item; a take on an empty queue blocks the
// consumer. Blocked threads wait in the order they blocked. When a take frees
// a slot, the longest-waiting producer's item goes in at once; when a put
// finds a consumer waiting, the item goes straight to the longest-waiting
// consumer. This "hand-off" order is the model's choice, so that the outcome
// is decided by the events alone. Real condition variables follow Mesa
// semantics, which `mesa` shows: a signal only makes a waiter runnable, and
// another thread may run first.

export type Event =
  { thread: string; op: 'put'; item: string } | { thread: string; op: 'take' };

export interface Outcome {
  /** What completed, in order: "P put a" or "C took a". */
  completions: string[];
  /** Items in the queue at the end, oldest first. */
  queue: string[];
  /** Threads still blocked at the end, in the order they blocked. */
  blocked: string[];
}

export function run(events: Event[], capacity: number): Outcome {
  if (!Number.isInteger(capacity) || capacity < 1)
    throw new RangeError(`Capacity ${capacity} is not a positive whole number`);
  const queue: string[] = [];
  const producers: { thread: string; item: string }[] = [];
  const consumers: string[] = [];
  const completions: string[] = [];
  const blockedNames = () => [...producers.map((p) => p.thread), ...consumers];
  const order: string[] = [];
  for (const e of events) {
    if (typeof e.thread !== 'string' || e.thread === '')
      throw new RangeError('An event needs a thread name');
    if (blockedNames().includes(e.thread))
      throw new RangeError(`${e.thread} is blocked and cannot act`);
    if (e.op === 'put') {
      const waiting = consumers.shift();
      if (waiting !== undefined) {
        completions.push(
          `${e.thread} put ${e.item}`,
          `${waiting} took ${e.item}`,
        );
        order.splice(order.indexOf(waiting), 1);
      } else if (queue.length < capacity) {
        queue.push(e.item);
        completions.push(`${e.thread} put ${e.item}`);
      } else {
        producers.push({ thread: e.thread, item: e.item });
        order.push(e.thread);
      }
    } else if (e.op === 'take') {
      const item = queue.shift();
      if (item !== undefined) {
        completions.push(`${e.thread} took ${item}`);
        const waiting = producers.shift();
        if (waiting) {
          queue.push(waiting.item);
          completions.push(`${waiting.thread} put ${waiting.item}`);
          order.splice(order.indexOf(waiting.thread), 1);
        }
      } else {
        consumers.push(e.thread);
        order.push(e.thread);
      }
    } else {
      throw new TypeError(`Unknown op ${String((e as { op: unknown }).op)}`);
    }
  }
  return { completions, queue, blocked: order };
}

/**
 * Mesa semantics in one scenario: consumer C1 waits on an empty queue, the
 * producer puts an item and signals, consumer C2 takes the lock first and
 * takes the item, and only then does C1 run. With `if`, C1 takes from an
 * empty queue; with `while`, it checks again and waits.
 */
export function mesa(check: 'if' | 'while'): string[] {
  const queue: string[] = [];
  const steps: string[] = [];
  steps.push('C1 locks; the queue is empty, so C1 waits (releasing the lock)');
  queue.push('a');
  steps.push('P locks, puts a and signals not-empty: C1 becomes runnable');
  queue.shift();
  steps.push('C2 locks before C1 runs; the queue has a, so C2 takes it');
  if (check === 'if') {
    const item = queue.shift();
    steps.push(
      `C1 reacquires the lock and, having checked once, takes: ${item === undefined ? 'the queue is empty, an underflow' : item}`,
    );
  } else {
    steps.push(
      queue.length === 0
        ? 'C1 reacquires the lock, checks again, finds the queue empty and waits'
        : 'C1 reacquires the lock, checks again and takes',
    );
  }
  return steps;
}

const put = (thread: string, item: string): Event => ({
  thread,
  op: 'put',
  item,
});
const take = (thread: string): Event => ({ thread, op: 'take' });

/** The lesson's example: one slot, a producer that gets ahead. */
export const EXAMPLE: Event[] = [
  put('P', 'a'),
  put('P2', 'b'),
  take('C'),
  take('C'),
  take('C2'),
  put('P', 'c'),
];
export const EXAMPLE_CAPACITY = 1;

export function queueExample(): string {
  const out = run(EXAMPLE, EXAMPLE_CAPACITY);
  return [
    `completions: ${out.completions.join(', ')}`,
    `queue: [${out.queue.join(', ')}], blocked: [${out.blocked.join(', ')}]`,
    `with if: ${mesa('if').at(-1)}`,
    `with while: ${mesa('while').at(-1)}`,
  ].join('\n');
}

/** The state after each event, for the stepper and its table. */
export function steps(events: Event[], capacity: number) {
  return events.map((event, i) => {
    const before = run(events.slice(0, i), capacity);
    const after = run(events.slice(0, i + 1), capacity);
    return {
      event,
      completed: after.completions.slice(before.completions.length),
      queue: after.queue,
      blocked: after.blocked,
    };
  });
}

export function describeEvent(e: Event): string {
  return e.op === 'put' ? `${e.thread} puts ${e.item}` : `${e.thread} takes`;
}
