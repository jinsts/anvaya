// The lesson's animated scene: one stream of reads through three caches of the
// same capacity. Sets, ways, hits, misses and evictions are the simulator's.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { read, simulateCache, type Step } from './example';

export const READS = [0, 64, 0, 64, 128, 0];
const LINE = 16;
export const ORGANIZATIONS = [
  { name: 'Direct-mapped', sets: 4, ways: 1 },
  { name: '2-way', sets: 2, ways: 2 },
  { name: 'Fully associative', sets: 1, ways: 4 },
] as const;

const decksFor = ({ sets, ways }: { sets: number; ways: number }): Deck[] => [
  { id: 'core', x: 1.5, y: 0, cols: 1, label: 'Read', tone: 'violet' },
  ...Array.from({ length: sets }, (_, s): Deck => ({
    id: `set ${s}`,
    x: s * (ways + 0.5),
    y: 2.4,
    cols: ways,
    label: sets === 1 ? 'One set, four ways' : `Set ${s}`,
    tone: 'teal',
  })),
];

function chapter(index: number): Frame[] {
  const shape = ORGANIZATIONS[index]!;
  const { sets, ways } = shape;
  const steps = simulateCache(READS.map(read), {
    lineBytes: LINE,
    sets,
    ways,
  });
  const count = (upto: number, hit: boolean) =>
    steps.slice(0, upto).filter((s) => s.hit === hit).length;
  const frame = (
    done: number,
    text: string,
    now?: Step,
    ask?: Frame['ask'],
  ): Frame => {
    const lines = done ? steps[done - 1]!.lines : [];
    const blocks: Block[] = lines.flatMap((row, s) =>
      row.flatMap((line, way) => {
        if (!line) return [];
        // One id per stay in the cache, so a refilled block is a new piece.
        const filled = steps.reduce(
          (last, step, i) =>
            i < done && step.fills && step.block === line.block ? i : last,
          -1,
        );
        return [
          {
            id: `line ${index} ${filled}`,
            deck: `set ${s}`,
            col: way,
            label: `B${line.block}`,
            tone: 'teal' as const,
            state:
              now && now.set === s && now.way === way
                ? ('active' as const)
                : undefined,
          },
        ];
      }),
    );
    if (now)
      blocks.push({
        id: `read ${index} ${done}`,
        deck: 'core',
        col: 0,
        label: String(now.access.address),
        tone: now.hit ? 'green' : 'rose',
        state: 'active',
      });
    return {
      chapter: index,
      text,
      decks: decksFor(shape),
      blocks,
      stats: { hits: count(done, true), misses: count(done, false) },
      ask,
    };
  };
  const say = (i: number): string => {
    const s = steps[i]!;
    const start = `Read ${i + 1}, address ${s.access.address}.`;
    if (s.hit)
      return `${start} Block ${s.block} is still in set ${s.set}: hit.`;
    const cause =
      s.miss === 'compulsory'
        ? 'First use, so a miss in any cache'
        : `A ${s.miss} miss`;
    const change = s.evicted
      ? `block ${s.block} replaces block ${s.evicted.block} in set ${s.set}`
      : `block ${s.block} goes to set ${s.set}`;
    return `${start} ${cause}: ${change}.`;
  };
  const one = (i: number, ask?: Frame['ask']) =>
    frame(i + 1, say(i), steps[i], ask);
  const final = steps.at(-1)!;
  const guess: Frame['ask'] = {
    question: 'The last read is address 0 again. Hit or miss?',
    options: ['Hit', 'Miss'],
    answer: final.hit ? 'Hit' : 'Miss',
    why: final.hit
      ? 'There was still a free way, so nothing had to leave.'
      : `The set was full, and block ${steps.at(-2)!.evicted!.block} was the least recently used.`,
  };
  if (index === 0)
    return [
      frame(
        0,
        'Four lines, 16 bytes each. Direct-mapped: every block has exactly one possible line, the block number mod 4.',
      ),
      ...steps.map((_, i) => one(i)),
    ];
  if (index === 1)
    return [
      frame(
        0,
        'The same four lines as two sets of two ways. A block may use either way of its set, the block number mod 2.',
      ),
      ...steps.map((_, i) =>
        one(i, i === steps.length - 2 ? guess : undefined),
      ),
    ];
  return [
    frame(
      0,
      'Now one set of four ways: any block may use any line, at the cost of comparing four tags on every read.',
    ),
    frame(
      4,
      `The first four reads go as they did with two ways: ${count(4, false)} misses, then ${count(4, true)} hits.`,
    ),
    one(4, guess),
    one(5),
  ];
}

export const scene: Scene = {
  title: 'Six reads, one capacity, three caches',
  note: 'The tested cache model: four 16-byte lines, replacing the least recently used. B4 is memory block 4.',
  chapters: ORGANIZATIONS.map((o) => o.name),
  frames: ORGANIZATIONS.flatMap((_, i) => chapter(i)),
};
