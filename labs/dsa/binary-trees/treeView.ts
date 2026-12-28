// Lays a binary tree out for a scene: the root at the top, each depth one row
// lower, and left children to the left. Used by both tree lessons.
import {
  place,
  type Block,
  type Deck,
  type Edge,
} from '../../../src/lib/scene';
import type { TreeNode } from './model';

export interface Drawing {
  /** Cells right of the middle for each value. */
  x: (value: number) => number;
  /** Cells below the platform's top corner, and between depths. */
  top: number;
  step: number;
  look?: (value: number) => Pick<Block, 'tone' | 'state'>;
  edge?: (parent: number, child: number) => Edge['state'];
}

export const treeDeck = (size: number, label = 'Tree'): Deck => ({
  id: 'tree',
  x: 0,
  y: 0,
  cols: size,
  rows: size,
  open: true,
  label,
  tone: 'blue',
});

/** A long platform for a chain, on which each depth is `CHAIN` cells along. */
export const CHAIN = 1.6;
export const chainDeck = (nodes: number, label = 'Tree'): Deck => ({
  ...treeDeck(3, label),
  x: -2,
  y: 2,
  cols: Math.ceil(CHAIN * (nodes - 1) + 1),
});

export const nodeId = (value: number) => `node ${value}`;

export function drawTree(
  root: TreeNode | null,
  { x, top, step, look, edge }: Drawing,
): { blocks: Block[]; edges: Edge[] } {
  const blocks: Block[] = [];
  const edges: Edge[] = [];
  const draw = (u: TreeNode, depth: number, parent: TreeNode | null) => {
    blocks.push({
      id: nodeId(u.value),
      deck: 'tree',
      ...place(x(u.value), top + step * depth),
      label: String(u.value),
      tone: 'blue',
      ...look?.(u.value),
    });
    if (parent)
      edges.push({
        id: `edge ${parent.value} ${u.value}`,
        from: nodeId(parent.value),
        to: nodeId(u.value),
        state: edge?.(parent.value, u.value),
      });
    if (u.left) draw(u.left, depth + 1, u);
    if (u.right) draw(u.right, depth + 1, u);
  };
  if (root) draw(root, 0, null);
  return { blocks, edges };
}
