// The lesson's animated scene: marking with three colours while the program
// moves a pointer. Colours, events and outcome are the tested model's.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { EXAMPLE, exampleSteps, mark, type Color, type Heap } from './mark';

const NAMES = Object.keys(EXAMPLE.heap).sort();
const ROWS: { color: Color; label: string; tone: Deck['tone'] }[] = [
  { color: 'white', label: 'White: not seen', tone: 'rose' },
  { color: 'grey', label: 'Grey: to be scanned', tone: 'amber' },
  { color: 'black', label: 'Black: scanned', tone: 'green' },
];
export const outcome = [false, true].map((barrier) =>
  mark(EXAMPLE.heap, EXAMPLE.roots, EXAMPLE.writes, barrier),
);

/** The heap after the first `writes` of the program's writes. */
function heapAfter(writes: number): Heap {
  const heap = structuredClone(EXAMPLE.heap);
  for (const w of EXAMPLE.writes.slice(0, writes))
    heap[w.object]![w.slot] = w.value;
  return heap;
}

function frame(
  barrier: boolean,
  k: number,
  text: string,
  options: { ask?: Frame['ask']; sweep?: boolean } = {},
): Frame {
  const chapter = barrier ? 1 : 0;
  const steps = exampleSteps(barrier);
  const step = steps[k]!;
  const before = steps[k - 1];
  const writes = steps
    .slice(0, k + 1)
    .filter((s) => s.event.startsWith('program')).length;
  const heap = heapAfter(writes);
  const lost = outcome[chapter]!.lost;
  const blocks = NAMES.flatMap((name, col): Block[] => {
    const color = step.colors[name]!;
    const row = ROWS.find((r) => r.color === color)!;
    const freed = options.sweep && color === 'white';
    return [
      {
        id: name,
        deck: color,
        col,
        label: name,
        tone: row.tone,
        state: freed
          ? 'muted'
          : before && before.colors[name] !== color
            ? 'active'
            : undefined,
      },
    ];
  });
  return {
    chapter,
    text,
    ask: options.ask,
    decks: [
      ...ROWS.map(({ color, label, tone }, i) => ({
        id: color,
        x: 0,
        y: i * 3,
        cols: NAMES.length,
        label,
        tone,
      })),
      { id: 'root', x: -2.6, y: 0, cols: 1, label: 'Root', tone: 'blue' },
    ],
    blocks,
    links: [
      { id: 'root to A', from: 'root', to: EXAMPLE.roots[0]! },
      ...NAMES.flatMap((name) =>
        heap[name]!.flatMap((ref, slot) =>
          ref === null
            ? []
            : [{ id: `${name}[${slot}] to ${ref}`, from: name, to: ref }],
        ),
      ),
    ],
    stats: {
      scanned: step.scanned,
      'to scan': step.worklist.length,
      lost: options.sweep ? lost.length : '–',
    },
  };
}

export const scene: Scene = {
  title: 'Marking a heap that will not hold still',
  note: 'The tested model. Arrows are pointers. The collector scans one object at a time, and the program changes two pointers in between.',
  chapters: ['No barrier', 'With a write barrier'],
  frames: [
    frame(
      false,
      0,
      'A is reachable from a root, so it is grey: found, but not scanned yet. The rest is white.',
    ),
    frame(
      false,
      1,
      'The collector scans A and finds B. A is black: the collector will not look at it again.',
    ),
    frame(
      false,
      2,
      'Now the program runs. It copies the pointer to C into A, which is already scanned.',
    ),
    frame(false, 3, 'Then it clears the pointer in B.', {
      ask: {
        question: 'The program can still reach C, through A. Will C be kept?',
        options: ['Yes', 'No, it is freed'],
        answer: 'No, it is freed',
        why: 'Only A points to C now, and the collector is done with A.',
      },
    }),
    frame(
      false,
      4,
      'B is scanned and points to nothing. No grey object is left, so marking ends.',
    ),
    frame(
      false,
      4,
      'All that is white is freed. D was garbage. C was still in use, and A now points to freed memory.',
      { sweep: true },
    ),
    frame(true, 1, 'Again from the point where A has been scanned.'),
    frame(
      true,
      2,
      'The program stores C into A. The write barrier sees a white object going into a black one, and colours C grey.',
    ),
    frame(
      true,
      3,
      'The pointer in B is cleared as before. It no longer matters.',
    ),
    frame(true, 4, 'B is scanned. This time marking is not over.', {
      ask: {
        question: 'What is freed this time?',
        options: ['C and D', 'Only D', 'Nothing'],
        answer: 'Only D',
        why: 'C is grey, so it will be scanned and kept.',
      },
    }),
    frame(
      true,
      5,
      'C is scanned and kept; D is freed. The price is a small check at pointer writes while marking runs.',
      { sweep: true },
    ),
  ],
};
