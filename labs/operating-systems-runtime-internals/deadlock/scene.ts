// The lesson's animated scene: two transfers that lock two accounts, first
// in opposite orders, then in one order. Arrows are the tested model's
// wait-for edges.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { TRANSFERS, edges, findCycle, type Snapshot } from './waitfor';

const [T1, T2] = Object.keys(TRANSFERS.holds) as [string, string];
const THREADS = [T1, T2];
const SHORT: Record<string, string> = { [T1]: 'T1', [T2]: 'T2' };
const LOCKS = ['A', 'B'];
const snap = (
  first: string[],
  second: string[],
  want1: string | null = null,
  want2: string | null = null,
): Snapshot => ({
  holds: { [T1]: first, [T2]: second },
  waits: { [T1]: want1, [T2]: want2 },
});
const decks: Deck[] = [
  {
    id: 'free',
    x: 1.2,
    y: 0,
    cols: 2,
    label: 'Free locks',
    names: LOCKS,
    tone: 'amber',
  },
  {
    id: 'T1',
    x: 0,
    y: 2.9,
    cols: 3,
    label: 'T1: from A to B',
    names: ['', 'A', 'B'],
    tone: 'blue',
  },
  {
    id: 'T2',
    x: 4.4,
    y: 2.9,
    cols: 3,
    label: 'T2: from B to A',
    names: ['', 'A', 'B'],
    tone: 'violet',
  },
];
function frame(
  chapter: number,
  s: Snapshot,
  acting: string | null,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const cycle = findCycle(s);
  return {
    chapter,
    text,
    ask,
    decks,
    blocks: [
      ...THREADS.map((t, i): Block => ({
        id: `thread ${SHORT[t]}`,
        deck: SHORT[t]!,
        col: 0,
        label: SHORT[t]!,
        shape: 'pawn',
        tone: i === 0 ? 'blue' : 'violet',
        state: cycle?.includes(t) || acting === t ? 'active' : undefined,
      })),
      ...LOCKS.map((lock, i): Block => {
        const owner = THREADS.find((t) => s.holds[t]!.includes(lock));
        return {
          id: `lock ${lock}`,
          deck: owner ? SHORT[owner]! : 'free',
          col: owner ? i + 1 : i,
          label: lock,
          tone: 'amber',
        };
      }),
    ],
    links: edges(s).map((e) => ({
      id: `${SHORT[e.from]} waits`,
      from: `thread ${SHORT[e.from]}`,
      to: `lock ${e.lock}`,
    })),
    stats: {
      waiting:
        edges(s)
          .map((e) => SHORT[e.from])
          .join(', ') || 'nobody',
      cycle: cycle
        ? [...cycle, cycle[0]!].map((t) => SHORT[t]).join(' → ')
        : 'none',
    },
  };
}

export const scene: Scene = {
  title: 'Two transfers, two locks',
  note: 'T1 moves money from A to B, T2 from B to A. An arrow runs from a waiting thread to the lock it wants. Cycles are found by the tested model.',
  chapters: ['Opposite orders', 'One order for all'],
  frames: [
    frame(
      0,
      snap([], []),
      null,
      'Each transfer has to lock both accounts. Both locks are free.',
    ),
    frame(0, snap(['A'], []), T1, 'T1 locks the account it pays from: A.'),
    frame(
      0,
      snap(['A'], ['B']),
      T2,
      'T2 does the same with its own first account: B.',
    ),
    frame(
      0,
      snap(['A'], ['B'], 'B'),
      T1,
      'T1 wants B now. T2 holds it, so T1 waits. That alone is harmless.',
      {
        question: 'T2 goes on and wants A. What happens?',
        options: [
          'T2 waits a moment, then goes on',
          'Neither ever moves again',
        ],
        answer: 'Neither ever moves again',
        why: 'T1 holds A until it gets B, and T2 holds B until it gets A.',
      },
    ),
    frame(
      0,
      TRANSFERS,
      T2,
      'The arrows form a circle. Each waits for the other, and neither will let go: a deadlock.',
    ),
    frame(
      1,
      snap(['A'], []),
      T1,
      'Now one rule for everyone: A before B, whichever way the money goes. T1 locks A.',
    ),
    frame(
      1,
      snap(['A'], [], null, 'A'),
      T2,
      'T2 wants A first as well, and waits. It holds nothing meanwhile.',
      {
        question: 'Can T1 get B?',
        options: ['Yes', 'No'],
        answer: 'Yes',
        why: 'The only thread that could want it is still waiting for A.',
      },
    ),
    frame(
      1,
      snap(['A', 'B'], [], null, 'A'),
      T1,
      'T1 takes B, has both locks and moves the money.',
    ),
    frame(
      1,
      snap([], ['A']),
      T2,
      'T1 releases both, and T2’s wait for A is over.',
    ),
    frame(
      1,
      snap([], ['A', 'B']),
      T2,
      'T2 takes B too and finishes. With one order, the arrows can never form a circle.',
    ),
  ],
};
