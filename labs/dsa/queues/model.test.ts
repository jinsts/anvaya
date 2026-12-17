import { describe, expect, it } from 'vitest';
import {
  LESSON_CAPACITY,
  LESSON_OPS,
  READINGS,
  cellOf,
  contents,
  createRing,
  dequeue,
  drainByShifting,
  enqueue,
  front,
  growInIndexOrder,
  queueRun,
  runQueue,
  type QueueOp,
} from './model';
import { queuesExample } from './example';

const lesson = runQueue(LESSON_OPS, LESSON_CAPACITY);

describe('a queue that shifts', () => {
  it('moves every later value on each dequeue from the front', () => {
    expect(drainByShifting(READINGS)).toEqual({
      dequeued: [12, 24, 36, 48],
      moved: [3, 2, 1, 0],
    });
  });

  it('moves n(n − 1)/2 values to drain n, where the ring moves none', () => {
    for (const n of [1, 2, 8, 64]) {
      const values = Array.from({ length: n }, (_, i) => i);
      const { moved } = drainByShifting(values);
      expect(moved.reduce((a, b) => a + b, 0)).toBe((n * (n - 1)) / 2);
      const ring = runQueue(
        [...values, ...values.map((): QueueOp => 'dequeue')],
        n,
      );
      expect(ring.ring.copies).toBe(0);
      expect(ring.dequeued).toEqual(values);
    }
  });
});

describe('a ring buffer', () => {
  it('fills from cell 0 with the front at head 0', () => {
    expect(lesson.steps.slice(0, 3).map((step) => step.ring.buffer)).toEqual([
      [12, null, null, null],
      [12, 24, null, null],
      [12, 24, 36, null],
    ]);
    expect(lesson.steps[2]!.ring.head).toBe(0);
    expect(LESSON_OPS.slice(0, 3)).toEqual(READINGS.slice(0, 3));
  });

  it('dequeues from head, clears the cell and moves head forward', () => {
    const [first, second] = lesson.steps.slice(3, 5);
    expect(first).toMatchObject({ value: 12, cell: 0 });
    expect(second).toMatchObject({ value: 24, cell: 1 });
    expect(second!.ring.buffer).toEqual([null, null, 36, null]);
    expect(second!.ring.head).toBe(2);
  });

  it('wraps the back from the last cell to cell 0', () => {
    const [at3, at0, at1] = lesson.steps.slice(5, 8);
    expect([at3!.cell, at0!.cell, at1!.cell]).toEqual([3, 0, 1]);
    expect(at0!.ring.buffer).toEqual([60, null, 36, 48]);
    expect(at1!.ring.buffer).toEqual([60, 72, 36, 48]);
    expect(contents(at1!.ring)).toEqual([36, 48, 60, 72]);
    expect(at1!.ring.head).toBe(2);
  });

  it('doubles a full ring in queue order, front first, with head reset to 0', () => {
    const grown = lesson.steps.at(-1)!;
    expect(grown).toMatchObject({ value: 84, cell: 4, grew: true, copied: 4 });
    expect(grown.ring.buffer).toEqual([36, 48, 60, 72, 84, null, null, null]);
    expect(grown.ring.head).toBe(0);
    expect(contents(grown.ring)).toEqual([36, 48, 60, 72, 84]);
  });

  it('loses the wrapped values if the copy keeps index order and head', () => {
    const full = lesson.steps[7]!.ring;
    const wrong = growInIndexOrder(full);
    expect(wrong.buffer).toEqual([60, 72, 36, 48, null, null, null, null]);
    expect(wrong.head).toBe(2);
    expect(contents(wrong)).toEqual([36, 48, null, null]);
  });

  it('cannot tell full from empty by head and back alone', () => {
    const full = lesson.steps[7]!.ring;
    const empty = runQueue([1, 'dequeue', 2, 'dequeue'], 2).ring;
    // The next free cell, (head + size) mod capacity, equals head in both.
    expect(cellOf(full, full.size)).toBe(full.head);
    expect(cellOf(empty, empty.size)).toBe(empty.head);
    expect([full.size, empty.size]).toEqual([4, 0]);
  });

  it('keeps first-in, first-out order and bounded capacity across wraps and growth', () => {
    // Seeded random operations against a plain array that shifts.
    let seed = 7;
    // Park–Miller generator: exact in double precision.
    const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    for (let trial = 0; trial < 200; trial++) {
      const ops: QueueOp[] = [];
      const reference: number[] = [];
      const expected: number[] = [];
      for (let i = 0; i < 40; i++) {
        if (reference.length > 0 && random() < 0.45) {
          ops.push('dequeue');
          expected.push(reference.shift()!);
        } else {
          ops.push(i);
          reference.push(i);
        }
      }
      const capacity = 1 + (trial % 5);
      const run = runQueue(ops, capacity);
      expect(run.dequeued).toEqual(expected);
      const largest = Math.max(...run.steps.map((step) => step.ring.size));
      expect(run.ring.buffer.length).toBeLessThanOrEqual(
        Math.max(capacity, 2 * largest),
      );
      expect(contents(run.ring)).toEqual(reference);
    }
  });

  it('peeks at the front and refuses to dequeue or peek an empty ring', () => {
    const one = enqueue(createRing(2), 5).ring;
    expect(front(one)).toBe(5);
    expect(() => front(createRing(2))).toThrow(/underflow/);
    expect(() => dequeue(createRing(3))).toThrow(RangeError);
    expect(() => runQueue([1, 'dequeue', 'dequeue'], 2)).toThrow(/underflow/);
  });

  it('refuses a capacity that is not a positive integer', () => {
    for (const capacity of [0, -2, 2.5, Number.NaN, Number.POSITIVE_INFINITY])
      expect(() => createRing(capacity)).toThrow(RangeError);
  });

  it('never mutates the ring it is given', () => {
    const ring = enqueue(createRing(1), 3).ring;
    const snapshot = structuredClone(ring);
    enqueue(ring, 4);
    dequeue(ring);
    expect(ring).toEqual(snapshot);
  });
});

describe('queueRun, the lab contract', () => {
  it('returns the dequeued values and the final layout, leaving the input unchanged', () => {
    const ops = Object.freeze([...LESSON_OPS]);
    expect(queueRun(ops, LESSON_CAPACITY)).toEqual({
      dequeued: [12, 24],
      buffer: [36, 48, 60, 72, 84, null, null, null],
      head: 0,
      copies: 4,
    });
    expect(ops).toEqual(LESSON_OPS);
  });
});

describe('the lesson output', () => {
  it('prints the lesson example exactly', () => {
    expect(queuesExample()).toBe(
      [
        'drain [12, 24, 36, 48] by shifting: 6 moves; by a ring: 0',
        'enqueue 12, enqueue 24, enqueue 36, dequeue → 12, dequeue → 24, enqueue 48, enqueue 60: [60, ·, 36, 48], head 2',
        'enqueue 72, enqueue 84: [36, 48, 60, 72, 84, ·, ·, ·], head 0, 4 copies',
        'copied in index order instead: front to back [36, 48, ·, ·]',
      ].join('\n'),
    );
  });
});
