// The lesson's animated scene: one load on three kinds of runtime, and what
// each needs to hold it. Every count is the tested model's plan.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { plan, WORK, type Runtime, type Workload } from './sizing';

const SLOW: Workload = { ...WORK, waitMs: 75 };
export const CASES: { load: Workload; runtime: Runtime }[] = [
  { load: WORK, runtime: 'thread-pool' },
  { load: WORK, runtime: 'thread-pool' },
  { load: WORK, runtime: 'goroutines' },
  { load: WORK, runtime: 'node' },
];
const COLS = 11;
const cells = (n: number) =>
  Array.from({ length: n }, (_, i) => ({
    col: i % COLS,
    row: Math.floor(i / COLS),
  }));

function frame(
  chapter: number,
  text: string,
  options: { slow?: boolean; holders?: boolean; ask?: Frame['ask'] } = {},
): Frame {
  const { runtime } = CASES[chapter]!;
  const load = options.slow ? SLOW : WORK;
  const { cpu, inFlight, processes, threads } = plan(load, runtime);
  const node = runtime === 'node';
  const holders = options.holders === false ? 0 : node ? processes : threads;
  const decks: Deck[] = [
    {
      id: 'cores',
      x: 0,
      y: 0,
      cols: load.cores,
      label: 'On a core',
      tone: 'green',
    },
    {
      id: 'waiting',
      x: 0,
      y: 3,
      cols: COLS,
      rows: 3,
      label: 'Waiting for the database',
      tone: 'amber',
    },
    {
      id: 'holders',
      x: 0,
      y: 8,
      cols: COLS,
      rows: 3,
      label: node
        ? 'Node.js processes, one loop each'
        : runtime === 'goroutines'
          ? 'Threads that run goroutines'
          : 'Threads of the pool',
      tone: 'violet',
    },
  ];
  return {
    chapter,
    text,
    ask: options.ask,
    decks,
    blocks: [
      ...Array.from({ length: inFlight }, (_, i): Block =>
        i < cpu
          ? {
              id: `request ${i}`,
              deck: 'cores',
              col: i,
              label: 'r',
              tone: 'green',
            }
          : {
              id: `request ${i}`,
              deck: 'waiting',
              ...cells(inFlight - cpu)[i - cpu]!,
              label: 'r',
              tone: 'amber',
            },
      ),
      ...cells(holders).map((cell, i): Block => ({
        id: `holder ${i}`,
        deck: 'holders',
        ...cell,
        shape: 'pawn',
        label: '',
        tone: 'violet',
      })),
    ],
    stats: {
      'in flight': inFlight,
      'cores used': cpu,
      ...(node ? { processes: holders } : { threads: holders }),
    },
  };
}
const need = (runtime: Runtime, load = WORK) => plan(load, runtime);

export const scene: Scene = {
  title: 'The same load, and what has to hold it',
  note: `The tested model for ${WORK.rate} requests a second on ${WORK.cores} cores: averages, without bursts. A cube is a request in flight, a figure a thread or a process.`,
  chapters: [
    'The load',
    'Thread pool',
    'Goroutines, virtual threads',
    'Node.js',
  ],
  frames: [
    frame(
      0,
      `${WORK.rate} requests a second, each ${WORK.cpuMs} ms of CPU and a ${WORK.waitMs} ms wait. On average ${need('node').inFlight} are in flight: ${need('node').cpu} on a core, the rest waiting.`,
      {
        holders: false,
        ask: {
          question:
            'A platform thread stays with its request to the end. How many threads?',
          options: ['4', '20', '22'],
          answer: String(need('thread-pool').threads),
          why: 'One for every request in flight, waiting or not.',
        },
      },
    ),
    frame(
      1,
      `${need('thread-pool').threads} threads, and ${need('thread-pool').inFlight - need('thread-pool').cpu} of them only wait.`,
    ),
    frame(
      1,
      `Now the database gets slower: ${SLOW.waitMs} ms instead of ${WORK.waitMs}. The CPU work is the same, but the pool must grow to ${need('thread-pool', SLOW).threads}, or requests queue.`,
      {
        slow: true,
        ask: {
          question:
            'And goroutines or virtual threads: how many OS threads for the slow case?',
          options: ['4', '8', '32'],
          answer: String(need('goroutines', SLOW).threads),
          why: 'A waiting request holds no thread, so one for each core is enough.',
        },
      },
    ),
    frame(
      2,
      `${need('goroutines', SLOW).threads} threads, one for each core. The waiting requests are only small objects in memory.`,
      { slow: true },
    ),
    frame(
      2,
      'With the fast database, nothing changes at all. The number of threads does not depend on the wait.',
      {
        ask: {
          question:
            'A Node.js loop runs on one core. The load needs 2 cores. How many processes?',
          options: ['1', '2', '3'],
          answer: String(need('node').processes),
          why: 'Two would be 100% busy. To stay under 70% each, it takes three.',
        },
      },
    ),
    frame(
      3,
      `${need('node').processes} processes. Within each, waiting requests hold nothing, just as with goroutines.`,
    ),
    frame(
      3,
      'The slow database changes nothing here either. Only more CPU work would ask for more processes.',
      { slow: true },
    ),
  ],
};
