// The lesson's second scene: the same keys inserted in two orders. Every tree
// is built by the tested model.
import type { Frame, Scene } from '../../../src/lib/scene';
import { height } from '../binary-trees/model';
import { CHAIN, chainDeck, drawTree, treeDeck } from '../binary-trees/treeView';
import { LESSON_KEYS, build, search } from './model';

export const SORTED: readonly number[] = [...LESSON_KEYS].sort((a, b) => a - b);
const LAST = SORTED.at(-1)!;

function frame(
  chapter: number,
  count: number,
  text: string,
  look: { path?: boolean; ask?: Frame['ask'] } = {},
): Frame {
  const keys = (chapter === 0 ? LESSON_KEYS : SORTED).slice(0, count);
  const built = build(keys);
  const path = look.path ? search(built.root, LAST).path : [];
  const fresh = keys.at(-1);
  const drawn = drawTree(built.root, {
    ...(chapter === 0
      ? { x: (key) => (key - 50) / 9.5, top: 1.9, step: 1.45 }
      : {
          x: (key) => CHAIN * SORTED.indexOf(key) - 1,
          top: 1,
          step: CHAIN / 2,
        }),
    look: (v) => ({
      tone: path.includes(v) ? 'amber' : 'blue',
      state: (look.path ? path.includes(v) : v === fresh)
        ? 'active'
        : undefined,
    }),
    edge: (a, b) =>
      path.includes(a) && path.includes(b) ? 'active' : undefined,
  });
  return {
    chapter,
    text,
    ask: look.ask,
    decks: [chapter === 0 ? treeDeck(7) : chainDeck(SORTED.length)],
    ...drawn,
    stats: {
      keys: keys.length,
      height: height(built.root),
      'comparisons to build': built.compares,
    },
  };
}

export const mixed = build(LESSON_KEYS);
export const chain = build(SORTED);
export const scene: Scene = {
  title: 'Same keys, two shapes',
  note: 'The tested model. A new key is attached where a search for it ends, and nothing rebalances the tree.',
  chapters: ['A mixed order', 'Sorted order'],
  frames: [
    frame(0, 1, '50 arrives first, so it is the root for good.'),
    frame(0, 3, '30 goes to its left and 70 to its right.'),
    frame(
      0,
      7,
      '20, 40, 60 and 80 fill the next level. Seven keys fit in three levels.',
    ),
    frame(0, 7, `A search for ${LAST} compares three keys.`, { path: true }),
    frame(
      1,
      1,
      'Now insert the same keys from smallest to largest. 20 becomes the root.',
    ),
    frame(1, 2, '30 is larger than 20, so it goes right.', {
      ask: {
        question: 'Where does 40 go?',
        options: ['Left of 20', 'Right of 20, beside 30', 'Right of 30'],
        answer: 'Right of 30',
        why: 'It is larger than both, so its search goes right twice.',
      },
    }),
    frame(1, 3, 'Right of 30. Each key is larger than every key before it.'),
    frame(
      1,
      7,
      `So every key goes right, and the tree is a chain. Building it took ${chain.compares} comparisons instead of ${mixed.compares}.`,
    ),
    frame(
      1,
      7,
      `A search for ${LAST} compares all seven keys, as a linked list would.`,
      { path: true },
    ),
  ],
};
