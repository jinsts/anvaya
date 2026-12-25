/**
 * Binary trees: reading one from a level-order list, its height, the four
 * traversal orders and how deep a recursive traversal goes.
 *
 * Assumptions: each node holds a finite number and links to at most a left
 * and a right child; there are no parent links. Depth and height count edges,
 * so the root has depth 0, a leaf has height 0 and an empty tree has height −1
 * (the convention of Open Data Structures, section 6.1). A tree is written as
 * a level-order list: the root, then each node's left and right child in turn,
 * level by level, with null for a missing child. A null has no children of its
 * own, and nulls at the end of the list may be left out. Costs count node
 * visits and call frames; this is a counting model, not how a JavaScript
 * engine sizes its stack.
 */

export interface TreeNode {
  readonly value: number;
  left: TreeNode | null;
  right: TreeNode | null;
}

export type LevelList = readonly (number | null)[];

/** The lesson's tree: 1 at the root, 7 at depth 3. */
export const LESSON_TREE: LevelList = [1, 2, 3, 4, 5, null, 6, null, null, 7];

function node(value: number): TreeNode {
  return { value, left: null, right: null };
}

function checkEntry(entry: unknown, index: number): number | null {
  if (entry === null) return null;
  if (typeof entry !== 'number' || !Number.isFinite(entry))
    throw new TypeError(`Entry ${index} must be a finite number or null`);
  return entry;
}

/**
 * Build a tree from a level-order list. Nodes wait in a queue for their
 * children: each entry after the root is the next waiting node's left child,
 * then its right child. An entry with no node left to attach to is refused.
 */
export function fromLevelOrder(list: LevelList): TreeNode | null {
  if (list.length === 0) return null;
  const rootValue = checkEntry(list[0], 0);
  const root = rootValue === null ? null : node(rootValue);
  const waiting: TreeNode[] = root ? [root] : [];
  let head = 0;
  let side: 'left' | 'right' = 'left';
  for (let index = 1; index < list.length; index++) {
    const value = checkEntry(list[index], index);
    const parent = waiting[head];
    if (!parent)
      throw new RangeError(`Entry ${index} has no node to be a child of`);
    if (value !== null) {
      const child = node(value);
      parent[side] = child;
      waiting.push(child);
    }
    if (side === 'left') side = 'right';
    else {
      side = 'left';
      head++;
    }
  }
  return root;
}

export interface Attachment {
  readonly index: number;
  readonly value: number | null;
  /** The node this entry is a child of; null for the root. */
  readonly parent: number | null;
  readonly side: 'root' | 'left' | 'right';
}

/** Which node each entry of a valid level-order list belongs to. */
export function attachments(list: LevelList): Attachment[] {
  fromLevelOrder(list);
  const out: Attachment[] = [];
  if (list.length === 0) return out;
  out.push({ index: 0, value: list[0]!, parent: null, side: 'root' });
  const waiting: number[] = list[0] === null ? [] : [list[0]!];
  for (let index = 1; index < list.length; index++) {
    const value = list[index]!;
    const slot = index - 1;
    out.push({
      index,
      value,
      parent: waiting[Math.floor(slot / 2)]!,
      side: slot % 2 === 0 ? 'left' : 'right',
    });
    if (value !== null) waiting.push(value);
  }
  return out;
}

/** Write a tree back as a level-order list, without trailing nulls. */
export function toLevelOrder(root: TreeNode | null): (number | null)[] {
  if (!root) return [];
  const out: (number | null)[] = [root.value];
  const queue: TreeNode[] = [root];
  for (let head = 0; head < queue.length; head++) {
    for (const child of [queue[head]!.left, queue[head]!.right]) {
      out.push(child ? child.value : null);
      if (child) queue.push(child);
    }
  }
  while (out.at(-1) === null) out.pop();
  return out;
}

export function size(root: TreeNode | null): number {
  return root ? 1 + size(root.left) + size(root.right) : 0;
}

/** Edges on the longest path down from the root; −1 for an empty tree. */
export function height(root: TreeNode | null): number {
  return root ? 1 + Math.max(height(root.left), height(root.right)) : -1;
}

/** The values at each depth, from the root down, left to right. */
export function levels(root: TreeNode | null): number[][] {
  const out: number[][] = [];
  const walk = (u: TreeNode | null, depth: number): void => {
    if (!u) return;
    (out[depth] ??= []).push(u.value);
    walk(u.left, depth + 1);
    walk(u.right, depth + 1);
  };
  walk(root, 0);
  return out;
}

export type DepthOrder = 'preorder' | 'inorder' | 'postorder';

export interface Walk {
  readonly order: number[];
  /** The most calls on real nodes that were active at once. */
  readonly maxFrames: number;
}

/**
 * Recursive depth-first traversal. Each order makes the same two recursive
 * calls and differs only in when it records the node: before both calls
 * (preorder), between them (inorder) or after both (postorder).
 */
export function traverse(root: TreeNode | null, kind: DepthOrder): Walk {
  const order: number[] = [];
  let frames = 0;
  let maxFrames = 0;
  const visit = (u: TreeNode | null): void => {
    if (!u) return;
    frames++;
    maxFrames = Math.max(maxFrames, frames);
    if (kind === 'preorder') order.push(u.value);
    visit(u.left);
    if (kind === 'inorder') order.push(u.value);
    visit(u.right);
    if (kind === 'postorder') order.push(u.value);
    frames--;
  };
  visit(root);
  return { order, maxFrames };
}

export interface QueueStep {
  /** The node taken from the front of the queue. */
  readonly visited: number;
  /** The queue, front first, after its children were added. */
  readonly queue: number[];
}

export interface LevelWalk {
  readonly order: number[];
  readonly steps: QueueStep[];
  /** The most nodes the queue held at once. */
  readonly maxQueue: number;
}

/** Breadth-first (level-order) traversal with a queue. */
export function levelOrder(root: TreeNode | null): LevelWalk {
  const order: number[] = [];
  const steps: QueueStep[] = [];
  const queue: TreeNode[] = root ? [root] : [];
  let head = 0;
  let maxQueue = queue.length;
  while (head < queue.length) {
    const u = queue[head++]!;
    order.push(u.value);
    if (u.left) queue.push(u.left);
    if (u.right) queue.push(u.right);
    maxQueue = Math.max(maxQueue, queue.length - head);
    steps.push({
      visited: u.value,
      queue: queue.slice(head).map((w) => w.value),
    });
  }
  return { order, steps, maxQueue };
}

/** A tree of n nodes where every node is the left child of the one before. */
export function leftChain(n: number): TreeNode | null {
  let root: TreeNode | null = null;
  for (let value = n; value >= 1; value--) {
    const u = node(value);
    u.left = root;
    root = u;
  }
  return root;
}

/**
 * The perfect tree of height h: every level full, 2^(h+1) − 1 nodes, numbered
 * 1, 2, … in level order.
 */
export function perfectTree(h: number): TreeNode | null {
  const n = 2 ** (h + 1) - 1;
  return fromLevelOrder(Array.from({ length: n }, (_, i) => i + 1));
}

/** The lab contract: every order and the height, from a level-order list. */
export function treeFacts(list: LevelList): {
  preorder: number[];
  inorder: number[];
  postorder: number[];
  levelOrder: number[];
  height: number;
} {
  const root = fromLevelOrder(list);
  return {
    preorder: traverse(root, 'preorder').order,
    inorder: traverse(root, 'inorder').order,
    postorder: traverse(root, 'postorder').order,
    levelOrder: levelOrder(root).order,
    height: height(root),
  };
}
