// The lesson's animated scene: the arrays lesson's insertion and removal, done
// by rewriting links. Slots, links and counts are the tested model's.
import type { Block, Frame, Scene } from '../../../src/lib/scene';
import {
  INSERTED,
  READINGS,
  REMOVED_AT,
  SENTINEL,
  fromValues,
  insertAt,
  linkOrder,
  removeAt,
  type Change,
  type PoolList,
} from './model';

export const start = fromValues(READINGS);
export const inserted = insertAt(start, INSERTED.at, INSERTED.value);
export const removed = removeAt(inserted.list, REMOVED_AT);
const SLOTS = inserted.list.nodes.length;
export const label = (list: PoolList, slot: number) =>
  slot === SENTINEL ? 'S' : String(list.nodes[slot]!.value);

/** The list after the first `writes` of a change's writes. */
export function partway(from: PoolList, change: Change, writes: number) {
  const nodes = change.list.nodes.map(
    (node, slot) => from.nodes[slot] ?? { ...node, next: null },
  );
  for (const slot of change.changed.slice(0, writes))
    nodes[slot] = change.list.nodes[slot]!;
  return { nodes };
}

function frame(
  chapter: number,
  list: PoolList,
  options: { at?: number; wrote?: number; hops: number; writes: number },
  text: string,
  ask?: Frame['ask'],
): Frame {
  const reachable = [SENTINEL, ...linkOrder(list)];
  return {
    chapter,
    text,
    ask,
    decks: [
      {
        id: 'pool',
        x: 0,
        y: 0,
        cols: SLOTS,
        names: Array.from({ length: SLOTS }, (_, i) => `#${i}`),
        label: 'Slots in memory',
        tone: 'blue',
      },
    ],
    blocks: list.nodes.map((node, slot): Block => ({
      id: `node ${slot}`,
      deck: 'pool',
      col: slot,
      label: label(list, slot),
      tone:
        slot === SENTINEL
          ? 'violet'
          : node.value === INSERTED.value
            ? 'amber'
            : 'blue',
      state:
        slot === options.wrote
          ? 'active'
          : !reachable.includes(slot) &&
              node.next !== null &&
              options.at === undefined
            ? 'muted'
            : undefined,
    })),
    tags:
      options.at === undefined
        ? []
        : [{ id: 'walk', deck: 'pool', col: options.at, label: 'here' }],
    links: list.nodes.flatMap((node, slot) =>
      node.next === null
        ? []
        : [
            {
              id: `next of ${slot}`,
              from: `node ${slot}`,
              to: `node ${node.next}`,
              label: slot === options.wrote ? 'new' : undefined,
            },
          ],
    ),
    stats: { 'links followed': options.hops, 'links set': options.writes },
  };
}
const path = [SENTINEL, ...linkOrder(start)];
const later = [SENTINEL, ...linkOrder(inserted.list)];
const total = inserted.hops + removed.hops;

export const scene: Scene = {
  title: 'In and out without moving a value',
  note: 'The tested model: nodes sit in numbered slots, S is the sentinel, and an arrow is a node’s link to the next. One hop follows one link.',
  chapters: ['Walk', 'Insert 30', 'Remove 36'],
  frames: [
    frame(
      0,
      start,
      { at: path[0], hops: 0, writes: 0 },
      '30 should go in at position 2. The walk starts at the sentinel, the only node the list can name directly.',
    ),
    frame(
      0,
      start,
      { at: path[1], hops: 1, writes: 0 },
      'One link leads to 12.',
    ),
    frame(
      0,
      start,
      { at: path[2], hops: 2, writes: 0 },
      'The next leads to 24. The new value belongs right after it.',
    ),
    frame(
      1,
      partway(start, inserted, 0),
      { at: path[2], hops: 2, writes: 0 },
      'The new node takes a free slot, #5. Nothing has to make room, but nothing links to it yet.',
      {
        question: 'Which link must be set first?',
        options: ['24 to 30', '30 to 36'],
        answer: '30 to 36',
        why: '24 holds the only link to 36. Overwrite that first, and 36 and 48 are lost.',
      },
    ),
    frame(
      1,
      partway(start, inserted, 1),
      { at: path[2], wrote: inserted.changed[0], hops: 2, writes: 1 },
      '30 links to 36. For a moment two nodes point there.',
    ),
    frame(
      1,
      inserted.list,
      { at: path[2], wrote: inserted.changed[1], hops: 2, writes: 2 },
      '24 links to 30. The order is 12, 24, 30, 36, 48, though 30 sits in the last slot.',
    ),
    frame(
      2,
      inserted.list,
      { at: later[REMOVED_AT], hops: total, writes: 2 },
      'To remove 36, walk from the sentinel again. Three hops reach 30, the node before it.',
      {
        question: 'How many links must be set to remove 36?',
        options: ['One', 'Two', 'Three'],
        answer: 'One',
        why: '30 links past it, straight to 48.',
      },
    ),
    frame(
      2,
      removed.list,
      { wrote: removed.changed[0], hops: total, writes: 3 },
      '30 now links to 48. 36 still sits in slot #3 and still points at 48, but no link leads to it.',
    ),
  ],
};
