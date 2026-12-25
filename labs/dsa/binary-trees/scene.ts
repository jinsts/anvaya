// The lesson's first scene: one recursive walk that records each node at three
// moments, which gives the three depth-first orders at once.
import type { Block, Frame, Scene } from '../../../src/lib/scene';
import { LESSON_TREE, fromLevelOrder, traverse, type TreeNode } from './model';
import { drawTree, treeDeck } from './treeView';

export const root = fromLevelOrder(LESSON_TREE)!;
const inorder = traverse(root, 'inorder').order;
export const layout = {
  x: (value: number) => (inorder.indexOf(value) - 3) * 1.05,
  top: 1.1,
  step: 1.28,
};

type Moment = 'before' | 'between' | 'after';
export interface Visit {
  node: number;
  moment: Moment;
}
/** Every node's three moments, in the order one walk reaches them. */
export function tour(u: TreeNode | null): Visit[] {
  if (!u) return [];
  return [
    { node: u.value, moment: 'before' },
    ...tour(u.left),
    { node: u.value, moment: 'between' },
    ...tour(u.right),
    { node: u.value, moment: 'after' },
  ];
}
export const visits = tour(root);
export const listed = (moment: Moment, count = visits.length) =>
  visits
    .slice(0, count)
    .filter((v) => v.moment === moment)
    .map((v) => v.node);

/** The walk after `count` of its moments, with `now` the node it is at. */
function frame(
  chapter: number,
  count: number,
  now: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const entered = listed('before', count);
  const done = listed('after', count);
  // A leaf is entered and left in one step; its call is shown as still open.
  const open = entered.filter(
    (v) => !done.includes(v) || (v === now && count < visits.length),
  );
  const tree = drawTree(root, {
    ...layout,
    look: (v) => ({
      tone: done.includes(v) ? 'green' : open.includes(v) ? 'amber' : 'blue',
      state: v === now ? 'active' : undefined,
    }),
  });
  const list = (moment: Moment) => listed(moment, count).join(' ') || '–';
  return {
    chapter,
    text,
    ask,
    decks: [
      treeDeck(6),
      {
        id: 'calls',
        x: 7.7,
        y: 2.2,
        cols: 1,
        label: 'Call stack',
        tone: 'amber',
      },
    ],
    blocks: [
      ...tree.blocks,
      ...open.map((v, z): Block => ({
        id: `call ${v}`,
        deck: 'calls',
        col: 0,
        z,
        label: String(v),
        tone: 'amber',
        state: v === now ? 'active' : undefined,
      })),
    ],
    edges: tree.edges,
    stats: {
      preorder: list('before'),
      inorder: list('between'),
      postorder: list('after'),
    },
  };
}

export const scene: Scene = {
  title: 'One walk, three orders',
  note: 'The tested model. Amber nodes have been entered and not finished; green ones are finished. The three lists fill up as the walk goes.',
  chapters: ['Down the left', 'Under 5', 'Over to the right'],
  frames: [
    frame(
      0,
      1,
      1,
      'The walk enters the root. Preorder records a node on the way in, so 1 is its first value.',
    ),
    frame(0, 2, 2, 'It calls itself on the left child. Preorder records 2.'),
    frame(
      0,
      5,
      4,
      '4 has no children, so nothing happens between entering and leaving it. All three lists record it now.',
      {
        question: 'The walk returns to 2. Which list records 2 now?',
        options: ['Preorder', 'Inorder', 'Postorder'],
        answer: 'Inorder',
        why: 'Its left subtree is finished and its right one is still to come: this is the moment between them.',
      },
    ),
    frame(0, 6, 2, 'Back at 2, between its subtrees: inorder records it.'),
    frame(1, 7, 5, 'Then the right child. Preorder records 5 on the way in.'),
    frame(
      1,
      10,
      7,
      '7 is a leaf and enters all three lists. Four calls are open, one per level, and it gets no deeper than this.',
    ),
    frame(
      1,
      12,
      5,
      '5 has no right child. Inorder records it, and postorder right after, as the walk leaves.',
    ),
    frame(
      1,
      13,
      2,
      'Both of 2’s subtrees are finished, so postorder can record 2.',
    ),
    frame(
      2,
      14,
      1,
      'The root’s left side is done. Inorder records 1, after every node to its left.',
    ),
    frame(
      2,
      16,
      3,
      '3 has no left child, so preorder and inorder record it together.',
    ),
    frame(2, 19, 6, 'The last leaf, 6, goes on all three lists.', {
      question: 'Which value does postorder record last?',
      options: ['6', '3', '1'],
      answer: String(listed('after').at(-1)),
      why: 'The root can finish only when both of its subtrees have.',
    }),
    frame(
      2,
      21,
      1,
      '3 finishes, then the root. The same walk made all three lists; only the moment of recording differs.',
    ),
  ],
};
