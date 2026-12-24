// The lesson's animated scene: a small flash drive fills, takes overwrites and
// collects garbage. Every page's place and state is the tested model's.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { Ftl } from './devices';

const BLOCKS = 4;
const PAGES = 4;
type State = ReturnType<Ftl['snapshot']>;
type Counts = Pick<State, 'hostWrites' | 'flashWrites' | 'erases'>;

const decks = (reserve: number): Deck[] =>
  Array.from({ length: BLOCKS }, (_, b) => ({
    id: `block ${b}`,
    x: (b % 2) * (PAGES + 0.8),
    y: Math.floor(b / 2) * 2.4,
    cols: PAGES,
    label: `Erase block ${b}${b === reserve ? ', in reserve' : ''}`,
    tone: b === reserve ? ('violet' as const) : ('blue' as const),
  }));

const ftl = new Ftl(BLOCKS, PAGES);
const frames: Frame[] = [];
// Which piece sits in each physical page; a copied page keeps its piece.
const pieces = new Map<string, string>();
let made = 0;
function draw(state: State, isNew: (b: number, col: number) => boolean) {
  return state.blocks.flatMap((pages, b) =>
    pages.flatMap((p, col): Block[] => {
      const place = `${b} ${col}`;
      if (p.state === 'erased') return [];
      if (!pieces.has(place)) pieces.set(place, `copy ${made++}`);
      return [
        {
          id: pieces.get(place)!,
          deck: `block ${b}`,
          col,
          label: String(p.page),
          tone: p.state === 'valid' ? 'teal' : 'rose',
          state:
            p.state === 'invalid'
              ? 'muted'
              : isNew(b, col)
                ? 'active'
                : undefined,
        },
      ];
    }),
  );
}
const stats = ({ hostWrites, flashWrites, erases }: Counts) => ({
  'host writes': hostWrites,
  'page writes': flashWrites,
  erases,
});
function show(
  chapter: number,
  text: string,
  state: State,
  before: State | null,
  ask?: Frame['ask'],
) {
  frames.push({
    chapter,
    text,
    decks: decks(state.reserve),
    blocks: draw(
      state,
      (b, col) => before?.blocks[b]![col]!.state === 'erased',
    ),
    stats: stats(state),
    ask,
  });
}
function write(chapter: number, pages: number[], text: string) {
  const before = ftl.snapshot();
  for (const page of pages) ftl.write(page);
  show(chapter, text, ftl.snapshot(), before);
}

show(
  0,
  'Four erased blocks of four pages. The drive keeps one block empty in reserve.',
  ftl.snapshot(),
  null,
);
write(
  0,
  [0, 1, 2, 3],
  'The host writes logical pages 0 to 3. They fill the first block in order.',
);
write(0, [4, 5, 6, 7], 'Pages 4 to 7 fill the next one.');
write(
  1,
  [0],
  'Now the host overwrites page 0. Flash cannot rewrite a page in place, so the new copy goes elsewhere and the old one is only marked invalid.',
);
write(
  1,
  [1, 4, 5],
  'Overwriting 1, 4 and 5 does the same. Four pages now hold old data that nobody can read, and still take up space.',
);

// One more overwrite: split the model's single step into what happens inside.
const before = ftl.snapshot();
const collected = ftl.write(2)!;
const after = ftl.snapshot();
const { victim } = collected;
const waiting: State = {
  ...before,
  blocks: before.blocks.map((pages) =>
    pages.map((p) =>
      p.state === 'valid' && p.page === 2
        ? { state: 'invalid' as const, page: 2 }
        : p,
    ),
  ),
};
show(
  2,
  'The host overwrites page 2. Its old copy becomes invalid, but only the reserve block has erased pages left.',
  waiting,
  null,
  {
    question: `Block ${victim} has the fewest valid pages. How many must be saved before it is erased?`,
    options: ['None', 'One', 'Four'],
    answer: ['None', 'One', 'Two', 'Three', 'Four'][collected.moved]!,
    why: 'Only pages that still hold current data are copied. Erasing works on the whole block.',
  },
);
const target = before.reserve;
const saved = after.blocks[target]!.slice(0, collected.moved);
const copied: State = {
  ...waiting,
  flashWrites: before.flashWrites + collected.moved,
  blocks: waiting.blocks.map((pages, b) =>
    pages.map((p, col) =>
      b === target && col < saved.length
        ? saved[col]!
        : b === victim && p.state === 'valid'
          ? { state: 'erased' as const }
          : p,
    ),
  ),
};
saved.forEach((p, col) => {
  const from = waiting.blocks[victim]!.findIndex(
    (q) => q.state === 'valid' && p.state === 'valid' && q.page === p.page,
  );
  pieces.set(`${target} ${col}`, pieces.get(`${victim} ${from}`)!);
  pieces.delete(`${victim} ${from}`);
});
show(
  2,
  `Garbage collection copies page ${saved.map((p) => (p.state === 'valid' ? p.page : '')).join()} into the reserve. The host never asked for this write.`,
  copied,
  waiting,
);
const erased: State = {
  ...copied,
  erases: after.erases,
  reserve: after.reserve,
  blocks: copied.blocks.map((pages, b) =>
    b === victim ? after.blocks[victim]! : pages,
  ),
};
for (let col = 0; col < PAGES; col++) pieces.delete(`${victim} ${col}`);
show(
  2,
  `Block ${victim} is erased as a whole and becomes the new reserve.`,
  erased,
  null,
);
show(
  2,
  `At last page 2 is written. ${after.hostWrites} writes from the host cost ${after.flashWrites} page writes and ${after.erases} erase: write amplification.`,
  after,
  erased,
);

export const scene: Scene = {
  title: 'Why a flash drive writes more than you asked',
  note: 'A toy drive from the lesson’s tested model. Real blocks hold hundreds of pages. Faded cubes are old copies.',
  chapters: ['Fill', 'Overwrite', 'Garbage collection'],
  frames,
};
