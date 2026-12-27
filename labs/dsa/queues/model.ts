/**
 * A first-in, first-out queue in a ring buffer, and the shifting queue it
 * replaces.
 *
 * Assumptions: unit-cost reads, writes and copies. The ring keeps `head`, the
 * index of the front value, and `size`, the number of values. Enqueue writes
 * at (head + size) mod capacity, so the back wraps from the last cell to cell
 * 0. Dequeue reads buffer[head], clears that cell and moves head forward one
 * cell, wrapping the same way. An enqueue onto a full ring first doubles the
 * capacity, copying the values in queue order, front first, to the start of
 * the new buffer and setting head to 0; `copies` counts them. The model never
 * shrinks. It is a counting model, not how a JavaScript engine stores arrays.
 */
import { removeAt } from '../arrays/operations';

export type QueueOp = number | 'dequeue';

export interface Ring {
  readonly buffer: readonly (number | null)[];
  readonly head: number;
  readonly size: number;
  readonly copies: number;
}

/** The running example: the arrays lesson's readings, then two more. */
export const READINGS = [12, 24, 36, 48] as const;
export const LESSON_OPS: readonly QueueOp[] = [
  12,
  24,
  36,
  'dequeue',
  'dequeue',
  48,
  60,
  72,
  84,
];
export const LESSON_CAPACITY = 4;

function checkCapacity(capacity: number): void {
  if (!Number.isInteger(capacity) || capacity < 1)
    throw new RangeError('Capacity must be a positive integer');
}

export function createRing(capacity: number): Ring {
  checkCapacity(capacity);
  return {
    buffer: Array<number | null>(capacity).fill(null),
    head: 0,
    size: 0,
    copies: 0,
  };
}

/** The cell the k-th value from the front occupies. */
export function cellOf(ring: Ring, k: number): number {
  return (ring.head + k) % ring.buffer.length;
}

/** The values from front to back. */
export function contents(ring: Ring): (number | null)[] {
  return Array.from(
    { length: ring.size },
    (_, k) => ring.buffer[cellOf(ring, k)]!,
  );
}

/** Double the capacity, copying the values front first to cells 0, 1, … */
function grow(ring: Ring): Ring {
  const buffer = Array<number | null>(2 * ring.buffer.length).fill(null);
  for (let k = 0; k < ring.size; k++) buffer[k] = ring.buffer[cellOf(ring, k)]!;
  return { buffer, head: 0, size: ring.size, copies: ring.copies + ring.size };
}

/**
 * The mistake the lesson warns about: copy the cells in index order into the
 * same positions of a doubled buffer and keep head. Values that had wrapped
 * to the start now sit behind the back of the queue.
 */
export function growInIndexOrder(ring: Ring): Ring {
  const buffer = Array<number | null>(2 * ring.buffer.length).fill(null);
  ring.buffer.forEach((value, i) => (buffer[i] = value));
  return {
    buffer,
    head: ring.head,
    size: ring.size,
    copies: ring.copies + ring.size,
  };
}

export function enqueue(
  ring: Ring,
  value: number,
): { ring: Ring; grew: boolean } {
  const grew = ring.size === ring.buffer.length;
  const next = grew ? grow(ring) : ring;
  const buffer = [...next.buffer];
  buffer[cellOf(next, next.size)] = value;
  return { ring: { ...next, buffer, size: next.size + 1 }, grew };
}

export function front(ring: Ring): number {
  if (ring.size === 0)
    throw new RangeError('Queue underflow: the queue is empty');
  return ring.buffer[ring.head]!;
}

export function dequeue(ring: Ring): { ring: Ring; value: number } {
  const value = front(ring);
  const buffer = [...ring.buffer];
  buffer[ring.head] = null;
  return {
    ring: {
      buffer,
      head: (ring.head + 1) % buffer.length,
      size: ring.size - 1,
      copies: ring.copies,
    },
    value,
  };
}

export interface QueueStep {
  readonly op: QueueOp;
  /** The value enqueued or dequeued. */
  readonly value: number;
  /** The cell written by an enqueue or cleared by a dequeue. */
  readonly cell: number;
  readonly ring: Ring;
  readonly grew: boolean;
  /** Copies made by this step's growth, zero without one. */
  readonly copied: number;
}

export interface QueueRun {
  readonly dequeued: number[];
  readonly ring: Ring;
  readonly steps: QueueStep[];
}

/** Apply `ops` in order to an empty ring, recording every step. */
export function runQueue(ops: readonly QueueOp[], capacity: number): QueueRun {
  let ring = createRing(capacity);
  const dequeued: number[] = [];
  const steps: QueueStep[] = [];
  for (const op of ops) {
    const before = ring.copies;
    if (op === 'dequeue') {
      const cell = ring.head;
      const result = dequeue(ring);
      ring = result.ring;
      dequeued.push(result.value);
      steps.push({
        op,
        value: result.value,
        cell,
        ring,
        grew: false,
        copied: 0,
      });
    } else {
      const result = enqueue(ring, op);
      ring = result.ring;
      const cell = cellOf(ring, ring.size - 1);
      steps.push({
        op,
        value: op,
        cell,
        ring,
        grew: result.grew,
        copied: ring.copies - before,
      });
    }
  }
  return { dequeued, ring, steps };
}

/** The lab's contract: what was dequeued, and the ring's final layout. */
export function queueRun(
  ops: readonly QueueOp[],
  capacity: number,
): {
  dequeued: number[];
  buffer: (number | null)[];
  head: number;
  copies: number;
} {
  const { dequeued, ring } = runQueue(ops, capacity);
  return {
    dequeued,
    buffer: [...ring.buffer],
    head: ring.head,
    copies: ring.copies,
  };
}

/**
 * The queue the ring replaces: a dense array that dequeues by removing index
 * 0 with the arrays lab's `removeAt`, which shifts every later value left.
 * Returns the values moved by each dequeue, in order.
 */
export function drainByShifting(values: readonly number[]): {
  dequeued: number[];
  moved: number[];
} {
  const queue = [...values];
  const dequeued: number[] = [];
  const moved: number[] = [];
  while (queue.length > 0) {
    moved.push(queue.length - 1);
    dequeued.push(removeAt(queue, 0));
  }
  return { dequeued, moved };
}
