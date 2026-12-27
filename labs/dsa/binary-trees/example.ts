import {
  LESSON_TREE,
  fromLevelOrder,
  height,
  leftChain,
  levelOrder,
  levels,
  perfectTree,
  size,
  traverse,
} from './model';

// TypeScript 6 / Node 24. Each line comes from the tested model.
export function binaryTreesExample(): string {
  const root = fromLevelOrder(LESSON_TREE);
  const list = LESSON_TREE.map((v) => v ?? 'null').join(', ');
  const bfs = levelOrder(root);
  const frames = (t: ReturnType<typeof fromLevelOrder>) =>
    traverse(t, 'preorder').maxFrames;
  return [
    `tree [${list}]: ${size(root)} nodes, height ${height(root)}`,
    `levels: ${levels(root)
      .map((level) => `[${level.join(', ')}]`)
      .join(' ')}`,
    ...(['preorder', 'inorder', 'postorder'] as const).map(
      (kind) => `${kind}: ${traverse(root, kind).order.join(' ')}`,
    ),
    `level order: ${bfs.order.join(' ')}; the queue held at most ${bfs.maxQueue}`,
    `deepest recursion: ${frames(root)} calls here; 7 nodes in a left chain: ${frames(leftChain(7))}; a perfect tree of 7: ${frames(perfectTree(2))}`,
  ].join('\n');
}
