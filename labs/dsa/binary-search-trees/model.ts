/**
 * Binary search trees: the ordering rule, search and insertion along one
 * path, and how the order of insertion decides the height and so the cost.
 *
 * Assumptions: keys are finite numbers compared with < and >, and a key is
 * stored at most once; inserting a key that is already present changes
 * nothing (as Open Data Structures' `add` returns false). There is no
 * rebalancing, so the shape depends only on the order of insertion. Costs
 * count key comparisons: one per node a search or insertion examines. The
 * nodes are the binary trees lesson's `TreeNode`.
 */
import { height, traverse, type TreeNode } from '../binary-trees/model';

export type { TreeNode };

/** The lesson's keys, in the order they are inserted. */
export const LESSON_KEYS = [50, 30, 70, 20, 40, 60, 80] as const;

function checkKey(key: unknown): number {
  if (typeof key !== 'number' || !Number.isFinite(key))
    throw new TypeError('Keys must be finite numbers');
  return key;
}

export interface Search {
  readonly found: boolean;
  /** The keys compared, from the root down. */
  readonly path: number[];
}

/** Follow one path down: left for a smaller key, right for a larger one. */
export function search(root: TreeNode | null, key: number): Search {
  checkKey(key);
  const path: number[] = [];
  let u = root;
  while (u) {
    path.push(u.value);
    if (key === u.value) return { found: true, path };
    u = key < u.value ? u.left : u.right;
  }
  return { found: false, path };
}

export interface Insert {
  readonly root: TreeNode;
  readonly inserted: boolean;
  /** The keys compared before the new node was attached. */
  readonly path: number[];
}

/** Search for the key and, if it is absent, attach it where the search ended. */
export function insert(root: TreeNode | null, key: number): Insert {
  checkKey(key);
  const node: TreeNode = { value: key, left: null, right: null };
  if (!root) return { root: node, inserted: true, path: [] };
  const path: number[] = [];
  let u = root;
  for (;;) {
    path.push(u.value);
    if (key === u.value) return { root, inserted: false, path };
    const side = key < u.value ? 'left' : 'right';
    const next = u[side];
    if (!next) {
      u[side] = node;
      return { root, inserted: true, path };
    }
    u = next;
  }
}

export interface Built {
  readonly root: TreeNode | null;
  /** Comparisons made by all the insertions together. */
  readonly compares: number;
  readonly duplicates: number;
}

/** Insert the keys one at a time into an empty tree. */
export function build(keys: readonly number[]): Built {
  let root: TreeNode | null = null;
  let compares = 0;
  let duplicates = 0;
  for (const key of keys) {
    const step = insert(root, key);
    root = step.root;
    compares += step.path.length;
    if (!step.inserted) duplicates++;
  }
  return { root, compares, duplicates };
}

/**
 * The ordering rule checked properly: every key in a node's left subtree is
 * smaller and every key in its right subtree larger. Each node must lie
 * between bounds inherited from all its ancestors.
 */
export function isBst(root: TreeNode | null): boolean {
  const ok = (u: TreeNode | null, low: number, high: number): boolean =>
    !u ||
    (low < u.value &&
      u.value < high &&
      ok(u.left, low, u.value) &&
      ok(u.right, u.value, high));
  return ok(root, -Infinity, Infinity);
}

/**
 * The mistake the lesson warns about: compare each node only with its own
 * children. It accepts trees whose deeper keys break the rule.
 */
export function isBstChildrenOnly(root: TreeNode | null): boolean {
  if (!root) return true;
  if (root.left && !(root.left.value < root.value)) return false;
  if (root.right && !(root.right.value > root.value)) return false;
  return isBstChildrenOnly(root.left) && isBstChildrenOnly(root.right);
}

/** The keys in increasing order: an inorder walk of a valid tree. */
export function sortedKeys(root: TreeNode | null): number[] {
  return traverse(root, 'inorder').order;
}

/** Comparisons for a successful search of every key, averaged. */
export function averageHitCompares(root: TreeNode | null): number {
  const keys = sortedKeys(root);
  if (keys.length === 0) return 0;
  const total = keys.reduce((sum, k) => sum + search(root, k).path.length, 0);
  return total / keys.length;
}

/** A seeded generator, so that "random" orders repeat run to run. */
export function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

/** The keys 1…n shuffled by Fisher–Yates with the given generator. */
export function shuffled(n: number, next: () => number): number[] {
  const keys = Array.from({ length: n }, (_, i) => i + 1);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [keys[i], keys[j]] = [keys[j]!, keys[i]!];
  }
  return keys;
}

/**
 * The order that builds the shortest tree from the keys 1…n: insert the
 * middle key, then the middles of each half, level by level.
 */
export function balancedOrder(n: number): number[] {
  const out: number[] = [];
  const queue: [number, number][] = [[1, n]];
  for (let head = 0; head < queue.length; head++) {
    const [lo, hi] = queue[head]!;
    if (lo > hi) continue;
    const mid = Math.floor((lo + hi) / 2);
    out.push(mid);
    queue.push([lo, mid - 1], [mid + 1, hi]);
  }
  return out;
}

export interface Shape {
  readonly height: number;
  readonly averageHit: number;
}

export function shapeOf(keys: readonly number[]): Shape {
  const { root } = build(keys);
  return { height: height(root), averageHit: averageHitCompares(root) };
}

/** Height and average hit cost over `trials` seeded random orders of 1…n. */
export function randomShapes(
  n: number,
  trials: number,
  seed: number,
): { meanHeight: number; meanAverageHit: number; maxHeight: number } {
  const next = seeded(seed);
  let heights = 0;
  let hits = 0;
  let maxHeight = 0;
  for (let t = 0; t < trials; t++) {
    const shape = shapeOf(shuffled(n, next));
    heights += shape.height;
    hits += shape.averageHit;
    maxHeight = Math.max(maxHeight, shape.height);
  }
  return {
    meanHeight: heights / trials,
    meanAverageHit: hits / trials,
    maxHeight,
  };
}

/** The lab contract: build from keys, then search for each query. */
export function bstRun(
  keys: readonly number[],
  queries: readonly number[],
): {
  inorder: number[];
  height: number;
  results: { found: boolean; compares: number }[];
} {
  for (const key of keys) checkKey(key);
  for (const query of queries) checkKey(query);
  const { root } = build(keys);
  return {
    inorder: sortedKeys(root),
    height: height(root),
    results: queries.map((q) => {
      const s = search(root, q);
      return { found: s.found, compares: s.path.length };
    }),
  };
}
