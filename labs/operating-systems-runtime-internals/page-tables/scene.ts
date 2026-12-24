// The lesson's animated scene: four accesses walked through the tested
// tables, one level at a time. Each table shows only the entries in use.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import {
  EXAMPLE,
  EXAMPLE_ACCESSES,
  describe,
  hex,
  split,
  walk,
  type Entry,
  type Level,
} from './paging';

const at = (address: number, write = false) =>
  EXAMPLE_ACCESSES.find(
    (a) => a.access.address === address && a.access.write === write,
  )!.access;
export const WALKS = [
  at(0x401234),
  at(0x6abcde),
  at(0x401234, true),
  at(0x500000),
].map((access) => ({ access, ...walk(EXAMPLE, access) }));

// The entries drawn, by table; L1-code gets the missing one 0x500000 needs.
const SHOWN: { table: string; level: Level; x: number; y: number }[] = [
  { table: 'L4', level: 4, x: 0, y: 2.8 },
  { table: 'L3-low', level: 3, x: 3.2, y: 2.8 },
  { table: 'L2-low', level: 2, x: 5.6, y: 2.8 },
  { table: 'L1-code', level: 1, x: 0, y: 5.6 },
];
const missing = split(0x500000).indices[1];
const indicesOf = (table: string) => [
  ...Object.keys(EXAMPLE.tables[table]!).map(Number),
  ...(table === 'L1-code' ? [missing] : []),
];
const FRAMES = [0x1a3, 0x2400];
const LEVEL_OF: Record<string, string> = {
  'L3-low': 'L3',
  'L3-high': 'L3',
  'L2-low': 'L2',
  'L1-code': 'L1',
};
const entryLabel = (entry: Entry) =>
  'next' in entry ? LEVEL_OF[entry.next]! : entry.frame.toString(16);

/** Walk `w` after its first `taken` levels; `end` shows the outcome. */
function draw(w: number, taken: number, end = false) {
  const { access, steps, result } = WALKS[w]!;
  const { indices, offset } = split(access.address);
  const huge = steps.length === 3;
  const parts = huge
    ? [indices[4], indices[3], indices[2], access.address % 2 ** 21]
    : [indices[4], indices[3], indices[2], indices[1], offset];
  const decks: Deck[] = [
    {
      id: 'address',
      x: 0,
      y: 0,
      cols: parts.length,
      label: `Virtual address ${hex(access.address)}`,
      names: huge
        ? ['L4', 'L3', 'L2', 'offset']
        : ['L4', 'L3', 'L2', 'L1', 'offset'],
      tone: 'amber',
    },
    ...SHOWN.map(({ table, level, x, y }): Deck => ({
      id: table,
      x,
      y,
      cols: indicesOf(table).length,
      label: `L${level} table`,
      names: indicesOf(table).map(String),
      tone: level === 1 ? 'teal' : 'blue',
    })),
    {
      id: 'frames',
      x: 5.6,
      y: 5.6,
      cols: FRAMES.length,
      label: 'Frames',
      names: FRAMES.map((f) => f.toString(16)),
      tone: 'green',
    },
  ];
  const last = steps[taken - 1];
  const found = end && 'physical' in result;
  const blocks: Block[] = [
    ...parts.map((value, i): Block => ({
      id: `field ${i}`,
      deck: 'address',
      col: i,
      label: i === parts.length - 1 ? value.toString(16) : String(value),
      tone: 'amber',
      state:
        i === (found ? parts.length - 1 : taken - 1) && taken > 0
          ? 'active'
          : undefined,
    })),
    ...SHOWN.flatMap(({ table, level }) =>
      indicesOf(table).flatMap((index, col): Block[] => {
        const entry = EXAMPLE.tables[table]![index];
        if (!entry) return [];
        return [
          {
            id: `${table} ${index}`,
            deck: table,
            col,
            label: entryLabel(entry),
            tone: 'frame' in entry ? 'green' : level === 1 ? 'teal' : 'blue',
            state:
              last?.table === table && last.index === index
                ? 'active'
                : undefined,
          },
        ];
      }),
    ),
  ];
  // From each entry already read to the entry the next step reads.
  const links = steps.slice(1, taken).map((next, i) => {
    const from = `${steps[i]!.table} ${steps[i]!.index}`;
    return {
      id: `${from} next`,
      from,
      to: next.entry ? `${next.table} ${next.index}` : 'walker',
    };
  });
  if (end && 'physical' in result) {
    const frame = (last!.entry as { frame: number }).frame;
    blocks.push({
      id: 'found',
      deck: 'frames',
      col: FRAMES.indexOf(frame),
      label: `+${parts.at(-1)!.toString(16)}`,
      tone: 'amber',
      state: 'active',
    });
  }
  if (last)
    blocks.push({
      id: 'walker',
      deck: last.table,
      col: indicesOf(last.table).indexOf(last.index),
      z: last.entry ? 1 : 0,
      label: 'w',
      shape: 'pawn',
      tone: 'violet',
    });
  return {
    decks,
    blocks,
    links,
    stats: {
      access: access.write ? 'write' : 'read',
      'tables read': taken,
      result: end
        ? 'physical' in result
          ? hex(result.physical)
          : 'fault'
        : '…',
    },
  };
}

