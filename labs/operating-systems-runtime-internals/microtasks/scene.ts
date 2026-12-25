// The lesson's animated scene: example.cjs and the queues it fills, emptied
// in the order of the tested model, as CommonJS and as an ES module.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { EXAMPLE, afterMain, order } from './queues';

const main = afterMain(EXAMPLE);
export const ORDERS = [order(EXAMPLE, 'commonjs'), order(EXAMPLE, 'esm')];
const LOOK: Record<
  string,
  { label: string; tone: Block['tone']; deck: string }
> = {
  'sync 1': { label: 's1', tone: 'blue', deck: 'printed' },
  'sync 2': { label: 's2', tone: 'blue', deck: 'printed' },
  tick: { label: 'tck', tone: 'rose', deck: 'tick queue' },
  promise: { label: 'pr', tone: 'violet', deck: 'promise queue' },
  immediate: { label: 'imm', tone: 'teal', deck: 'check' },
};
const decks: Deck[] = [
  { id: 'tick queue', x: 0, y: 0, cols: 1, label: 'nextTick', tone: 'rose' },
  {
    id: 'promise queue',
    x: 2.4,
    y: 0,
    cols: 1,
    label: 'Promises',
    tone: 'violet',
  },
  { id: 'check', x: 4.8, y: 0, cols: 1, label: 'Check phase', tone: 'teal' },
  {
    id: 'printed',
    x: 0.4,
    y: 3.2,
    cols: 5,
    label: 'Printed',
    names: ['1', '2', '3', '4', '5'],
    tone: 'blue',
  },
];
/** `ran` lines printed so far; the rest wait in their queues if queued. */
function frame(
  chapter: number,
  ran: number,
  queued: string[],
  at: string[],
  text: string,
  ask?: Frame['ask'],
): Frame {
  const printed = ORDERS[chapter]!.slice(0, ran);
  const cube = (
    name: string,
    deck: string,
    col: number,
    active = false,
  ): Block => ({
    id: name,
    deck,
    col,
    label: LOOK[name]!.label,
    tone: LOOK[name]!.tone,
    state: active ? 'active' : undefined,
  });
  return {
    chapter,
    text,
    ask,
    at,
    decks,
    blocks: [
      ...queued
        .filter((n) => !printed.includes(n))
        .map((n) => cube(n, LOOK[n]!.deck, 0)),
      ...printed.map((n, i) => cube(n, 'printed', i, i === ran - 1)),
    ],
  };
}
export const QUEUED = [...main.ticks, ...main.promises, ...main.immediates];
const LINES = ['sync 1', 'immediate', 'promise', 'tick', 'sync 2'];

/** Build the scene from example.cjs, as the page imports it. */
export function queuesScene(source: string): Scene {
  const lines = source
    .trimEnd()
    .split('\n')
    .map(
      (text) =>
        [LINES.find((l) => text.includes(`'${l}'`)) ?? '', text] as const,
    );
  return {
    title: 'The queues between two callbacks',
    note: 'example.cjs, in the order of the tested model, which real Node confirms. s1 and s2 are the two plain lines; tck, pr and imm are the callbacks.',
    chapters: ['CommonJS', 'ES module'],
    listings: [{ title: 'example.cjs', lines }],
    frames: [
      frame(
        0,
        1,
        [],
        ['sync 1'],
        'The program runs from the top. The first line prints at once.',
      ),
      frame(
        0,
        1,
        ['immediate'],
        ['immediate'],
        'setImmediate prints nothing now. Its callback waits for the loop’s check phase.',
      ),
      frame(
        0,
        1,
        ['immediate', 'promise'],
        ['promise'],
        'The promise callback goes into the promise queue.',
      ),
      frame(
        0,
        1,
        QUEUED,
        ['tick'],
        'And the nextTick callback into a queue of its own.',
      ),
      frame(
        0,
        2,
        QUEUED,
        ['sync 2'],
        'The last line prints. The main program is over, and three callbacks wait.',
        {
          question: 'Which one runs first?',
          options: ['The immediate', 'The promise', 'The tick'],
          answer: 'The tick',
          why: 'After every callback, Node empties the nextTick queue before the promise queue.',
        },
      ),
      frame(0, 3, QUEUED, ['tick'], 'The nextTick queue is emptied first.'),
      frame(
        0,
        4,
        QUEUED,
        ['promise'],
        'Then the promise queue. Only when both are empty may the loop go on.',
      ),
      frame(
        0,
        5,
        QUEUED,
        ['immediate'],
        'The loop reaches check, and the immediate runs last, although it was queued first.',
      ),
      frame(
        1,
        2,
        QUEUED,
        [],
        'The same code in an .mjs file. The two lines have printed, the queues look the same.',
        {
          question: 'Which runs first here?',
          options: ['The promise', 'The tick'],
          answer: 'The promise',
          why: 'A module’s main body is itself a promise job, so Node is already emptying that queue.',
        },
      ),
      frame(
        1,
        3,
        QUEUED,
        ['promise'],
        'The promise queue is already being emptied, so its callback comes first.',
      ),
      frame(1, 4, QUEUED, ['tick'], 'The tick has to wait for it.'),
      frame(
        1,
        5,
        QUEUED,
        ['immediate'],
        'The immediate is last again. Only the first round differs between the two.',
      ),
    ],
  };
}
