// The lesson's first scene: a search that hits, and one that misses and shows
// where an insertion goes. Paths come from the tested model.
import type { Block, Frame, Scene } from '../../../src/lib/scene';
import { drawTree, treeDeck } from '../binary-trees/treeView';
import { place } from '../../../src/lib/scene';
import { LESSON_KEYS, build, insert, search } from './model';

export const HIT = 40;
export const MISS = 65;
const tree = () => build(LESSON_KEYS).root!;
export const hit = search(tree(), HIT);
export const miss = search(tree(), MISS);
export const grown = insert(tree(), MISS);

const layout = { x: (key: number) => (key - 50) / 9.5, top: 1.6, step: 1.35 };

function frame(
  chapter: number,
  key: number,
  /** Keys compared so far. */
  path: readonly number[],
  text: string,
  look: { at?: 'node' | 'gap' | 'attached'; ask?: Frame['ask'] } = {},
): Frame {
  const { at = 'node', ask } = look;
  const now = path.at(-1);
  const drawn = drawTree(at === 'attached' ? grown.root : tree(), {
    ...layout,
    look: (v) =>
      v === key && at === 'attached'
        ? { tone: 'rose', state: 'active' }
        : {
            tone: path.includes(v) ? 'amber' : 'blue',
            state: v === now && at === 'node' ? 'active' : undefined,
          },
    edge: (a, b) =>
      path.includes(a) && (path.includes(b) || (at === 'attached' && b === key))
        ? 'active'
        : undefined,
  });
  // The key being looked for rides on top of the node it is compared with.
  const probe: Block[] =
    at === 'attached'
      ? []
      : [
          {
            id: 'probe',
            deck: 'tree',
            ...place(
              layout.x(at === 'gap' ? key : now!),
              layout.top +
                layout.step * (at === 'gap' ? path.length : path.length - 1),
            ),
            z: at === 'gap' ? 0 : 1,
            label: String(key),
            tone: 'rose',
            state: at === 'gap' ? 'muted' : undefined,
          },
        ];
  return {
    chapter,
    text,
    ask,
    decks: [treeDeck(7)],
    blocks: [...drawn.blocks, ...probe],
    edges: drawn.edges,
    stats: { 'looking for': key, 'keys compared': path.length },
  };
}

export const scene: Scene = {
  title: 'One path down',
  note: `The tested model, with the keys ${LESSON_KEYS.join(', ')} inserted in that order. The key being searched for sits on the node it is compared with.`,
  chapters: [`Find ${HIT}`, `Look for ${MISS}`, `Insert ${MISS}`],
  frames: [
    frame(
      0,
      HIT,
      hit.path.slice(0, 1),
      '40 is smaller than 50, so it can only be on the left. The whole right side is ruled out.',
    ),
    frame(0, HIT, hit.path.slice(0, 2), '40 is larger than 30: go right.'),
    frame(
      0,
      HIT,
      hit.path,
      'Found, after three of the seven keys. No search in this tree needs more.',
    ),
    frame(
      1,
      MISS,
      miss.path.slice(0, 1),
      '65 is larger than 50, so this time the left side is ruled out.',
    ),
    frame(1, MISS, miss.path.slice(0, 2), '65 is smaller than 70: go left.'),
    frame(1, MISS, miss.path, '65 is larger than 60: go right.', {
      ask: {
        question: '60 has no right child. What does that mean?',
        options: [
          '65 is not in the tree',
          'The search must try another branch',
        ],
        answer: '65 is not in the tree',
        why: 'Every comparison ruled out one side for good, so this was the only place 65 could be.',
      },
    }),
    frame(
      1,
      MISS,
      miss.path,
      'The path ends at an empty place. The search reports a miss without looking at the other four keys.',
      { at: 'gap' },
    ),
    frame(
      2,
      MISS,
      miss.path,
      'To insert 65, attach it right there. One link changes, and no other key moves.',
      { at: 'attached' },
    ),
  ],
};
