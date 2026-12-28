// A third scene: publishing data through a flag. The runs below are checked
// against the lesson's reordering model: which are allowed, and which are not.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { messagePassing } from './models';

type Step = 'data=42' | 'flag=1' | 'r1=flag' | 'r2=data';
export const INTENDED: Step[] = ['data=42', 'flag=1', 'r1=flag', 'r2=data'];
export const REORDERED: Step[] = ['flag=1', 'r1=flag', 'r2=data', 'data=42'];

/** Memory and registers after the first `done` steps of a run. */
export function state(run: readonly Step[], done: number) {
  const memory = { data: 0, flag: 0 };
  const registers: { r1?: number; r2?: number } = {};
  for (const step of run.slice(0, done))
    if (step === 'data=42') memory.data = 42;
    else if (step === 'flag=1') memory.flag = 1;
    else if (step === 'r1=flag') registers.r1 = memory.flag;
    else registers.r2 = memory.data;
  return { memory, registers };
}

const decks: Deck[] = [
  {
    id: 'writer',
    x: 0,
    y: 0,
    cols: 2,
    label: 'Writer: to store',
    tone: 'blue',
  },
  {
    id: 'memory',
    x: 0,
    y: 3,
    cols: 2,
    label: 'Memory',
    names: ['data', 'flag'],
    tone: 'teal',
  },
  {
    id: 'reader',
    x: 3.8,
    y: 0.6,
    cols: 2,
    label: 'Reader',
    names: ['r1', 'r2'],
    tone: 'violet',
  },
];

function frame(
  chapter: number,
  run: readonly Step[],
  done: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const { memory, registers } = state(run, done);
  const now = run[done - 1];
  const wrong = registers.r1 === 1 && registers.r2 === 0;
  const pending = (step: Step, col: number, label: string): Block[] =>
    run.slice(0, done).includes(step)
      ? []
      : [
          {
            id: `store ${step} ${chapter}`,
            deck: 'writer',
            col,
            label,
            tone: 'blue',
          },
        ];
  const cell = (name: 'data' | 'flag', col: number, step: Step): Block => ({
    // The stored value is the writer's own cube, moved into memory.
    id: memory[name] ? `store ${step} ${chapter}` : `old ${name}`,
    deck: 'memory',
    col,
    label: String(memory[name]),
    tone: memory[name] ? 'blue' : 'teal',
    state: now === step ? 'active' : undefined,
  });
  const register = (name: 'r1' | 'r2', col: number, step: Step): Block[] =>
    registers[name] === undefined
      ? []
      : [
          {
            id: `${name} ${chapter}`,
            deck: 'reader',
            col,
            label: String(registers[name]),
            tone: name === 'r2' && wrong ? 'rose' : 'violet',
            state: now === step ? 'active' : undefined,
          },
        ];
  const read =
    now === 'r1=flag' ? ['flag', 'r1'] : now === 'r2=data' ? ['data', 'r2'] : 0;
  return {
    chapter,
    text,
    at: now ? [chapter === 2 ? `ordered ${now}` : now] : undefined,
    decks,
    blocks: [
      ...pending('data=42', 0, '42'),
      ...pending('flag=1', 1, '1'),
      cell('data', 0, 'data=42'),
      cell('flag', 1, 'flag=1'),
      ...register('r1', 0, 'r1=flag'),
      ...register('r2', 1, 'r2=data'),
    ],
    links: read
      ? [
          {
            id: 'read',
            from: memory[read[0] as 'data' | 'flag']
              ? `store ${read[0] === 'flag' ? 'flag=1' : 'data=42'} ${chapter}`
              : `old ${read[0]}`,
            to: `${read[1]} ${chapter}`,
          },
        ]
      : [],
    ask,
  };
}
const stale = 'r1=1, r2=0';
const allowed = (synchronized: boolean) =>
  messagePassing(synchronized).some((o) => o.outcome === stale);

export const publishScene: Scene = {
  title: 'The flag that arrived too early',
  note: 'Two runs of the lesson’s teaching model. It reorders accesses to different locations unless release and acquire forbid it.',
  chapters: ['As intended', 'Reordered', 'Release, acquire'],
  listings: [
    {
      title: 'Writer, plain accesses',
      lines: [
        ['data=42', 'data = 42'],
        ['flag=1', 'flag = 1'],
      ],
    },
    {
      title: 'Reader, plain accesses',
      lines: [
        ['r1=flag', 'r1 = flag'],
        ['r2=data', 'r2 = data'],
      ],
    },
    {
      title: 'Writer, with release',
      lines: [
        ['ordered data=42', 'data = 42'],
        ['ordered flag=1', 'flag = 1   // release'],
      ],
    },
    {
      title: 'Reader, with acquire',
      lines: [
        ['ordered r1=flag', 'r1 = flag  // acquire'],
        ['ordered r2=data', 'r2 = data'],
      ],
    },
  ],
  frames: [
    frame(
      0,
      INTENDED,
      0,
      'One thread will store 42 and then raise a flag. The other reads the flag, then the data.',
    ),
    frame(0, INTENDED, 2, 'The data is stored first, the flag second.'),
    frame(
      0,
      INTENDED,
      4,
      'The reader sees the flag, so it reads the data, and gets 42. This is what the code was meant to do.',
    ),
    frame(
      1,
      REORDERED,
      1,
      'With plain accesses nothing keeps that order. To anyone watching, the flag may go up first.',
      {
        question: 'The reader sees the flag now. What may it find in data?',
        options: ['Always 42', 'The old 0'],
        answer: allowed(false) ? 'The old 0' : 'Always 42',
        why: 'The store of 42 has not reached memory yet, and nothing makes the reader wait for it.',
      },
    ),
    frame(
      1,
      REORDERED,
      2,
      'The reader loads the flag: 1. It believes the data is ready.',
    ),
    frame(1, REORDERED, 3, 'It loads data, and gets the old 0.'),
    frame(
      1,
      REORDERED,
      4,
      'The 42 arrives too late. No single line of code is wrong; the order was never promised.',
    ),
    frame(
      2,
      INTENDED,
      1,
      'A release store promises: nothing before it may appear after it. So 42 has to be there first.',
    ),
    frame(
      2,
      INTENDED,
      3,
      'An acquire load promises the other half: nothing after it may appear before it.',
    ),
    frame(
      2,
      INTENDED,
      4,
      'If the reader sees the flag, it also sees the data. The stale outcome is no longer possible.',
    ),
  ],
};
