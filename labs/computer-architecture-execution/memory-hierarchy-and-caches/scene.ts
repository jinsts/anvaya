// The lesson's animated scene: six reads through the tested direct-mapped
// cache. Blocks, slots, hits and misses are the simulator's.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { traceCache } from './example';

export const READS = [0, 4, 8, 12, 32, 0];
const LINE = 16;
const SLOTS = 2;
const BLOCKS = 3;
const decks: Deck[] = [
  { id: 'core', x: 0.5, y: 0, cols: 1, label: 'Core', tone: 'violet' },
  {
    id: 'cache',
    x: 0,
    y: 2.4,
    cols: SLOTS,
    label: 'Cache slots',
    names: ['0', '1'],
    tone: 'teal',
  },
  {
    id: 'memory',
    x: 0,
    y: 5,
    cols: BLOCKS,
    label: 'Memory: 16 bytes a block',
    names: Array.from({ length: BLOCKS }, (_, b) => `${b * LINE}+`),
    tone: 'blue',
  },
];
const name = (block: number) => `B${block}`;
const memory: Block[] = Array.from({ length: BLOCKS }, (_, b) => ({
  id: `memory ${b}`,
  deck: 'memory',
  col: b,
  label: name(b),
  tone: 'blue',
}));

const accesses = traceCache(READS, LINE, SLOTS);
const frames: Frame[] = [];
const slots = new Map<number, { block: number; fill: number }>();
let hits = 0;
let misses = 0;
const lines = (active?: number): Block[] =>
  [...slots].map(([slot, { block, fill }]) => ({
    id: `line ${fill}`,
    deck: 'cache',
    col: slot,
    label: name(block),
    tone: 'teal',
    state: slot === active ? 'active' : undefined,
  }));
const push = (
  chapter: number,
  text: string,
  blocks: Block[],
  more: Partial<Frame> = {},
) =>
  frames.push({
    chapter,
    text,
    decks,
    blocks: [...memory, ...blocks],
    stats: { hits, misses },
    ...more,
  });

push(
  0,
  'The cache starts cold: both slots are empty. The core will read six addresses, four bytes each.',
  [],
);
accesses.forEach(({ address, block, slot, result }, i) => {
  const chapter = i === 0 ? 0 : i < 4 ? 1 : 2;
  const request: Block = {
    id: `request ${i}`,
    deck: 'core',
    col: 0,
    label: String(address),
    tone: 'violet',
    state: 'active',
  };
  if (result === 'hit') {
    hits++;
    push(
      chapter,
      `Read ${address}: still block ${block}, already in slot ${slot}. A hit, with no trip to memory.`,
      [request, ...lines(slot)],
      {
        links: [
          { id: 'data', from: `line ${slots.get(slot)!.fill}`, to: request.id },
        ],
      },
    );
    return;
  }
  const old = slots.get(slot);
  misses++;
  const seen = accesses.slice(0, i).some((a) => a.block === block);
  if (seen) {
    // Ask before showing the result of the last read.
    misses--;
    push(
      chapter,
      `Read ${address} again. Block ${block} was fetched at the start.`,
      [request, ...lines()],
      {
        ask: {
          question: `Is block ${block} still in the cache?`,
          options: ['Hit', 'Miss'],
          answer: result === 'miss' ? 'Miss' : 'Hit',
          why: `Block ${old!.block} took slot ${slot}, the only slot either block may use.`,
        },
      },
    );
    misses++;
  } else
    push(
      chapter,
      `Read ${address}: block ${block}, because ${address} ÷ ${LINE} rounds down to ${block}. ${block} mod ${SLOTS} picks slot ${slot}, which ${old ? `holds block ${old.block}` : 'is empty'}: a miss.`,
      [request, ...lines()],
    );
  slots.set(slot, { block, fill: i });
  push(
    chapter,
    old
      ? seen
        ? `A conflict miss. Block ${block} returns and pushes out block ${old.block}, while slot ${1 - slot} stays empty.`
        : `Block ${block} fills slot ${slot} and pushes out block ${old.block}.`
      : `The whole 16-byte line comes in, not just the four bytes asked for.`,
    [request, ...lines(slot)],
    { links: [{ id: 'fill', from: `memory ${block}`, to: `line ${i}` }] },
  );
});

export const scene: Scene = {
  title: 'Six reads through a small cache',
  note: 'A direct-mapped teaching cache: two slots, 16-byte lines, no prefetching.',
  chapters: ['First miss', 'Neighbors hit', 'Conflict'],
  frames,
};
