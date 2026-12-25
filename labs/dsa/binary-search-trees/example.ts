import { fromLevelOrder } from '../binary-trees/model';
import {
  LESSON_KEYS,
  build,
  insert,
  isBst,
  isBstChildrenOnly,
  search,
  shapeOf,
  sortedKeys,
} from './model';
import { height } from '../binary-trees/model';

/** The tree the pitfall shows: every parent and child agree, the tree does not. */
export const CHILDREN_ONLY_TREE = [50, 30, 70, 20, 60] as const;

// TypeScript 6 / Node 24. Each line comes from the tested model.
export function binarySearchTreesExample(): string {
  const tree = build(LESSON_KEYS);
  const hit = search(tree.root, 40);
  const miss = search(tree.root, 65);
  const added = insert(build(LESSON_KEYS).root, 65);
  const increasing = [...LESSON_KEYS].sort((a, b) => a - b);
  const chain = build(increasing);
  const lastSearch = search(chain.root, 80);
  const two = (x: number) => x.toFixed(2);
  const local = fromLevelOrder(CHILDREN_ONLY_TREE);
  return [
    `insert ${LESSON_KEYS.join(', ')}: height ${height(tree.root)}, inorder ${sortedKeys(tree.root).join(' ')}, ${tree.compares} compares`,
    `search 40: ${hit.path.join(' → ')}, ${hit.found ? 'found' : 'not found'} in ${hit.path.length} compares`,
    `search 65: ${miss.path.join(' → ')}, ${miss.found ? 'found' : 'not found'}; insert puts it ${65 < added.path.at(-1)! ? 'left' : 'right'} of ${added.path.at(-1)}`,
    `the same keys in increasing order: height ${height(chain.root)}, ${chain.compares} compares to build; search 80 takes ${lastSearch.path.length}`,
    `average compares to find a key: ${two(shapeOf(LESSON_KEYS).averageHit)} in the lesson tree, ${two(shapeOf(increasing).averageHit)} in the chain`,
    `[${CHILDREN_ONLY_TREE.join(', ')}] passes the children-only check: ${isBstChildrenOnly(local)}; the full rule: ${isBst(local)}`,
  ].join('\n');
}
