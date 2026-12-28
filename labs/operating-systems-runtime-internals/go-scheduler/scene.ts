// The lesson's animated scene: eight goroutines created on one P spread over
// four by stealing. Every step is an event of the tested model.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { EXAMPLE, scheduleGs } from './gmp';

const PROCS = 4;
export const run = scheduleGs(EXAMPLE, PROCS);
const SLOTS = EXAMPLE.length;
const TONE = ['blue', 'teal', 'violet', 'amber'] as const;

/** After `k` events. A goroutine keeps the colour of its latest P. */
function frame(
  chapter: number,
  k: number,
  text: string,
  options: { ask?: Frame['ask']; end?: boolean } = {},
): Frame {
  const { at } = run.events[Math.max(0, k - 1)]!;
  const now = options.end ? run.finish : at;
  const queues =
    k === 0
      ? Array.from({ length: PROCS }, (_, p) =>
          EXAMPLE.filter((g) => g.p === p).map((g) => g.name),
        )
      : run.events[k - 1]!.queues;
  // Runs begin in the order of the events that report them.
  const begun = run.runs.slice(
    0,
    run.events.slice(0, k).filter((e) => e.text.includes(' runs ')).length,
  );
  const event = run.events[k - 1];
  const moved = event?.text.includes('steals') ? queues[event.p]! : [];
  const decks: Deck[] = Array.from({ length: PROCS }, (_, p) => [
    { id: `P${p}`, x: 0, y: p * 2.8, cols: 1, label: `P${p}`, tone: TONE[p] },
    {
      id: `queue ${p}`,
      x: 1.8,
      y: p * 2.8,
      cols: SLOTS,
      label: `Queue of P${p}`,
      tone: TONE[p],
    },
  ]).flat();
  return {
    chapter,
    text,
    ask: options.ask,
    decks,
    blocks: [
      ...queues.flatMap((queue, p) =>
        queue.map((g, col): Block => ({
          id: g,
          deck: `queue ${p}`,
          col,
          label: g,
          tone: TONE[p],
          state: moved.includes(g) ? 'active' : undefined,
        })),
      ),
      ...begun
        .filter((r) => r.end > now)
        .map((r): Block => ({
          id: r.g,
          deck: `P${r.p}`,
          col: 0,
          label: r.g,
          tone: TONE[r.p],
          state: 'active',
        })),
    ],
    stats: {
      time: now,
      running: begun.filter((r) => r.end > now).length,
      waiting: queues.flat().length,
      finished: begun.filter((r) => r.end <= now).length,
    },
  };
}
const after = (text: string) => {
  const i = run.events.findIndex((e) => e.text.startsWith(text));
  if (i < 0) throw new RangeError(`no event "${text}"`);
  return i + 1;
};

export const scene: Scene = {
  title: 'An idle P goes looking for work',
  note: 'The tested model: eight goroutines of 5 time units each, all created on P0. Left out: the global queue, preemption, the network poller and system calls.',
  chapters: ['Everything on P0', 'Stealing half', 'The second round'],
  frames: [
    frame(
      0,
      0,
      'One goroutine started eight more. New ones join the queue of the P that created them, so all are on P0.',
    ),
    frame(
      0,
      after('P0 runs g1'),
      'P0 takes the oldest, g1. Seven are left waiting, and P1 has an empty queue.',
      {
        ask: {
          question: 'P1 steals. How many goroutines does it take?',
          options: ['One', 'Four', 'All seven'],
          answer: 'Four',
          why: 'Half of the seven, rounded up. Taking just one would send it stealing again very soon.',
        },
      },
    ),
    frame(
      1,
      after('P1 steals'),
      'P1 takes g2 to g5, from the front of the queue.',
    ),
    frame(
      1,
      after('P1 runs g2'),
      'It runs the first of them. The rest wait in its own queue now.',
    ),
    frame(
      1,
      after('P2 steals'),
      'P2 takes from the longest queue it finds. P0 and P1 both have three; it takes two from P0.',
    ),
    frame(
      1,
      after('P3 steals'),
      'P2 is running. P3 finds P1’s queue longest and takes two of its three.',
      {
        ask: {
          question: 'Which P will run g8, the last one created?',
          options: ['P0', 'P2', 'P3'],
          answer: 'P0',
          why: 'It stands at the back, and thieves take from the front.',
        },
      },
    ),
    frame(
      1,
      after('P3 runs'),
      'All four are busy, and each has one more waiting. Three steals were enough.',
    ),
    frame(
      2,
      run.events.length,
      'At time 5 each P takes the last one from its own queue. No stealing, no waiting for a shared lock. P0 runs g8.',
    ),
    frame(
      2,
      run.events.length,
      `All eight are done at time ${run.finish}. P0 alone would have needed ${scheduleGs(EXAMPLE, PROCS, false).finish}.`,
      { end: true },
    ),
  ],
};
