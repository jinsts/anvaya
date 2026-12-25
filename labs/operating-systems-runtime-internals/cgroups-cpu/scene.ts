// The lesson's animated scene: a CPU quota spent and refilled, for one
// thread and for four, from the tested model.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { EXAMPLE, throttle, type Load } from './quota';

const FOUR: Load = { quota: 100, period: 100, threads: 4, work: 200 };
export const LOADS = [EXAMPLE, FOUR];
export const RUNS = LOADS.map((l) => throttle(l));
const CELL = 25;
/** What a thread does in the cell that begins at `t`. */
export function doing(run: number, t: number): 'run' | 'wait' | null {
  const { period } = LOADS[run]!;
  if (t >= RUNS[run]!.finish) return null;
  const p = RUNS[run]!.periods[Math.floor(t / period)]!;
  return t % period < p.ran ? 'run' : 'wait';
}
/** CPU time still in the bucket at `now`, in ms; full at a new period. */
export function bucket(run: number, now: number): number {
  const { quota, period, threads } = LOADS[run]!;
  let spent = 0;
  for (let t = Math.floor(now / period) * period; t < now; t += CELL)
    if (doing(run, t) === 'run') spent += CELL * threads;
  return quota! - spent;
}
function frame(
  chapter: number,
  now: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const { threads, quota } = LOADS[chapter]!;
  const cols = chapter === 0 ? 8 : 5;
  const names = Array.from({ length: cols }, (_, i) => String(i * CELL));
  const decks: Deck[] = [
    {
      id: 'quota',
      x: 0,
      y: 0,
      cols: 4,
      label: `Quota: ${quota} ms each period`,
      tone: 'green',
    },
    {
      id: 'time',
      x: 0,
      y: 3,
      cols,
      rows: threads,
      label:
        chapter === 0
          ? 'One thread, over time (ms)'
          : 'Four threads, over time (ms)',
      names,
      tone: 'blue',
    },
  ];
  const blocks: Block[] = Array.from(
    { length: bucket(chapter, now) / CELL },
    (_, i): Block => ({
      id: `quota ${i}`,
      deck: 'quota',
      col: i,
      label: String(CELL),
      tone: 'green',
    }),
  );
  for (let row = 0; row < threads; row++)
    for (let t = 0; t < now; t += CELL) {
      const what = doing(chapter, t);
      if (what)
        blocks.push({
          id: `thread ${row} ${t}`,
          deck: 'time',
          col: t / CELL,
          row,
          label: what === 'run' ? 'run' : 'off',
          tone: what === 'run' ? 'blue' : 'rose',
          state:
            what === 'wait' ? 'muted' : t + CELL === now ? 'active' : undefined,
        });
    }
  return {
    chapter,
    text,
    ask,
    decks,
    blocks,
    stats: { time: `${now} ms`, 'quota left': `${bucket(chapter, now)} ms` },
  };
}

export const scene: Scene = {
  title: 'Spend it fast, then stand still',
  note: 'The tested model, with 200 ms of work in both parts and a CPU for every thread. Each cell is 25 ms of time. “off” is time in which a thread is throttled.',
  chapters: ['One thread, half a CPU', 'Four threads, one CPU'],
  frames: [
    frame(
      0,
      0,
      'One thread has work to do. Its group may use 50 ms of CPU in every 100 ms.',
    ),
    frame(0, 50, 'It runs for 50 ms, and the quota is used up.'),
    frame(
      0,
      75,
      'The CPU is free, the thread has work, and still it must wait. It is throttled.',
    ),
    frame(0, 100, 'A new period begins, and the quota is full again.'),
    frame(
      0,
      200,
      `Half the time it runs, half the time it stands still. 200 ms of work end at ${RUNS[0]!.finish} ms.`,
    ),
    frame(
      1,
      0,
      'Four threads, and more quota: 100 ms in every 100, one whole CPU. They share the same 200 ms of work.',
      {
        question: 'All four run at once. How long does the quota last?',
        options: ['100 ms', '50 ms', '25 ms'],
        answer: '25 ms',
        why: 'Four threads spend 4 ms of quota in every millisecond.',
      },
    ),
    frame(1, 25, 'After 25 ms, everything is spent.'),
    frame(
      1,
      100,
      'For 75 ms nobody runs. A request that comes in now has to wait all that time.',
    ),
    frame(
      1,
      RUNS[1]!.finish,
      `The next period, and they finish at ${RUNS[1]!.finish} ms instead of ${FOUR.work / FOUR.threads}. In the first period they used one CPU on average, so the graph looks fine.`,
    ),
  ],
};
