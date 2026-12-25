// The lesson's animated scene: three processes billed for their pages in
// three ways. The totals come from the tested model.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { EXAMPLE, PAGE_KIB, usage, type Mappings, type Usage } from './rss';

export const NAMES = Object.keys(EXAMPLE);
const SHORT: Record<string, string> = {
  launcher: 'L',
  worker1: 'W1',
  worker2: 'W2',
};
const TONES = ['blue', 'violet', 'green'] as const;
const shared = EXAMPLE.launcher!.filter((p) =>
  NAMES.every((n) => EXAMPLE[n]!.includes(p)),
);
const own = (name: string) => EXAMPLE[name]!.filter((p) => !shared.includes(p));
const labelOf = (page: string) =>
  page.replace(/^code/, 'c').replace(/^lib/, 'l').replace(/^heap/, 'h');

const decks: Deck[] = [
  {
    id: 'shared',
    x: 0,
    y: 0,
    cols: shared.length,
    label: 'Code and library pages',
    tone: 'amber',
  },
  ...NAMES.map((name, i): Deck => ({
    id: `heap ${name}`,
    x: [0, 2.6, 5.6][i]!,
    y: 2.8,
    cols: 2,
    label: `${SHORT[name]}’s heap`,
    tone: TONES[i]!,
  })),
  {
    id: 'processes',
    x: 1.2,
    y: 5.6,
    cols: NAMES.length,
    label: 'Processes',
    open: true,
    tone: 'teal',
  },
];

function draw(
  mappings: Mappings,
  focus: string | null,
  lit: (page: string) => boolean,
  stats: Frame['stats'],
) {
  const place = (
    page: string,
    deck: string,
    col: number,
    i?: number,
  ): Block => ({
    id: page,
    deck,
    col,
    label: labelOf(page),
    tone: i === undefined ? 'amber' : TONES[i]!,
    state: lit(page) ? 'active' : focus ? 'muted' : undefined,
  });
  return {
    decks,
    blocks: [
      ...shared.map((page, col) => place(page, 'shared', col)),
      ...NAMES.flatMap((name, i) =>
        name in mappings
          ? own(name).map((page, col) => place(page, `heap ${name}`, col, i))
          : [],
      ),
      ...NAMES.flatMap((name, col): Block[] =>
        name in mappings
          ? [
              {
                id: name,
                deck: 'processes',
                col,
                label: SHORT[name]!,
                shape: 'pawn',
                tone: TONES[col]!,
                state: name === focus ? 'active' : undefined,
              },
            ]
          : [],
      ),
    ],
    stats,
  };
}

const all = usage(EXAMPLE);
const without: Mappings = Object.fromEntries(
  Object.entries(EXAMPLE).filter(([name]) => name !== 'worker2'),
);
export const after = usage(without);
const distinct = (m: Mappings) => new Set(Object.values(m).flat()).size;
const show = (
  u: Record<string, Usage>,
  key: keyof Usage,
  upTo = NAMES.length,
) =>
  Object.fromEntries(
    NAMES.map((name, i) => [
      SHORT[name]!,
      i < upTo && u[name] ? `${u[name]![key]} KiB` : '–',
    ]),
  );
const total = (u: Record<string, Usage>, key: keyof Usage) =>
  Object.values(u).reduce((n, x) => n + x[key], 0);
const inRam = distinct(EXAMPLE) * PAGE_KIB;
const mine = (name: string) => (page: string) => EXAMPLE[name]!.includes(page);
const none = () => false;

export const scene: Scene = {
  title: 'Three bills for the same memory',
  note: 'The lesson’s example, counted by the tested model. Every cube is one 4 KiB page in RAM; c is code, l a library, h heap.',
  chapters: ['In RAM', 'RSS', 'PSS', 'USS', 'One leaves'],
  frames: [
    {
      chapter: 0,
      text: `Three processes, ${distinct(EXAMPLE)} pages in RAM: ${inRam} KiB. The amber ones exist once, and all three processes map them.`,
      ...draw(EXAMPLE, null, none, { 'in RAM': `${inRam} KiB` }),
    },
    {
      chapter: 1,
      text: `RSS counts every page a process has in RAM. The launcher has ${EXAMPLE.launcher!.length}, so ${all.launcher!.rss} KiB.`,
      ...draw(EXAMPLE, 'launcher', mine('launcher'), show(all, 'rss', 1)),
    },
    {
      chapter: 1,
      text: `Worker 1 has ${EXAMPLE.worker1!.length} pages. The five amber ones are counted again.`,
      ...draw(EXAMPLE, 'worker1', mine('worker1'), show(all, 'rss', 2)),
      ask: {
        question: 'Add up the three RSS values. How do they compare with RAM?',
        options: ['Equal', 'Larger', 'Smaller'],
        answer: 'Larger',
        why: 'Shared pages are counted once for each process that maps them.',
      },
    },
    {
      chapter: 1,
      text: `And once more for worker 2. The sum is ${total(all, 'rss')} KiB, for ${inRam} KiB of real memory.`,
      ...draw(EXAMPLE, 'worker2', mine('worker2'), show(all, 'rss')),
    },
    {
      chapter: 2,
      text: `PSS splits each page among the processes that map it. An amber page costs each of them ${PAGE_KIB}/${NAMES.length} KiB.`,
      ...draw(EXAMPLE, null, (p) => shared.includes(p), show(all, 'pss', 0)),
    },
    {
      chapter: 2,
      text: `Now the bills add up to ${total(all, 'pss')} KiB: the ${inRam} in RAM, less what rounding each bill down loses.`,
      ...draw(EXAMPLE, null, none, show(all, 'pss')),
    },
    {
      chapter: 3,
      text: 'USS counts only pages no one else maps. This is what the kernel gets back if the process exits.',
      ...draw(EXAMPLE, null, (p) => !shared.includes(p), show(all, 'uss')),
      ask: {
        question: 'Worker 2 exits. What happens to the launcher’s PSS?',
        options: ['It stays', 'It grows', 'It shrinks'],
        answer: 'It grows',
        why: 'The shared pages are now split between two processes, not three.',
      },
    },
    {
      chapter: 4,
      text: `Worker 2’s two heap pages are freed. The launcher did nothing, yet its PSS went from ${all.launcher!.pss} to ${after.launcher!.pss} KiB.`,
      ...draw(without, null, (p) => shared.includes(p), show(after, 'pss')),
    },
  ],
};
