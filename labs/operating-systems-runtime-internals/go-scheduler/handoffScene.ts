// A second scene: a system call takes the thread, and the P moves on. It
// draws the rule from the runtime's design comment; it measures nothing.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';

interface Step {
  chapter: number;
  text: string;
  /** The goroutine on each M, or null. */
  on: (string | null)[];
  /** The M that holds the P. */
  p: number;
  /** Ms inside the kernel. */
  kernel: number[];
  queue: string[];
  done?: string[];
  ask?: Frame['ask'];
}
export const STEPS: Step[] = [
  {
    chapter: 0,
    text: 'GOMAXPROCS is 1, so there is one P. The thread M1 holds it and runs g1. Three goroutines wait.',
    on: ['g1', null],
    p: 0,
    kernel: [],
    queue: ['g2', 'g3', 'g4'],
  },
  {
    chapter: 0,
    text: 'g1 makes a system call that blocks. The kernel puts M1 to sleep, with g1 on it.',
    on: ['g1', null],
    p: 0,
    kernel: [0],
    queue: ['g2', 'g3', 'g4'],
    ask: {
      question:
        'There is only one P. Do the other three have to wait for the call?',
      options: ['Yes', 'No'],
      answer: 'No',
      why: 'The P is needed to run Go code, and M1 is not running any.',
    },
  },
  {
    chapter: 1,
    text: 'The monitor thread takes the P away from M1 and hands it to another thread, M2, started if need be.',
    on: ['g1', null],
    p: 1,
    kernel: [0],
    queue: ['g2', 'g3', 'g4'],
  },
  {
    chapter: 1,
    text: 'M2 holds the P now, and takes g2 from its queue. Two threads, but only one runs Go code.',
    on: ['g1', 'g2'],
    p: 1,
    kernel: [0],
    queue: ['g3', 'g4'],
  },
  {
    chapter: 1,
    text: 'g2 is finished, g3 runs. Nobody has waited for g1.',
    on: ['g1', 'g3'],
    p: 1,
    kernel: [0],
    queue: ['g4'],
    done: ['g2'],
  },
  {
    chapter: 2,
    text: 'The call returns. M1 could go on, but it has no P, and without one it may not run Go code.',
    on: ['g1', 'g3'],
    p: 1,
    kernel: [],
    queue: ['g4'],
    done: ['g2'],
  },
  {
    chapter: 2,
    text: 'So g1 joins a queue like any other, and M1 goes to sleep until it is needed again.',
    on: [null, 'g3'],
    p: 1,
    kernel: [],
    queue: ['g4', 'g1'],
    done: ['g2'],
  },
];

function frame({
  chapter,
  text,
  on,
  p,
  kernel,
  queue,
  done = [],
  ask,
}: Step): Frame {
  const decks: Deck[] = [
    {
      id: 'threads',
      x: 0,
      y: 0,
      cols: 2,
      label: 'OS threads',
      names: ['M1', 'M2'],
      tone: 'violet',
    },
    {
      id: 'queue',
      x: 4.4,
      y: 0,
      cols: 4,
      label: 'Queue of the P',
      tone: 'teal',
    },
    { id: 'done', x: 4.4, y: 3, cols: 4, label: 'Finished', tone: 'green' },
  ];
  const g = (name: string): Pick<Block, 'id' | 'label'> => ({
    id: name,
    label: name,
  });
  return {
    chapter,
    text,
    ask,
    decks,
    blocks: [
      ...on.flatMap((name, m): Block[] =>
        name
          ? [
              {
                ...g(name),
                deck: 'threads',
                col: m,
                // A goroutine runs on top of the P its thread holds.
                z: p === m ? 1 : 0,
                tone: kernel.includes(m) ? 'rose' : 'blue',
                state: p === m && !kernel.includes(m) ? 'active' : undefined,
              },
            ]
          : [],
      ),
      {
        id: 'the P',
        deck: 'threads',
        col: p,
        label: 'P0',
        tone: 'teal',
      },
      ...queue.map((name, col): Block => ({
        ...g(name),
        deck: 'queue',
        col,
        tone: 'blue',
      })),
      ...done.map((name, col): Block => ({
        ...g(name),
        deck: 'done',
        col,
        tone: 'green',
      })),
    ],
    tags: kernel.map((m) => ({
      id: `kernel ${m}`,
      deck: 'threads',
      col: m,
      label: 'in the kernel',
    })),
    stats: {
      'threads with a goroutine': on.filter(Boolean).length,
      'running Go code': on.filter(
        (name, m) => name && p === m && !kernel.includes(m),
      ).length,
    },
  };
}

export const handoffScene: Scene = {
  title: 'The thread is stuck, the P is not',
  note: 'A drawing of the rule described above, with one P; it measures nothing. The outlined goroutine stands on the P and runs Go code.',
  chapters: ['A blocking call', 'The handoff', 'The call returns'],
  frames: STEPS.map(frame),
};
