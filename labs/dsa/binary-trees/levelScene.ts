// The lesson's second scene: level order with a queue, step by step from the
// tested model.
import type { Block, Frame, Scene } from '../../../src/lib/scene';
import { levelOrder, levels } from './model';
import { layout, root } from './scene';
import { drawTree, treeDeck } from './treeView';

export const walk = levelOrder(root);
const depthOf = (value: number) =>
  levels(root).findIndex((level) => level.includes(value));

function frame(
  chapter: number,
  step: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const visited = walk.order.slice(0, step);
  const now = visited.at(-1);
  const queue = step === 0 ? [walk.order[0]!] : walk.steps[step - 1]!.queue;
  const before = step < 2 ? [walk.order[0]!] : walk.steps[step - 2]!.queue;
  const tree = drawTree(root, {
    ...layout,
    look: (v) => ({
      tone: visited.includes(v)
        ? 'green'
        : queue.includes(v)
          ? 'amber'
          : 'blue',
      state: v === now ? 'active' : undefined,
    }),
  });
  return {
    chapter,
    text,
    ask,
    decks: [
      treeDeck(6),
      {
        id: 'queue',
        x: 2,
        y: 7.2,
        cols: walk.maxQueue + 1,
        label: 'Queue',
        tone: 'amber',
      },
    ],
    blocks: [
      ...tree.blocks,
      ...queue.map((v, col): Block => ({
        id: `waiting ${v}`,
        deck: 'queue',
        col,
        label: String(v),
        tone: 'amber',
        state: step > 0 && !before.includes(v) ? 'active' : undefined,
      })),
    ],
    edges: tree.edges,
    stats: {
      visited: visited.join(' ') || '–',
      depth: now === undefined ? '–' : depthOf(now),
    },
  };
}

export const scene: Scene = {
  title: 'Level by level with a queue',
  note: 'The tested model. Amber nodes are waiting in the queue, whose front is on the left; green ones have been visited.',
  chapters: ['The root', 'Depth 1', 'Depth 2 and 3'],
  frames: [
    frame(0, 0, 'The root waits in the queue, alone.'),
    frame(
      0,
      1,
      'Take the front, 1, and visit it. Its children 2 and 3 join the back.',
    ),
    frame(1, 2, '2 is next. Its children, 4 and 5, go behind 3.', {
      question: 'Which node is visited next?',
      options: ['4, the child of 2', '3'],
      answer: '3',
      why: 'The queue gives back what came first, and 3 has waited longer.',
    }),
    frame(
      1,
      3,
      '3 adds its one child, 6. Depth 1 is finished, and the queue holds exactly the nodes of depth 2.',
    ),
    frame(2, 4, '4 has no children, so the queue only shrinks.'),
    frame(2, 5, '5 adds 7, which has to wait for 6, the last node of depth 2.'),
    frame(2, 6, '6 has no children.'),
    frame(
      2,
      7,
      '7 is the only node at depth 3. The queue is empty, so every node has been visited, once.',
    ),
  ],
};
