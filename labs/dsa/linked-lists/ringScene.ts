// The lesson's second scene: unlinking a node the program already holds, from
// a singly linked list and from a doubly linked ring. All links are the
// tested model's.
import type { Block, Frame, Link, Scene } from '../../../src/lib/scene';
import {
  SENTINEL,
  fromValues,
  linkOrder,
  ringFromValues,
  unlinkHeldDoubly,
  unlinkHeldSingly,
  type PoolList,
  type RingNode,
} from './model';

const VALUES = [12, 24, 30, 36, 48];
export const HELD = VALUES.indexOf(36) + 1;
const single = fromValues(VALUES);
export const singly = unlinkHeldSingly(single, HELD);
const ring = ringFromValues(VALUES);
export const doubly = unlinkHeldDoubly(ring, HELD);
/** The ring after the first write: the predecessor's next. */
const half = ring.map((node, slot) =>
  slot === doubly.changed[0] ? doubly.ring[slot]! : node,
);
const nextLinks = (list: PoolList): Link[] =>
  list.nodes.flatMap(({ next }, slot) =>
    next === null
      ? []
      : [{ id: `next of ${slot}`, from: `node ${slot}`, to: `node ${next}` }],
  );
const ringLinks = (nodes: readonly RingNode[]): Link[] =>
  nodes.flatMap(({ next, prev }, slot) => [
    { id: `next of ${slot}`, from: `node ${slot}`, to: `node ${next}` },
    { id: `prev of ${slot}`, from: `node ${slot}`, to: `node ${prev}` },
  ]);

function frame(
  chapter: number,
  links: Link[],
  active: readonly number[],
  counts: { hops: number; writes: number; out?: boolean },
  text: string,
  ask?: Frame['ask'],
): Frame {
  return {
    chapter,
    text,
    ask,
    decks: [
      {
        id: 'list',
        x: 0,
        y: 0,
        cols: 5,
        rows: 4,
        open: true,
        label: chapter ? 'Ring, linked both ways' : 'Singly linked list',
        tone: chapter ? 'teal' : 'blue',
      },
    ],
    // Three nodes along the back and three, right to left, along the front.
    blocks: ['S', ...VALUES].map((label, slot): Block => ({
      id: `node ${slot}`,
      deck: 'list',
      col: slot < 3 ? slot * 2 : (5 - slot) * 2,
      row: slot < 3 ? 0 : 3,
      label: String(label),
      tone: slot === SENTINEL ? 'violet' : slot === HELD ? 'amber' : 'blue',
      state:
        counts.out && slot === HELD
          ? 'muted'
          : active.includes(slot)
            ? 'active'
            : undefined,
    })),
    tags: [{ id: 'held', deck: 'list', col: 2, label: 'held' }],
    links,
    stats: { 'links followed': counts.hops, 'links set': counts.writes },
  };
}
const walk = [SENTINEL, ...linkOrder(single)].slice(0, singly.hops + 1);

export const scene: Scene = {
  title: 'Unlink a node you already hold',
  note: 'The tested model. S is the sentinel. An arrow with two heads is two links: one node’s next and the other’s prev.',
  chapters: ['One link per node', 'Two links per node'],
  frames: [
    frame(
      0,
      nextLinks(single),
      [HELD],
      { hops: 0, writes: 0 },
      'A hash map handed the program the node for 36. It should leave the list.',
      {
        question: 'Which other node must the program reach first?',
        options: ['30, before it', '48, after it', 'None'],
        answer: '30, before it',
        why: 'The link to change belongs to 30, and 36 has no link back to it.',
      },
    ),
    ...[
      'So it walks from the sentinel. First 12.',
      'Then 24.',
      'Then 30, whose link leads to 36. Three hops to go back one place.',
    ].map((text, i) =>
      frame(
        0,
        nextLinks(single),
        [walk[i + 1]!],
        { hops: i + 1, writes: 0 },
        text,
      ),
    ),
    frame(
      0,
      nextLinks(singly.list),
      singly.changed,
      { hops: singly.hops, writes: singly.writes, out: true },
      'One write: 30 links past 36 to 48.',
    ),
    frame(
      1,
      ringLinks(ring),
      [HELD],
      { hops: 0, writes: 0 },
      'Now each node also links back, and the sentinel closes the ring. The program holds 36 again.',
      {
        question: 'How many nodes must it walk through this time?',
        options: ['None', 'One', 'Three'],
        answer: 'None',
        why: '36 names both neighbours itself: prev is 30, next is 48.',
      },
    ),
    frame(
      1,
      ringLinks(half),
      [doubly.changed[0]!],
      { hops: 0, writes: 1 },
      'It sets 30’s next to 48.',
    ),
    frame(
      1,
      ringLinks(doubly.ring),
      [doubly.changed[1]!],
      { hops: doubly.hops, writes: doubly.writes, out: true },
      'And 48’s prev to 30. The two are neighbours now. 36 still points at both, but no link leads to it.',
    ),
  ],
};
