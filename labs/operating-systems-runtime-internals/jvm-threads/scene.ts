// The lesson's animated scene: four virtual threads on two carriers, with a
// blocking call that unmounts and one that pins. A small replay in steps of
// 10 ms, checked against the tested model's finish times.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { schedule, type Step } from './carriers';

const MS = 10;
const NAMES = ['v1', 'v2', 'v3', 'v4'];
const CARRIERS = 2;
export const work = (pinned: boolean): Step[] => [
  { cpu: 10 },
  pinned ? { pinnedSleep: 40 } : { sleep: 40 },
  { cpu: 10 },
];
export const outcomes = [false, true].map((pinned) =>
  schedule(
    NAMES.map(() => work(pinned)),
    CARRIERS,
  ),
);
type Doing = 'ready' | 'run' | 'parked' | 'pinned' | 'done';
export interface Moment {
  doing: Doing[];
  /** The carrier a mounted thread is on. */
  carrier: (number | null)[];
}

/** What each thread does in every 10 ms, first come, first served. */
export function replay(pinned: boolean): Moment[] {
  const plan: Doing[] = [
    'run',
    ...Array.from({ length: 4 }, (): Doing => (pinned ? 'pinned' : 'parked')),
    'run',
  ];
  const at = NAMES.map(() => 0);
  const carrier: (number | null)[] = NAMES.map(() => null);
  const since = NAMES.map(() => 0);
  const moments: Moment[] = [];
  for (let t = 0; ; t++) {
    const mounted = (i: number) => plan[at[i]!] !== 'parked' && at[i]! < 6;
    // Threads that stopped or parked leave their carriers first.
    NAMES.forEach((_, i) => {
      if (!mounted(i)) carrier[i] = null;
    });
    NAMES.map((_, i) => i)
      .filter((i) => mounted(i) && carrier[i] === null)
      .sort((a, b) => since[a]! - since[b]! || a - b)
      .forEach((i) => {
        const free = Array.from({ length: CARRIERS }, (_, c) => c).find(
          (c) => !carrier.includes(c),
        );
        if (free !== undefined) carrier[i] = free;
      });
    const doing = NAMES.map((_, i): Doing => {
      if (at[i] === 6) return 'done';
      const next = plan[at[i]!]!;
      return next !== 'parked' && carrier[i] === null ? 'ready' : next;
    });
    moments.push({ doing, carrier: [...carrier] });
    if (doing.every((d) => d === 'done')) return moments;
    doing.forEach((d, i) => {
      if (d === 'ready' || d === 'done') return;
      at[i]!++;
      since[i] = t + 1;
    });
  }
}
export const replays = [replay(false), replay(true)];

const DECKS: Deck[] = [
  { id: 'ready', x: 0, y: 0, cols: 4, label: 'Ready', tone: 'blue' },
  {
    id: 'carriers',
    x: 5.6,
    y: 0,
    cols: CARRIERS,
    label: 'Carriers',
    names: ['c1', 'c2'],
    tone: 'violet',
  },
  {
    id: 'parked',
    x: 0,
    y: 3,
    cols: 4,
    label: 'Parked, off the carriers',
    tone: 'amber',
  },
  { id: 'done', x: 5.6, y: 3, cols: 4, label: 'Done', tone: 'green' },
];
function frame(
  chapter: number,
  now: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const { doing, carrier } = replays[chapter]![now / MS]!;
  const place = { ready: 'ready', parked: 'parked', done: 'done' };
  const held = replays[chapter]!.slice(0, now / MS)
    .flatMap((m) => m.doing)
    .filter((d) => d === 'pinned').length;
  return {
    chapter,
    text,
    ask,
    decks: DECKS,
    blocks: NAMES.map((name, i): Block => {
      const d = doing[i]!;
      const mounted = d === 'run' || d === 'pinned';
      return {
        id: name,
        deck: mounted ? 'carriers' : place[d],
        col: mounted ? carrier[i]! : i,
        label: name,
        tone: d === 'pinned' ? 'rose' : d === 'done' ? 'green' : 'blue',
        state: d === 'run' ? 'active' : undefined,
      };
    }),
    tags: doing.includes('pinned')
      ? [{ id: 'pin', deck: 'carriers', col: 0.5, label: 'both pinned' }]
      : [],
    stats: {
      time: `${now} ms`,
      done: doing.filter((d) => d === 'done').length,
      'carrier time lost': `${held * MS} ms`,
    },
  };
}
const last = (k: number) => Math.max(...outcomes[k]!.finish);

export const scene: Scene = {
  title: 'Leave the carrier, or sit on it',
  note: 'The tested model. Each virtual thread works 10 ms, makes a 40 ms blocking call and works 10 ms more. Mounting and unmounting cost nothing here.',
  chapters: ['The call unmounts', 'The call is pinned'],
  frames: [
    frame(
      0,
      0,
      'Four virtual threads, two carriers. A carrier is an ordinary platform thread. v1 and v2 are mounted and run.',
    ),
    frame(
      0,
      10,
      'Both make a blocking call. They are unmounted and parked, and the carriers take v3 and v4 at once.',
    ),
    frame(
      0,
      20,
      'Now all four wait. No carrier is held: a thousand more threads could run here.',
    ),
    frame(
      0,
      50,
      'The first two calls return. v1 and v2 are mounted again, on whichever carrier is free.',
    ),
    frame(0, last(0), `All done after ${last(0)} ms.`),
    frame(
      1,
      0,
      'The same work, but the blocking call now sits inside a synchronized block (JDK 21).',
    ),
    frame(
      1,
      10,
      'v1 and v2 block, and they are pinned: they cannot leave their carriers.',
      {
        question: 'v3 and v4 are ready. When can they start?',
        options: ['Now', 'At 50 ms', 'At 60 ms'],
        answer: 'At 60 ms',
        why: 'A carrier is free only when its thread is done: 10 + 40 + 10 ms.',
      },
    ),
    frame(
      1,
      50,
      'For 40 ms both carriers did nothing at all, with two threads ready to run.',
    ),
    frame(
      1,
      60,
      'Only now do v3 and v4 get their turn, and they will pin the carriers again.',
    ),
    frame(
      1,
      last(1),
      `${last(1)} ms instead of ${last(0)}. With pinned calls, the number of carriers is the limit, however many virtual threads there are.`,
    ),
  ],
};
