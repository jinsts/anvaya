// The lesson's animated scene: the heap grows to its target and is swept
// back to what is live. Targets and cycle counts are the tested model's.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { heapTarget, type Heap, type Settings, type Target } from './target';

const MB = 2;
const COLS = 14;
export const ALLOCATED = 60;
const HEAP: Heap = { live: 8, roots: 2 };
export const CASES: { heap: Heap; settings: Settings; name: string }[] = [
  { heap: HEAP, settings: { gogc: 100 }, name: 'GOGC=100' },
  { heap: HEAP, settings: { gogc: 200 }, name: 'GOGC=200' },
  {
    heap: HEAP,
    settings: { gogc: 200, limit: 20, other: 4 },
    name: 'GOGC=200, limit 20 MB',
  },
  {
    heap: { ...HEAP, live: 14 },
    settings: { gogc: 200, limit: 20, other: 4 },
    name: 'GOGC=200, limit 20 MB',
  },
];
export const targets = CASES.map((c) =>
  heapTarget(c.heap, c.settings, ALLOCATED),
);

type When = 'live' | 'full' | 'swept' | 'end';
function frame(
  chapter: number,
  when: When,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const { heap, name } = CASES[chapter]!;
  const { target, headroom, cycles } = targets[chapter]!;
  const live = heap.live / MB;
  const fresh = when === 'full' ? headroom / MB : 0;
  const done = when === 'end' ? cycles! : when === 'swept' ? 1 : 0;
  const decks: Deck[] = [
    {
      id: 'heap',
      x: 0,
      y: 0,
      cols: COLS,
      label: 'Heap, 2 MB a cube',
      tone: 'blue',
    },
    {
      id: 'cycles',
      x: 0,
      y: 4,
      cols: 10,
      rows: 3,
      label: `Collections, while the program allocates ${ALLOCATED} MB`,
      tone: 'rose',
    },
  ];
  return {
    chapter,
    text,
    ask,
    decks,
    blocks: [
      ...Array.from({ length: live }, (_, i): Block => ({
        id: `live ${i}`,
        deck: 'heap',
        col: i,
        label: 'L',
        tone: 'green',
      })),
      ...Array.from({ length: fresh }, (_, i): Block => ({
        id: `new ${i}`,
        deck: 'heap',
        col: live + i,
        label: 'new',
        tone: 'amber',
      })),
      ...Array.from({ length: done }, (_, i): Block => ({
        id: `cycle ${i}`,
        deck: 'cycles',
        col: i % 10,
        row: Math.floor(i / 10),
        label: String(i + 1),
        tone: 'rose',
        state: i === done - 1 ? 'active' : undefined,
      })),
    ],
    tags: [
      {
        id: 'target',
        deck: 'heap',
        col: target / MB - 1,
        label: `target ${target} MB`,
      },
    ],
    stats: {
      setting: name,
      live: `${heap.live} MB`,
      headroom: `${headroom} MB`,
      collections: done,
    },
  };
}
const [normal, doubled, limited, tight] = [0, 1, 2, 3].map(
  (i) => targets[i]!,
) as [Target, Target, Target, Target];

export const scene: Scene = {
  title: 'Room to grow, and how often you pay for it',
  note: 'The tested model with 2 MB of roots, and a runtime that uses 4 MB besides the heap. L is live. For simplicity a collection happens at once, when the target is reached.',
  chapters: ['GOGC=100', 'GOGC=200', 'A memory limit', 'Too close'],
  frames: [
    frame(
      0,
      'live',
      `${HEAP.live} MB are live after a collection. The target is 8 + (8 + 2) × 100%: ${normal.target} MB.`,
    ),
    frame(
      0,
      'full',
      `The program allocates until the heap reaches the target. ${normal.headroom} MB were free to use.`,
    ),
    frame(
      0,
      'swept',
      'The collector frees what is no longer used, and the heap is back at 8. One collection.',
    ),
    frame(
      0,
      'end',
      `And so on. For ${ALLOCATED} MB of new objects, Go collects ${normal.cycles} times.`,
      {
        question:
          'Now GOGC is doubled to 200. How many collections for the same 60 MB?',
        options: ['3', '6', '12'],
        answer: String(doubled.cycles),
        why: 'Twice the headroom, so it is used up half as often.',
      },
    ),
    frame(
      1,
      'full',
      `The target is now ${doubled.target} MB. The heap may grow much larger before it is swept.`,
    ),
    frame(
      1,
      'end',
      `${doubled.cycles} collections instead of ${normal.cycles}. You pay in memory, and save CPU time.`,
    ),
    frame(
      2,
      'full',
      `GOMEMLIMIT is 20 MB, and the runtime itself uses 4. The heap may have only ${limited.target}, whatever GOGC says.`,
    ),
    frame(
      2,
      'end',
      `${limited.cycles} collections. The limit is lower than GOGC’s target, so the limit decides.`,
      {
        question:
          'The live heap grows from 8 to 14 MB, with the same limit. What happens?',
        options: [
          'Little changes',
          'Go collects far more often',
          'It is killed',
        ],
        answer: 'Go collects far more often',
        why: 'Only 2 MB are left between what is live and the target.',
      },
    ),
    frame(
      3,
      'full',
      'A single cube of headroom. Each collection frees just this much, and it is used up at once.',
    ),
    frame(
      3,
      'end',
      `${tight.cycles} collections for the same ${ALLOCATED} MB, each marking more. The program slows down, and no setting makes the live heap smaller.`,
    ),
  ],
};
