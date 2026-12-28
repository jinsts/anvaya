// The lesson's animated scene: 80 ms of a delay monitor, with the work on
// the main thread or on a worker. Samples come from the tested model.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { monitor, type Block as Busy } from './delay';

const SLOT = 10;
const FROM = 80;
const SLOTS = 8;
const WORK: Busy = { at: 100, ms: 30 };
const until = FROM + SLOTS * SLOT;
/** When each sample fired and how long it had waited, on a loop with `busy`. */
export function samples(busy: Busy[]) {
  let at = 0;
  return monitor(SLOT, until, busy).samples.map((waited) => {
    at += waited;
    return { at, waited };
  });
}
const names = Array.from({ length: SLOTS }, (_, i) => String(FROM + i * SLOT));
function frame(
  chapter: number,
  now: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const onWorker = chapter === 2;
  const busy = chapter === 0 ? [] : [WORK];
  const seen = samples(onWorker ? [] : busy).filter(
    (s) => s.at > FROM && s.at <= now,
  );
  const decks: Deck[] = [
    {
      id: 'main',
      x: 0,
      y: 0,
      cols: SLOTS,
      label: 'Main thread, 10 ms a cell',
      names,
      tone: 'blue',
    },
    {
      id: 'delay',
      x: 0,
      y: onWorker ? 5.8 : 3.6,
      cols: SLOTS,
      label: 'Samples: time since the last one',
      tone: 'green',
    },
    ...(onWorker
      ? [
          {
            id: 'worker',
            x: 0,
            y: 2.8,
            cols: SLOTS,
            label: 'Worker thread',
            names,
            tone: 'violet' as const,
          },
        ]
      : []),
  ];
  const work = busy.flatMap((b) =>
    Array.from({ length: b.ms / SLOT }, (_, i) => b.at + i * SLOT).filter(
      (t) => t < now,
    ),
  );
  return {
    chapter,
    text,
    ask,
    decks,
    blocks: [
      ...work.map((t): Block => ({
        id: `work ${t}`,
        deck: onWorker ? 'worker' : 'main',
        col: (t - FROM) / SLOT,
        label: 'job',
        tone: 'amber',
      })),
      // A sample is a pile of 10 ms cubes in the cell before it fired.
      ...seen.flatMap(({ at, waited }) =>
        Array.from({ length: waited / SLOT }, (_, z): Block => ({
          id: `sample ${at} ${z}`,
          deck: 'delay',
          col: (at - FROM) / SLOT - 1,
          z,
          label: z === waited / SLOT - 1 ? String(waited) : '',
          tone: waited > SLOT ? 'rose' : 'green',
        })),
      ),
    ],
    stats: {
      time: `${now} ms`,
      'last sample': seen.length ? `${seen.at(-1)!.waited} ms` : '–',
      'longest here': seen.length
        ? `${Math.max(...seen.map((s) => s.waited))} ms`
        : '–',
    },
  };
}

export const scene: Scene = {
  title: 'One long job, and a timer that comes late',
  note: 'The tested model of a 10 ms delay monitor, between 80 and 160 ms. Each green or rose cube stands for 10 ms.',
  chapters: ['Idle', 'Work on the main thread', 'Work on a worker'],
  frames: [
    frame(
      0,
      100,
      'A timer is due every 10 ms. Each time it fires, it notes how long ago the last time was.',
    ),
    frame(
      0,
      until,
      'On an idle loop every sample is 10 ms: the interval itself, no delay.',
    ),
    frame(1, 100, 'Now the main thread is given 30 ms of work, at 100 ms.'),
    frame(
      1,
      120,
      'The timer was due at 100, but the thread is busy. No callback of any kind can run.',
      {
        question: 'The job ends at 130. What will the next sample say?',
        options: ['10 ms', '30 ms', '40 ms'],
        answer: '40 ms',
        why: 'The last sample was at 90, and the timer can fire only when the job is over.',
      },
    ),
    frame(
      1,
      130,
      'The timer fires at last, and records the whole wait. Every request that came in meanwhile waited too.',
    ),
    frame(
      1,
      until,
      'Afterwards all is normal. One late sample in many: the median hides it, the maximum does not.',
    ),
    frame(
      2,
      130,
      'The same job on a worker thread. The main thread stays free.',
    ),
    frame(
      2,
      until,
      'Every sample is 10 ms again. The work took just as long; it only no longer stands in the way.',
    ),
  ],
};
