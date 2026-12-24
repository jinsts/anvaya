// The lesson's animated scene: the eleven calls through the tested toy
// allocator. A page's deck shows its first slots only.
import type { Block, Deck, Frame, Scene, Tag } from '../../../src/lib/scene';
import { STEPPED, STEPPED_LIMIT, steps } from './heap';

export const states = steps(STEPPED, STEPPED_LIMIT);
const SLOTS = 4;
const CLASSES = [
  { kind: 64 as number | 'large', x: 0, y: 0, tone: 'blue' as const },
  { kind: 256 as number | 'large', x: 0, y: 2.9, tone: 'violet' as const },
  { kind: 'large' as number | 'large', x: 0, y: 5.8, tone: 'amber' as const },
];

/** Freed slots of held 64- and 256-byte pages, oldest first: the free list. */
export function freeSlots(k: number) {
  const list: { address: number; id: string }[] = [];
  const where: Record<string, number> = {};
  states.slice(0, k + 1).forEach(({ op, address, pages }) => {
    if (op.op === 'alloc') {
      where[op.id] = address!;
      const top = list.findIndex((f) => f.address === address);
      if (top >= 0) list.splice(top, 1);
    } else list.push({ address: where[op.id]!, id: op.id });
    for (const f of [...list])
      if (
        !pages.some(
          (p) =>
            p.kind !== 'large' &&
            f.address >= p.address &&
            f.address < p.address + 4096,
        )
      )
        list.splice(list.indexOf(f), 1);
  });
  return list;
}

function draw(k: number) {
  const state = states[k] ?? { pages: [], live: 0, held: 0 };
  const op = states[k]?.op;
  const decks: Deck[] = [];
  const blocks: Block[] = [];
  const tags: Tag[] = [];
  const free = k < 0 ? [] : freeSlots(k);
  for (const { kind, x, y, tone } of CLASSES) {
    const pages = state.pages.filter((p) => p.kind === kind);
    const id = kind === 'large' ? 'large' : `class ${kind}`;
    const large = kind === 'large';
    decks.push({
      id,
      x,
      y,
      cols: pages.length === 0 ? 1 : large ? 2 : SLOTS,
      label:
        pages.length === 0
          ? `${large ? 'Large' : `${kind}-byte`}: no page`
          : large
            ? 'Large block: its own 2 pages'
            : `One page of ${kind}-byte slots`,
      names: pages.length > 0 && !large ? ['0', '1', '2', '3'] : undefined,
      open: pages.length === 0,
      tone,
    });
    if (large) {
      const owner = STEPPED.find((o) => o.op === 'alloc' && o.size > 2048)!;
      if (pages.length > 0)
        blocks.push(
          ...[0, 1].map((col): Block => ({
            id: `${owner.id} ${col}`,
            deck: id,
            col,
            label: owner.id,
            tone,
            state: op?.id === owner.id ? 'active' : undefined,
          })),
        );
      continue;
    }
    const page = pages[0];
    page?.slots.slice(0, SLOTS).forEach((owner, col) => {
      if (owner)
        blocks.push({
          id: owner,
          deck: id,
          col,
          label: owner,
          tone,
          state: op?.id === owner ? 'active' : undefined,
        });
      const f = free.find(
        (s) => s.address === page.address + col * (kind as number),
      );
      if (f)
        blocks.push({
          id: `freed ${f.id}`,
          deck: id,
          col,
          label: f.id,
          tone,
          state: 'muted',
        });
    });
    const newest =
      page &&
      free.findLast(
        (f) => f.address >= page.address && f.address < page.address + 4096,
      );
    if (newest)
      tags.push({
        id: `list ${kind}`,
        deck: id,
        col: (newest.address - page!.address) / (kind as number),
        label: 'next free',
      });
  }
  return {
    decks,
    blocks,
    tags,
    stats: { live: `${state.live} B`, held: `${state.held} B` },
  };
}
const frame = (
  chapter: number,
  k: number,
  text: string,
  ask?: Frame['ask'],
): Frame => ({ chapter, text, ...draw(k), ask });
const last = states.at(-1)!;

export const scene: Scene = {
  title: 'Freed blocks, and the page that stays',
  note: 'The tested toy allocator. A 64-byte page has 64 slots and a 256-byte page 16; the first four are drawn. A faded cube is a freed slot.',
  chapters: ['Allocate', 'Free and reuse', 'A large block', 'One block left'],
  frames: [
    frame(
      0,
      -1,
      'The program has asked for nothing, so the allocator holds no page.',
    ),
    frame(
      0,
      0,
      'A wants 64 bytes. The allocator gets a whole page for this size and hands out the first slot.',
    ),
    frame(0, 1, 'B takes the next slot. The kernel is not involved.'),
    frame(
      0,
      2,
      'C asks for 48 bytes and gets a 64-byte slot. The other 16 are lost to rounding.',
    ),
    frame(
      0,
      3,
      'D wants 200 bytes: the 256-byte class, with a page of its own.',
    ),
    frame(
      1,
      4,
      'B is freed. Its slot goes on the free list; the page is still in use.',
      {
        question: 'E asks for 60 bytes. Which slot does it get?',
        options: ['Slot 1, where B was', 'Slot 3, never used'],
        answer: 'Slot 1, where B was',
        why: 'The free list is tried first, newest block first.',
      },
    ),
    frame(1, 5, 'E gets B’s old slot. Nothing had to be searched.'),
    frame(
      1,
      6,
      'D is freed. Nothing else is on its page, so the page goes back to the system.',
    ),
    frame(
      2,
      7,
      'F wants 5,000 bytes. That is no small size: it gets two whole pages from the system.',
    ),
    frame(2, 8, 'Freeing F gives both pages straight back.'),
    frame(3, 9, 'A is freed: another slot on the list.', {
      question:
        'C goes too, and only E stays: 60 bytes. How much is then held?',
      options: ['60 bytes', '64 bytes', '4,096 bytes'],
      answer: '4,096 bytes',
      why: 'The page can go back only when every slot on it is free.',
    }),
    frame(
      3,
      10,
      `${last.live} live bytes keep ${last.held.toLocaleString('en-US')} held. One small block pins its whole page.`,
    ),
  ],
};
