// The lesson's animated scene: three requests on four runtimes. Where each
// request is at any moment follows from the tested model's finish times.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { MODELS, serve, type Request, type Runtime } from './serve';

const MS = 5;
const NAMES = ['r1', 'r2', 'r3'];
export const LOAD: Request[] = NAMES.map(() => ({
  arrival: 0,
  cpu: MS,
  wait: 2 * MS,
}));
export const RUNTIMES: {
  runtime: Runtime;
  places: number;
  place: string;
  waiting: string;
}[] = [
  {
    runtime: MODELS.eventLoop,
    places: 1,
    place: 'The thread',
    waiting: 'Waiting, holding nothing',
  },
  {
    runtime: MODELS.blockingLoop,
    places: 1,
    place: 'The thread',
    waiting: 'Waiting, holding nothing',
  },
  {
    runtime: MODELS.threadPool(2, 2),
    places: 2,
    place: 'Two threads',
    waiting: 'Waiting, holding nothing',
  },
  {
    runtime: MODELS.goroutines(2),
    places: 2,
    place: 'Two cores',
    waiting: 'Waiting, holding nothing',
  },
];
export const FINISH = RUNTIMES.map(({ runtime }) => serve(runtime, LOAD));

/** What a request does in the 5 ms that begin at `now`. */
export function doing(model: number, request: number, now: number) {
  const { cpu, wait } = LOAD[request]!;
  const end = FINISH[model]![request]!;
  if (now >= end) return 'done';
  if (now >= end - wait) return 'wait';
  return now >= end - wait - cpu ? 'cpu' : 'queued';
}

function frame(
  chapter: number,
  now: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const { runtime, places, place, waiting } = RUNTIMES[chapter]!;
  const cols = Math.max(...FINISH[chapter]!) / MS + 1;
  const holds = runtime.waitHoldsCore || runtime.slots !== null;
  const decks: Deck[] = [
    { id: 'queue', x: 0, y: 0, cols: 3, label: 'Arrived', tone: 'violet' },
    { id: 'place', x: 4, y: 0, cols: places, label: place, tone: 'blue' },
    { id: 'aside', x: 7, y: 0, cols: 3, label: waiting, tone: 'amber' },
    {
      id: 'time',
      x: 0,
      y: 3.4,
      cols,
      rows: 3,
      label: 'Each request over time (ms)',
      names: Array.from({ length: cols }, (_, i) => String(i * MS)),
      tone: 'teal',
    },
  ];
  const blocks = NAMES.flatMap((name, r): Block[] => {
    const state = doing(chapter, r, now);
    const onPlace = state === 'cpu' || (state === 'wait' && holds);
    const history = Array.from({ length: now / MS }, (_, i): Block[] => {
      const did = doing(chapter, r, i * MS);
      return did === 'cpu' || did === 'wait'
        ? [
            {
              id: `${name} at ${i}`,
              deck: 'time',
              col: i,
              row: r,
              label: did === 'cpu' ? 'cpu' : '…',
              tone: did === 'cpu' ? 'blue' : 'amber',
            },
          ]
        : [];
    }).flat();
    return [
      ...history,
      {
        id: name,
        deck:
          state === 'done'
            ? 'time'
            : state === 'queued'
              ? 'queue'
              : onPlace
                ? 'place'
                : 'aside',
        col:
          state === 'done'
            ? FINISH[chapter]![r]! / MS
            : onPlace
              ? r % places
              : r,
        row: state === 'done' ? r : undefined,
        shape: 'pawn',
        label: name,
        tone:
          state === 'done' ? 'green' : state === 'wait' ? 'amber' : 'violet',
        state: state === 'cpu' ? 'active' : undefined,
      },
    ];
  });
  return {
    chapter,
    text,
    ask,
    decks,
    blocks,
    stats: {
      time: `${now} ms`,
      finished: NAMES.filter((_, r) => doing(chapter, r, now) === 'done')
        .length,
    },
  };
}
const last = (model: number) => Math.max(...FINISH[model]!);

export const scene: Scene = {
  title: 'What does a waiting request hold?',
  note: 'The tested model with three requests, each 5 ms of CPU and then a 10 ms wait. A cube is 5 ms: “cpu” is work, “…” is waiting. Switching costs nothing here.',
  chapters: ['Event loop', 'Blocked loop', 'Two threads', 'Goroutines'],
  frames: [
    frame(0, 0, 'Three requests arrive together. One thread takes the first.'),
    frame(
      0,
      5,
      'r1 now waits for a database. It steps aside, and the thread takes r2.',
    ),
    frame(0, 10, 'r2 steps aside as well. Two waits now run at the same time.'),
    frame(0, last(0), `The last request is done after ${last(0)} ms.`, {
      question:
        'Now the wait blocks the thread. When will the last request be done?',
      options: ['25 ms', '35 ms', '45 ms'],
      answer: `${last(1)} ms`,
      why: 'Nothing overlaps any more: three times 15 ms.',
    }),
    frame(
      1,
      5,
      'r1 waits, and keeps the thread while it does. The thread has nothing to do and cannot leave.',
    ),
    frame(1, 15, 'Only when r1 is finished can r2 start.'),
    frame(
      1,
      last(1),
      `One after the other, waits included: ${last(1)} ms. One blocking call does this to every request.`,
    ),
    frame(
      2,
      0,
      'Two threads and two cores. Two requests start at once; r3 finds no thread free.',
    ),
    frame(
      2,
      5,
      'Both wait. Both cores are idle, but the threads are taken, so r3 still cannot start.',
    ),
    frame(
      2,
      last(2),
      `r3 had to wait for a thread: ${last(2)} ms. With as many threads as requests it would not.`,
      {
        question:
          'Two cores again, but a waiting goroutine holds no thread. When is the last one done?',
        options: ['15 ms', '20 ms', '30 ms'],
        answer: `${last(3)} ms`,
        why: 'r3 waits 5 ms for a core, and then needs its own 15.',
      },
    ),
    frame(3, 5, 'r1 and r2 step aside, and r3 has a core at once.'),
    frame(
      3,
      last(3),
      `${last(3)} ms. Only the CPU work ever queues, and here two cores share it.`,
    ),
  ],
};
