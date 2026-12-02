// A counting semaphore, and a reader-writer lock under two policies.
//
// Semaphore, as POSIX defines it and OSTEP chapter 31 builds it: a count of
// permits. wait takes a permit if one is left and otherwise blocks; post
// returns a permit, or hands it straight to the longest-blocked thread.
// Assumptions: blocked threads wake in the order they blocked (POSIX leaves
// the order to the scheduling policy), and any thread may post; a semaphore,
// unlike a mutex, has no owner.
//
// Reader-writer lock: any number of readers may hold it together, or one
// writer alone. Under "prefer readers" a new reader joins current readers
// even while a writer waits, so a writer can starve; under "prefer writers"
// a new reader waits behind a waiting writer. Waiters are granted in arrival
// order within these rules.

export type Event = { thread: string; op: 'wait' | 'post' };

export interface SemState {
  /** Threads that got a permit, in order. */
  proceeded: string[];
  /** Threads blocked at the end, longest-waiting first. */
  waiting: string[];
  value: number;
}

export function semaphore(events: Event[], permits: number): SemState {
  if (!Number.isInteger(permits) || permits < 0)
    throw new RangeError(`Permits ${permits} is not a whole number from 0`);
  let value = permits;
  const proceeded: string[] = [];
  const waiting: string[] = [];
  for (const e of events) {
    if (typeof e.thread !== 'string' || e.thread === '')
      throw new RangeError('An event needs a thread name');
    if (waiting.includes(e.thread))
      throw new RangeError(`${e.thread} is blocked and cannot act`);
    if (e.op === 'wait') {
      if (value > 0) {
        value--;
        proceeded.push(e.thread);
      } else waiting.push(e.thread);
    } else if (e.op === 'post') {
      const next = waiting.shift();
      if (next === undefined) value++;
      else proceeded.push(next);
    } else {
      throw new TypeError(`Unknown op ${String((e as { op: unknown }).op)}`);
    }
  }
  return { proceeded, waiting, value };
}

export type RwEvent = { thread: string; op: 'read' | 'write' | 'release' };
export type Policy = 'prefer readers' | 'prefer writers';

export interface RwStep {
  event: RwEvent;
  /** Threads granted the lock by this event, in order. */
  granted: string[];
  readers: string[];
  writer: string | null;
  queued: string[];
}

export function rwlock(events: RwEvent[], policy: Policy): RwStep[] {
  const readers: string[] = [];
  let writer: string | null = null;
  const queue: { thread: string; kind: 'read' | 'write' }[] = [];
  const out: RwStep[] = [];
  const writerWaiting = () => queue.some((q) => q.kind === 'write');
  const canRead = () =>
    writer === null && (policy === 'prefer readers' || !writerWaiting());
  for (const event of events) {
    const granted: string[] = [];
    const { thread, op } = event;
    if (queue.some((q) => q.thread === thread))
      throw new RangeError(`${thread} is waiting and cannot act`);
    if (op === 'read') {
      if (readers.includes(thread) || writer === thread)
        throw new RangeError(`${thread} already holds the lock`);
      if (canRead()) {
        readers.push(thread);
        granted.push(thread);
      } else queue.push({ thread, kind: 'read' });
    } else if (op === 'write') {
      if (readers.includes(thread) || writer === thread)
        throw new RangeError(`${thread} already holds the lock`);
      if (writer === null && readers.length === 0) {
        writer = thread;
        granted.push(thread);
      } else queue.push({ thread, kind: 'write' });
    } else if (op === 'release') {
      if (writer === thread) writer = null;
      else if (readers.includes(thread))
        readers.splice(readers.indexOf(thread), 1);
      else throw new RangeError(`${thread} does not hold the lock`);
      // Grant waiters in arrival order while the rules allow.
      while (queue.length) {
        const head = queue[0]!;
        if (head.kind === 'write') {
          if (writer !== null || readers.length) break;
          writer = head.thread;
        } else {
          if (writer !== null) break;
          readers.push(head.thread);
        }
        queue.shift();
        granted.push(head.thread);
        if (head.kind === 'write') break;
      }
    } else {
      throw new TypeError(`Unknown op ${String(op)}`);
    }
    out.push({
      event,
      granted,
      readers: [...readers],
      writer,
      queued: queue.map((q) => q.thread),
    });
  }
  return out;
}

const r = (thread: string): RwEvent => ({ thread, op: 'read' });
const w = (thread: string): RwEvent => ({ thread, op: 'write' });
const rel = (thread: string): RwEvent => ({ thread, op: 'release' });

/** Two readers hold the lock, a writer arrives, then another reader. */
export const RW_EXAMPLE: RwEvent[] = [
  r('R1'),
  r('R2'),
  w('W'),
  r('R3'),
  rel('R1'),
  rel('R2'),
];

/** A pool of two connections shared by three workers. */
export const SEM_EXAMPLE: Event[] = [
  { thread: 'A', op: 'wait' },
  { thread: 'B', op: 'wait' },
  { thread: 'C', op: 'wait' },
  { thread: 'A', op: 'post' },
  { thread: 'B', op: 'post' },
];

export function semaphoreExample(): string {
  const s = semaphore(SEM_EXAMPLE, 2);
  const when = (policy: Policy) => {
    const steps = rwlock(RW_EXAMPLE, policy);
    const end = steps.at(-1)!;
    const at = steps.findIndex((x) => x.granted.includes('W'));
    return `${policy}: ${
      at < 0
        ? `W still waiting after all ${steps.length} events; ${end.readers.join(', ')} reading`
        : `W granted at event ${at + 1}; ${end.queued.join(', ') || 'nobody'} waiting`
    }`;
  };
  return [
    `semaphore of 2: proceeded ${s.proceeded.join(', ')}; waiting ${s.waiting.join(', ') || 'none'}; value ${s.value}`,
    when('prefer readers'),
    when('prefer writers'),
  ].join('\n');
}
