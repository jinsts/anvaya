// The lesson's animated scene: four reads as blocking calls and as one
// io_uring batch, with the tested model's times and order.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { EXAMPLE, blocking, ring } from './ring';

export const batch = ring([{ at: 0, ops: EXAMPLE }], 8);
export const calls = blocking(EXAMPLE);
const TAKES = new Map(EXAMPLE.map((o) => [o.id, o.takes]));
const LABEL: Record<string, string> = {
  log: 'log',
  cache: 'cch',
  config: 'cfg',
  index: 'idx',
};
const TONES = ['blue', 'violet', 'green', 'rose'] as const;

function draw(
  chapter: number,
  tick: number,
  syscalls: number,
  where: (id: string, i: number) => { deck: string; col: number },
) {
  const asBatch = chapter === 1;
  const decks: Deck[] = [
    {
      id: 'queue',
      x: 0,
      y: 0,
      cols: 4,
      label: asBatch ? 'Submission queue' : 'Still to ask for',
      tone: 'blue',
    },
    {
      id: 'kernel',
      x: 0,
      y: 2.9,
      cols: 4,
      label: 'In the kernel',
      tone: 'amber',
    },
    {
      id: 'done',
      x: 0,
      y: 5.8,
      cols: 4,
      label: asBatch ? 'Completion queue' : 'Returned',
      tone: 'green',
    },
  ];
  const blocks = EXAMPLE.map(({ id }, i): Block => {
    const spot = where(id, i);
    return {
      id,
      ...spot,
      label: LABEL[id]!,
      tone: TONES[i]!,
      state: spot.deck === 'kernel' ? 'active' : undefined,
    };
  });
  return { decks, blocks, stats: { tick, 'system calls': syscalls } };
}
/** Blocking calls: call number `n` is in the kernel, or all have returned. */
function one(n: number, text: string, ask?: Frame['ask']): Frame {
  const { finished } = blocking(EXAMPLE.slice(0, Math.max(n, 0)));
  return {
    chapter: 0,
    text,
    ask,
    ...draw(0, finished, Math.min(n + 1, EXAMPLE.length), (_, i) => ({
      deck: i < n ? 'done' : i === n ? 'kernel' : 'queue',
      col: i,
    })),
  };
}
/** The batch at a tick; null before io_uring_enter. */
function all(tick: number | null, text: string, ask?: Frame['ask']): Frame {
  return {
    chapter: 1,
    text,
    ask,
    ...draw(1, tick ?? 0, tick === null ? 0 : batch.syscalls, (id, i) =>
      tick === null
        ? { deck: 'queue', col: i }
        : TAKES.get(id)! <= tick
          ? { deck: 'done', col: batch.order.indexOf(id) }
          : { deck: 'kernel', col: i },
    ),
  };
}

export const scene: Scene = {
  title: 'Ask once, collect in any order',
  note: 'The tested model. Ticks are invented units: log takes 5, cache 1 (cch), config 3 (cfg) and index 2 (idx).',
  chapters: ['One call at a time', 'One batch'],
  frames: [
    one(
      0,
      'Four reads. With blocking calls, the thread asks for the first one, log, and sleeps for 5 ticks.',
    ),
    one(1, 'log is back, and only now can the thread ask for cache.'),
    one(2, 'Then config. Every read waits for the one before it.'),
    one(3, 'And index, the last.'),
    one(
      4,
      `All four are back at tick ${calls.finished}, after ${calls.syscalls} system calls.`,
    ),
    all(
      null,
      'With io_uring the thread writes the four requests into shared memory. No system call so far.',
      {
        question: 'One io_uring_enter submits all four. Which completes first?',
        options: ['log, it was queued first', 'cache, it is the shortest'],
        answer: 'cache, it is the shortest',
        why: 'All four are in flight at the same time; the quickest is done first.',
      },
    ),
    all(0, 'One system call, and the kernel works on all of them at once.'),
    all(1, 'cache is done first and goes into the completion queue.'),
    all(
      3,
      'index and config follow. The order is that of finishing, not of asking.',
    ),
    all(
      batch.finished,
      `log was the slowest, so the batch is done at tick ${batch.finished} instead of ${calls.finished}. The tag on each completion says which request it answers.`,
    ),
  ],
};
