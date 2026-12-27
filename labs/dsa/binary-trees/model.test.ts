import { describe, expect, it } from 'vitest';
import {
  LESSON_TREE,
  attachments,
  fromLevelOrder,
  height,
  leftChain,
  levelOrder,
  levels,
  perfectTree,
  size,
  toLevelOrder,
  traverse,
  treeFacts,
  type LevelList,
  type TreeNode,
} from './model';
import { binaryTreesExample } from './example';

const lesson = fromLevelOrder(LESSON_TREE);

/** A seeded generator, so random trees repeat run to run. */
function random(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

/** A random tree of n nodes, valued 1…n in creation order. */
function randomTree(n: number, next: () => number): TreeNode | null {
  if (n === 0) return null;
  const nodes: TreeNode[] = [{ value: 1, left: null, right: null }];
  const free: [TreeNode, 'left' | 'right'][] = [
    [nodes[0]!, 'left'],
    [nodes[0]!, 'right'],
  ];
  for (let value = 2; value <= n; value++) {
    const [parent, side] = free.splice(Math.floor(next() * free.length), 1)[0]!;
    const child: TreeNode = { value, left: null, right: null };
    parent[side] = child;
    free.push([child, 'left'], [child, 'right']);
  }
  return nodes[0]!;
}

function depths(root: TreeNode | null): Map<number, number> {
  const out = new Map<number, number>();
  const walk = (u: TreeNode | null, d: number): void => {
    if (!u) return;
    out.set(u.value, d);
    walk(u.left, d + 1);
    walk(u.right, d + 1);
  };
  walk(root, 0);
  return out;
}

describe('the lesson tree', () => {
  it('has the shape the figures draw', () => {
    expect(size(lesson)).toBe(7);
    expect(height(lesson)).toBe(3);
    expect(levels(lesson)).toEqual([[1], [2, 3], [4, 5, 6], [7]]);
    expect(lesson?.right?.left).toBeNull();
    expect(lesson?.left?.right?.left?.value).toBe(7);
    expect([...depths(lesson)]).toEqual([
      [1, 0],
      [2, 1],
      [4, 2],
      [5, 2],
      [7, 3],
      [3, 1],
      [6, 2],
    ]);
  });

  it('gives the four orders', () => {
    expect(treeFacts(LESSON_TREE)).toEqual({
      preorder: [1, 2, 4, 5, 7, 3, 6],
      inorder: [4, 2, 7, 5, 1, 3, 6],
      postorder: [4, 7, 5, 2, 6, 3, 1],
      levelOrder: [1, 2, 3, 4, 5, 6, 7],
      height: 3,
    });
  });

  it('keeps the queue the figure traces', () => {
    const walk = levelOrder(lesson);
    expect(walk.steps).toEqual([
      { visited: 1, queue: [2, 3] },
      { visited: 2, queue: [3, 4, 5] },
      { visited: 3, queue: [4, 5, 6] },
      { visited: 4, queue: [5, 6] },
      { visited: 5, queue: [6, 7] },
      { visited: 6, queue: [7] },
      { visited: 7, queue: [] },
    ]);
    expect(walk.maxQueue).toBe(3);
  });

  it('prints the example the lesson shows', () => {
    expect(binaryTreesExample()).toBe(
      [
        'tree [1, 2, 3, 4, 5, null, 6, null, null, 7]: 7 nodes, height 3',
        'levels: [1] [2, 3] [4, 5, 6] [7]',
        'preorder: 1 2 4 5 7 3 6',
        'inorder: 4 2 7 5 1 3 6',
        'postorder: 4 7 5 2 6 3 1',
        'level order: 1 2 3 4 5 6 7; the queue held at most 3',
        'deepest recursion: 4 calls here; 7 nodes in a left chain: 7; a perfect tree of 7: 3',
      ].join('\n'),
    );
  });
});

describe('reading a level-order list', () => {
  it('reads the empty tree, a single node and trailing nulls', () => {
    expect(fromLevelOrder([])).toBeNull();
    expect(fromLevelOrder([null])).toBeNull();
    expect(fromLevelOrder([9])).toEqual({ value: 9, left: null, right: null });
    expect(fromLevelOrder([1, 2, null, null, null])).toEqual(
      fromLevelOrder([1, 2]),
    );
  });

  it('pairs each entry with the waiting node it belongs to', () => {
    expect(
      attachments(LESSON_TREE).map((a) =>
        a.parent === null ? 'root' : `${a.side} of ${a.parent}`,
      ),
    ).toEqual([
      'root',
      'left of 1',
      'right of 1',
      'left of 2',
      'right of 2',
      'left of 3',
      'right of 3',
      'left of 4',
      'right of 4',
      'left of 5',
    ]);
    expect(attachments([])).toEqual([]);
    expect(() => attachments([null, 1])).toThrow(RangeError);
  });

  it('gives a null no children', () => {
    // 3 is the left child of 2, not a child of the missing left of 1.
    expect(toLevelOrder(fromLevelOrder([1, null, 2, 3]))).toEqual([
      1,
      null,
      2,
      3,
    ]);
    expect(fromLevelOrder([1, null, 2, 3])?.right?.left?.value).toBe(3);
  });

  it('refuses an entry with no node to attach to', () => {
    expect(() => fromLevelOrder([null, 1])).toThrow(RangeError);
    expect(() => fromLevelOrder([1, null, null, 2])).toThrow(RangeError);
    expect(() => fromLevelOrder([1, 2, 3, null, null, null, null, 4])).toThrow(
      'Entry 7 has no node to be a child of',
    );
  });

  it('refuses values that are not finite numbers', () => {
    expect(() => fromLevelOrder([Number.NaN])).toThrow(TypeError);
    expect(() => fromLevelOrder([1, Number.POSITIVE_INFINITY])).toThrow(
      TypeError,
    );
    expect(() => fromLevelOrder(['1'] as unknown as LevelList)).toThrow(
      TypeError,
    );
  });

  it('round-trips 300 seeded random trees', () => {
    const next = random(6);
    for (let trial = 0; trial < 300; trial++) {
      const tree = randomTree(Math.floor(next() * 40), next);
      const list = toLevelOrder(tree);
      expect(fromLevelOrder(list)).toEqual(tree);
      expect(list.at(-1) ?? 0).not.toBeNull();
    }
  });
});

it('leaves n + 1 empty child places in a tree of n nodes', () => {
  const empty = (u: TreeNode | null): number =>
    u ? empty(u.left) + empty(u.right) : 1;
  expect(empty(lesson)).toBe(8);
  const next = random(12);
  for (let trial = 0; trial < 200; trial++) {
    const tree = randomTree(1 + Math.floor(next() * 40), next);
    expect(empty(tree)).toBe(size(tree) + 1);
  }
});

describe('height', () => {
  it('counts edges, with −1 for an empty tree', () => {
    expect(height(null)).toBe(-1);
    expect(height(fromLevelOrder([5]))).toBe(0);
    for (const n of [1, 2, 7, 50]) expect(height(leftChain(n))).toBe(n - 1);
    for (const h of [0, 1, 2, 5]) {
      expect(height(perfectTree(h))).toBe(h);
      expect(size(perfectTree(h))).toBe(2 ** (h + 1) - 1);
    }
  });

  it('is the greatest depth, and there are height + 1 levels', () => {
    const next = random(11);
    for (let trial = 0; trial < 200; trial++) {
      const tree = randomTree(1 + Math.floor(next() * 40), next);
      expect(height(tree)).toBe(Math.max(...depths(tree).values()));
      expect(levels(tree)).toHaveLength(height(tree) + 1);
    }
  });
});

describe('the four orders', () => {
  it('visit every node exactly once', () => {
    const next = random(3);
    for (let trial = 0; trial < 200; trial++) {
      const n = Math.floor(next() * 40);
      const tree = randomTree(n, next);
      const all = Array.from({ length: n }, (_, i) => i + 1);
      for (const kind of ['preorder', 'inorder', 'postorder'] as const)
        expect([...traverse(tree, kind).order].sort((a, b) => a - b)).toEqual(
          all,
        );
      expect([...levelOrder(tree).order].sort((a, b) => a - b)).toEqual(all);
    }
  });

  it('place the root first, between its subtrees, or last', () => {
    const next = random(4);
    for (let trial = 0; trial < 200; trial++) {
      const tree = randomTree(1 + Math.floor(next() * 40), next)!;
      const left = size(tree.left);
      expect(traverse(tree, 'preorder').order[0]).toBe(tree.value);
      expect(traverse(tree, 'inorder').order[left]).toBe(tree.value);
      expect(traverse(tree, 'postorder').order.at(-1)).toBe(tree.value);
      expect(levelOrder(tree).order[0]).toBe(tree.value);
    }
  });

  it('visit level by level in level order', () => {
    const next = random(5);
    for (let trial = 0; trial < 200; trial++) {
      const tree = randomTree(Math.floor(next() * 40), next);
      expect(levelOrder(tree).order).toEqual(levels(tree).flat());
    }
  });

  it('read a chain in one direction or the other', () => {
    const chain = leftChain(4);
    expect(traverse(chain, 'preorder').order).toEqual([1, 2, 3, 4]);
    expect(traverse(chain, 'inorder').order).toEqual([4, 3, 2, 1]);
    expect(traverse(chain, 'postorder').order).toEqual([4, 3, 2, 1]);
    expect(levelOrder(chain).order).toEqual([1, 2, 3, 4]);
  });
});

describe('the space a traversal needs', () => {
  it('recurses height + 1 calls deep', () => {
    expect(traverse(null, 'preorder').maxFrames).toBe(0);
    const next = random(8);
    for (let trial = 0; trial < 200; trial++) {
      const tree = randomTree(1 + Math.floor(next() * 40), next);
      for (const kind of ['preorder', 'inorder', 'postorder'] as const)
        expect(traverse(tree, kind).maxFrames).toBe(height(tree) + 1);
    }
    expect(traverse(leftChain(1000), 'inorder').maxFrames).toBe(1000);
    expect(traverse(leftChain(1023), 'inorder').maxFrames).toBe(1023);
    expect(traverse(perfectTree(9), 'inorder').maxFrames).toBe(10);
    // 100,000 nodes filled level by level: height 16, so 17 calls deep.
    const filled = fromLevelOrder(
      Array.from({ length: 100_000 }, (_, i) => i + 1),
    );
    expect(height(filled)).toBe(16);
    expect(traverse(filled, 'preorder').maxFrames).toBe(17);
  });

  it('overflows the default stack on a long chain (Node 24.23.0)', () => {
    expect(() => traverse(leftChain(100_000), 'preorder')).toThrow(RangeError);
    expect(() => traverse(leftChain(100_000), 'preorder')).toThrow(
      'Maximum call stack size exceeded',
    );
  });

  it('holds a whole bottom level in the queue of a perfect tree', () => {
    for (const h of [0, 1, 2, 5, 9])
      expect(levelOrder(perfectTree(h)).maxQueue).toBe(2 ** h);
    for (const n of [1, 7, 1000, 1023])
      expect(levelOrder(leftChain(n)).maxQueue).toBe(1);
  });
});

it('does not mutate the list it reads', () => {
  const list = Object.freeze([...LESSON_TREE]);
  treeFacts(list);
  expect(list).toEqual(LESSON_TREE);
});
