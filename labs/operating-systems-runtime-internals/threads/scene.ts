// The lesson's animated scene: share.c's story of one thread and one forked
// child. The test compares the end state with share.c's recorded output.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { sharing } from './sharing';

type Owner = 'main' | 'child';
export interface World {
  threads: Record<Owner, string[]>;
  counter: Record<Owner, number | null>;
  open: Record<Owner, number[]>;
}
const DESCRIPTORS = [7, 8];
const TITLE = { main: 'Process', child: 'Child' } as const;

const deckRow = (owner: Owner, y: number): Deck[] => [
  {
    id: `${owner} threads`,
    x: 0,
    y,
    cols: 2,
    label: `${TITLE[owner]}: threads`,
    tone: owner === 'main' ? 'blue' : 'violet',
  },
  {
    id: `${owner} memory`,
    x: 3.7,
    y,
    cols: 1,
    label: 'counter',
    tone: owner === 'main' ? 'blue' : 'violet',
  },
  {
    id: `${owner} files`,
    x: 6.4,
    y,
    cols: DESCRIPTORS.length,
    label: 'open files',
    names: DESCRIPTORS.map(String),
    tone: owner === 'main' ? 'blue' : 'violet',
  },
];

function draw(world: World, active: readonly string[]): Block[] {
  const mark = (id: string): Block['state'] =>
    active.includes(id) ? 'active' : undefined;
  return (['main', 'child'] as const).flatMap((owner): Block[] => {
    const tone = owner === 'main' ? 'blue' : 'violet';
    const counter = world.counter[owner];
    return [
      ...world.threads[owner].map((name, col): Block => ({
        id: `${owner} thread ${name}`,
        deck: `${owner} threads`,
        col,
        label: name,
        shape: 'pawn',
        tone: name === 'T' ? 'teal' : tone,
        state: mark(`${owner} thread ${name}`),
      })),
      ...(counter === null
        ? []
        : [
            {
              id: `${owner} counter`,
              deck: `${owner} memory`,
              col: 0,
              label: String(counter),
              tone: 'amber' as const,
              state: mark(`${owner} counter`),
            },
          ]),
      ...world.open[owner].map((fd): Block => ({
        id: `${owner} file ${fd}`,
        deck: `${owner} files`,
        col: DESCRIPTORS.indexOf(fd),
        label: `f${fd}`,
        tone: 'green',
        state: mark(`${owner} file ${fd}`),
      })),
    ];
  });
}

const alone: World = {
  threads: { main: ['M'], child: [] },
  counter: { main: 0, child: null },
  open: { main: [], child: [] },
};
const withThread: World = {
  ...alone,
  threads: { main: ['M', 'T'], child: [] },
};
// T's writes land where the model says a thread's globals and files are.
const written: World = {
  ...withThread,
  counter: {
    main: sharing('globals and heap', 'thread') === 'shared' ? 42 : 0,
    child: null,
  },
};
const opened: World = { ...written, open: { main: [7], child: [] } };
const forked: World = {
  threads: { main: ['M', 'T'], child: ['M'] },
  counter: { main: opened.counter.main, child: opened.counter.main },
  open: { main: [7], child: [7] },
};
export const end: World = {
  ...forked,
  counter: { main: forked.counter.main, child: 7 },
  open: { main: [7], child: [7, 8] },
};

const frame = (
  chapter: number,
  world: World,
  active: string[],
  text: string,
  ask?: Frame['ask'],
): Frame => ({
  chapter,
  text,
  decks: [
    ...deckRow('main', 0),
    ...(world.threads.child.length ? deckRow('child', 3.7) : []),
  ],
  blocks: draw(world, active),
  ask,
});

export const scene: Scene = {
  title: 'A thread shares, a child copies',
  note: 'The steps of share.c, with the values it recorded. M is the thread that runs main; f7 and f8 are open files.',
  chapters: ['A second thread', 'A forked child'],
  frames: [
    frame(
      0,
      alone,
      [],
      'A process with one thread, M. The global counter is 0.',
    ),
    frame(
      0,
      withThread,
      ['main thread T'],
      'M starts a second thread, T. It gets its own stack, but no new memory and no new table of open files.',
    ),
    frame(
      0,
      written,
      ['main counter'],
      'T sets counter to 42. There is only one counter, so M reads 42 too.',
    ),
    frame(
      0,
      opened,
      ['main file 7'],
      'T opens a file and gets descriptor 7. M can use it at once.',
      {
        question: 'M now forks a child. How many threads will the child have?',
        options: ['1', '2'],
        answer: String(forked.threads.child.length),
        why: 'Only the thread that called fork exists in the child.',
      },
    ),
    frame(
      1,
      forked,
      ['child thread M', 'child counter', 'child file 7'],
      'The child has its own counter and its own table, with the values of this moment. T was not copied.',
    ),
    frame(
      1,
      { ...forked, counter: end.counter },
      ['child counter'],
      'The child sets counter to 7. That is its own copy; the parent still reads 42.',
    ),
    frame(
      1,
      end,
      ['child file 8'],
      'The child opens a file: descriptor 8, in its own table only. For M, descriptor 8 is not open.',
    ),
  ],
};
