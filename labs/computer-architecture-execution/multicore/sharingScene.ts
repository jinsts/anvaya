// A second scene: two cores write their own counters, first on one cache line
// and then on two. Owners and ownership requests come from the MESI model.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { mesi, type CoherenceOp } from './models';

export const WRITES: CoherenceOp[] = [0, 1, 0, 1].map((core) => ({
  core: core as 0 | 1,
  op: 'write',
}));
const decks: Deck[] = [
  { id: 'core 0', x: 0, y: 0, cols: 2, label: 'Cache of core A', tone: 'blue' },
  {
    id: 'core 1',
    x: 3.6,
    y: 0,
    cols: 2,
    label: 'Cache of core B',
    tone: 'violet',
  },
  { id: 'memory', x: 1.8, y: 3, cols: 2, label: 'Memory', tone: 'teal' },
];

/** Requests and the owner of each line after `done` writes. */
export function after(done: number, lines: 1 | 2) {
  const writes = WRITES.slice(0, done);
  return Array.from({ length: lines }, (_, line) => {
    const steps = mesi(
      lines === 1 ? writes : writes.filter((w) => w.core === line),
    );
    const state = steps.at(-1)?.after ?? ['I', 'I'];
    return {
      owner: state.indexOf('M'),
      requests: steps.filter((s) => s.message === 'request for ownership')
        .length,
    };
  });
}
const NAMES = ['a', 'b'];

function frame(
  chapter: number,
  done: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const lines = after(done, chapter ? 2 : 1);
  const writer = WRITES[done - 1]?.core;
  return {
    chapter,
    text,
    decks,
    blocks: lines.map(({ owner }, line): Block => ({
      id: `line ${chapter} ${line}`,
      deck: owner < 0 ? 'memory' : `core ${owner}`,
      col: chapter ? line : 0,
      label: chapter ? NAMES[line]! : 'a|b',
      tone: 'amber',
      state:
        writer !== undefined && (chapter ? line === writer : true)
          ? 'active'
          : undefined,
    })),
    stats: {
      writes: done,
      'ownership requests': lines.reduce((n, l) => n + l.requests, 0),
    },
    ask,
  };
}
const total = WRITES.length;
const sum = (lines: 1 | 2) =>
  after(total, lines).reduce((n, l) => n + l.requests, 0);

export const sharingScene: Scene = {
  title: 'A line that will not stay put',
  note: 'Ownership from the tested MESI model. Each cube is one cache line; core A only writes a, core B only writes b.',
  chapters: ['One line', 'Padded'],
  frames: [
    frame(
      0,
      0,
      'Two counters, a and b, are neighbors in memory. They share one cache line.',
    ),
    frame(
      0,
      1,
      'Core A adds to a. To write, it needs the only valid copy of the whole line, and takes it.',
    ),
    frame(
      0,
      2,
      'Core B adds to b, a different variable. But it is in the same line, so B has to take the line from A.',
    ),
    frame(0, 3, 'A again, and the line travels back.'),
    frame(
      0,
      total,
      `${total} writes, ${sum(1)} transfers of ownership, and nobody ever read the other’s counter.`,
      {
        question:
          'Move b onto a line of its own. How many ownership requests for the same writes?',
        options: ['0', String(sum(2)), String(sum(1))],
        answer: String(sum(2)),
        why: 'Each core has to take its own line once. After that nobody asks for it.',
      },
    ),
    frame(
      1,
      0,
      'Now with padding between them: a and b are 64 bytes apart, on two lines.',
    ),
    frame(1, 1, 'Core A takes the line that holds a.'),
    frame(1, 2, 'Core B takes the other one. Neither disturbs the other.'),
    frame(
      1,
      total,
      `Every later write finds its line at home: ${sum(2)} requests in all, however long the loop runs.`,
    ),
  ],
};
