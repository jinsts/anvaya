// The lesson's animated scene: a loop over three pages, then over five,
// through a four-entry LRU TLB. Slots, hits and evictions are the model's.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { traceTlbSlots, twoPasses } from './accessTime';

const ENTRIES = 4;
export const LOOPS = [3, 5];
const decksFor = (pages: number): Deck[] => [
  {
    id: 'pages',
    x: 0,
    y: 0,
    cols: 5,
    label: `The loop’s ${pages} pages`,
    tone: 'blue',
  },
  {
    id: 'tlb',
    x: 0,
    y: 3.8,
    cols: ENTRIES,
    label: 'TLB: four translations',
    tone: 'teal',
  },
];
const name = (page: number) => `p${page}`;

function loop(pages: number, chapter: number): Frame[] {
  const steps = traceTlbSlots(twoPasses(pages), ENTRIES);
  const count = (upto: number, kind: string) =>
    steps.slice(0, upto).filter((s) => s.result === kind).length;
  const frame = (
    done: number,
    text: string,
    now: number,
    active: number | null,
    more: Partial<Frame> = {},
  ): Frame => {
    const slots = done ? steps[done - 1]!.slots : Array(ENTRIES).fill(null);
    const fill = (page: number) =>
      steps
        .slice(0, done)
        .map((s, i) => (s.page === page && s.result === 'miss' ? i : -1))
        .reduce((a, b) => Math.max(a, b), -1);
    const list: Block[] = Array.from({ length: pages }, (_, p) => ({
      id: `page ${chapter} ${p}`,
      deck: 'pages',
      col: p,
      label: name(p),
      tone: 'blue',
      state: p === now ? 'active' : undefined,
    }));
    slots.forEach((page: number | null, slot: number) => {
      if (page !== null)
        list.push({
          id: `entry ${chapter} ${fill(page)}`,
          deck: 'tlb',
          col: slot,
          label: name(page),
          tone: 'teal',
          state: slot === active ? 'active' : undefined,
        });
    });
    return {
      chapter,
      text,
      decks: decksFor(pages),
      blocks: list,
      tags: [{ id: 'now', deck: 'pages', col: now, label: 'reading' }],
      stats: {
        reads: done,
        hits: count(done, 'hit'),
        misses: count(done, 'miss'),
      },
      ...more,
    };
  };
  const one = (i: number) => {
    const s = steps[i]!;
    return frame(
      i + 1,
      s.result === 'hit'
        ? `Page ${s.page} is still there: a hit, and no walk.`
        : s.evicted === null
          ? `Page ${s.page} misses, and its translation is loaded into a free entry.`
          : `Page ${s.page} misses and replaces page ${s.evicted}, the least recently used${s.evicted === (s.page + 1) % pages ? ', which is the page the loop reads next' : ''}.`,
      s.page,
      s.slot,
    );
  };
  if (pages <= ENTRIES)
    return [
      frame(
        0,
        `A loop reads one address in each of ${pages} pages, then does it again. The TLB starts cold.`,
        0,
        null,
      ),
      ...Array.from({ length: pages }, (_, i) => one(i)),
      ...Array.from({ length: pages }, (_, i) => one(pages + i)),
    ];
  const wraps = one(pages - 1);
  const next = steps[pages]!;
  wraps.ask = {
    question: `The second pass starts with page ${next.page}. Hit or miss?`,
    options: ['Hit', 'Miss'],
    answer: next.result === 'hit' ? 'Hit' : 'Miss',
    why: `Page ${steps[pages - 1]!.evicted} is the one that was just replaced.`,
  };
  const all = steps.every((s) => s.result === 'miss');
  return [
    frame(
      ENTRIES,
      `Now ${pages} pages. The first four fill the TLB, one miss each.`,
      ENTRIES - 1,
      null,
    ),
    wraps,
    one(pages),
    one(pages + 1),
    one(pages + 2),
    frame(
      steps.length,
      `After two passes, ${all ? `all ${steps.length} reads missed` : 'some reads hit'}. One page too many, and this TLB never helps.`,
      pages - 1,
      null,
    ),
  ];
}

export const scene: Scene = {
  title: 'Three pages fit, five do not',
  note: 'A small illustrative TLB, fully associative, that replaces the least recently used entry.',
  chapters: LOOPS.map((n) => `${n} pages`),
  frames: LOOPS.flatMap(loop),
};