const frame = (
  chapter: number,
  taken: number,
  text: string,
  more: { end?: boolean; ask?: Frame['ask'] } = {},
): Frame => ({
  chapter,
  text,
  ...draw(chapter, taken, more.end),
  ask: more.ask,
});
const physical = (w: number) => {
  const r = WALKS[w]!.result;
  return 'physical' in r ? hex(r.physical) : '';
};

export const scene: Scene = {
  title: 'One address, one table after another',
  note: 'The tested model’s walks. Frame numbers are invented and in hex; each table shows only the entries used here, out of 512.',
  chapters: ['Read code', 'A 2 MiB page', 'Write code', 'Nothing mapped'],
  frames: [
    frame(
      0,
      0,
      'The CPU splits the address: four table indices and an offset. The four indices are all it needs to find the frame.',
    ),
    frame(
      0,
      1,
      `The walker w starts at the top table, whose address is in CR3. Entry ${WALKS[0]!.steps[0]!.index} points to a level 3 table.`,
    ),
    frame(0, 2, 'That table’s entry points on to a level 2 table.'),
    frame(0, 3, 'Entry 2 there leads to the last table.'),
    frame(
      0,
      4,
      `The last level names a frame, 1a3, not another table. Four memory reads so far, and none of them was the data.`,
    ),
    frame(
      0,
      4,
      `The offset is added unchanged. The physical address is ${physical(0)}.`,
      { end: true },
    ),
    frame(
      1,
      2,
      'Another address. Its first two indices are the same, so the walk takes the same path.',
    ),
    frame(
      1,
      3,
      'Entry 3 of the level 2 table holds a frame already: a 2 MiB page.',
      {
        ask: {
          question: 'How many low bits of the address are the offset now?',
          options: ['12', '21'],
          answer: '21',
          why: 'The 9 bits of the level that is skipped join the 12 of the offset.',
        },
      },
    ),
    frame(
      1,
      3,
      `Three tables were enough, and 21 bits are the offset. The physical address is ${physical(1)}.`,
      { end: true },
    ),
    frame(
      2,
      3,
      'Back to the first address, but now the program writes. Every entry so far allows it.',
      {
        ask: {
          question: 'The last entry is marked read-only. What happens?',
          options: ['The write goes through', 'A page fault'],
          answer: 'A page fault',
          why: 'A write needs permission at every level of its path.',
        },
      },
    ),
    frame(
      2,
      4,
      `The walk found the frame, but the CPU refuses. ${describe(WALKS[2]!.result).replace(/^p/, 'P')}.`,
      { end: true },
    ),
    frame(
      3,
      3,
      'One last address in the same 2 MiB region. Three levels are present, because the code pages needed them.',
    ),
    frame(
      3,
      4,
      `Entry ${missing} of the last table is empty. The walk stops with a page fault, and the kernel decides what it means.`,
      { end: true },
    ),
  ],
};
