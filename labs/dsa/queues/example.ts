import {
  LESSON_CAPACITY,
  LESSON_OPS,
  READINGS,
  contents,
  drainByShifting,
  growInIndexOrder,
  runQueue,
  type QueueOp,
} from './model';

// TypeScript 6 / Node 24. Each line comes from the tested model.
const cells = (buffer: readonly (number | null)[]) =>
  `[${buffer.map((value) => value ?? '·').join(', ')}]`;
const ops = (run: readonly QueueOp[], dequeued: readonly number[]) => {
  let next = 0;
  return run
    .map((op) =>
      op === 'dequeue' ? `dequeue → ${dequeued[next++]}` : `enqueue ${op}`,
    )
    .join(', ');
};

export function queuesExample(): string {
  const shifted = drainByShifting(READINGS);
  const wrapped = runQueue(LESSON_OPS.slice(0, 7), LESSON_CAPACITY);
  const full = runQueue(LESSON_OPS.slice(0, 8), LESSON_CAPACITY).ring;
  const grown = runQueue(LESSON_OPS, LESSON_CAPACITY);
  const wrong = growInIndexOrder(full);
  return [
    `drain [${READINGS.join(', ')}] by shifting: ${shifted.moved.reduce((a, b) => a + b, 0)} moves; by a ring: 0`,
    `${ops(LESSON_OPS.slice(0, 7), wrapped.dequeued)}: ${cells(wrapped.ring.buffer)}, head ${wrapped.ring.head}`,
    `enqueue 72, enqueue 84: ${cells(grown.ring.buffer)}, head ${grown.ring.head}, ${grown.ring.copies} copies`,
    `copied in index order instead: front to back ${cells(contents(wrong))}`,
  ].join('\n');
}
