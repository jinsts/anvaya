// A singly linked list kept in a node pool, so a figure can show where each
// node lives as well as the order its links give (TypeScript 6 / Node 24).
// Slot 0 holds a sentinel: a node with no value whose link points at the first
// value, so inserting or removing at the front needs no special case.
// Cost model: following one link is a hop and setting one link is a write;
// each costs one unit, like an indexed access in the arrays lesson. There is
// no tail pointer. Each operation copies the pool and returns the copy, so a
// figure can show the list before and after; that copy is bookkeeping and is
// not counted. It teaches the mechanism, not how any runtime lays out objects
// in memory.

export interface PoolNode {
  /** null for the sentinel. */
  value: number | null;
  /** The slot of the next node, or null at the end of the list. */
  next: number | null;
}

export interface PoolList {
  /** Nodes in allocation order; slot 0 is the sentinel. */
  nodes: PoolNode[];
}

export const SENTINEL = 0;

/** Build a list whose nodes are allocated in the order of values. */
export function fromValues(values: readonly number[]): PoolList {
  const nodes: PoolNode[] = [{ value: null, next: values.length ? 1 : null }];
  values.forEach((value, k) =>
    nodes.push({ value, next: k + 1 < values.length ? k + 2 : null }),
  );
  return { nodes };
}

/** The slots of the value nodes in link order, starting after the sentinel. */
export function linkOrder(list: PoolList): number[] {
  const order: number[] = [];
  let slot = list.nodes[SENTINEL]!.next;
  while (slot !== null) {
    if (order.length >= list.nodes.length)
      throw new Error('The links form a cycle');
    order.push(slot);
    slot = list.nodes[slot]!.next;
  }
  return order;
}

export function toValues(list: PoolList): number[] {
  return linkOrder(list).map((slot) => list.nodes[slot]!.value!);
}

export interface Change {
  list: PoolList;
  /** Links followed from the sentinel to reach the predecessor. */
  hops: number;
  /** Links set. */
  writes: number;
  /** The slots whose link was set, in order. */
  changed: number[];
}

function checkPosition(position: number, limit: number) {
  if (!Number.isInteger(position) || position < 0 || position > limit)
    throw new RangeError(`Position must be an integer from 0 to ${limit}`);
}

/** Follow `position` links from the sentinel: the predecessor of that position. */
function predecessor(list: PoolList, position: number): number {
  let slot = SENTINEL;
  for (let hop = 0; hop < position; hop++) slot = list.nodes[slot]!.next!;
  return slot;
}

const copy = (list: PoolList): PoolList => ({
  nodes: list.nodes.map((node) => ({ ...node })),
});

/**
 * Insert a value so that it ends up at `position` (0 to length). The new node
 * goes in a fresh slot at the end of the pool. Two writes: the new node links
 * to the predecessor's successor, then the predecessor links to the new node.
 */
export function insertAt(
  list: PoolList,
  position: number,
  value: number,
): Change {
  checkPosition(position, linkOrder(list).length);
  const result = copy(list);
  const before = predecessor(result, position);
  const slot = result.nodes.length;
  result.nodes.push({ value, next: result.nodes[before]!.next });
  result.nodes[before]!.next = slot;
  return { list: result, hops: position, writes: 2, changed: [slot, before] };
}

/**
 * Remove the value at `position` (0 to length − 1). One write: the
 * predecessor links past it. The removed node keeps its slot and its own link
 * but is no longer reachable from the sentinel.
 */
export function removeAt(list: PoolList, position: number): Change {
  const length = linkOrder(list).length;
  if (length === 0) throw new RangeError('Cannot remove from an empty list');
  checkPosition(position, length - 1);
  const result = copy(list);
  const before = predecessor(result, position);
  const removed = result.nodes[before]!.next!;
  result.nodes[before]!.next = result.nodes[removed]!.next;
  return { list: result, hops: position, writes: 1, changed: [before] };
}

/**
 * Reverse the list by relinking, in one walk with two references: the node
 * before and the current node. Each value node's old link is saved before it
 * is overwritten to point backwards; then the sentinel links to the old last
 * node. No node moves or is copied, and the walk needs O(1) extra space
 * (`changed` only records the writes for the figure and tests).
 */
export function reverseLinks(list: PoolList): Change {
  const result = copy(list);
  const changed: number[] = [];
  let previous: number | null = null;
  let slot = result.nodes[SENTINEL]!.next;
  let hops = 0;
  while (slot !== null) {
    const next: number | null = result.nodes[slot]!.next; // save it first
    result.nodes[slot]!.next = previous;
    changed.push(slot);
    previous = slot;
    slot = next;
    if (slot !== null) hops++;
  }
  result.nodes[SENTINEL]!.next = previous;
  changed.push(SENTINEL);
  return { list: result, hops, writes: changed.length, changed };
}

/**
 * Unlink a node you already hold in a singly linked list. The node has no link
 * back, so its predecessor is found by walking from the sentinel until a link
 * points at the held slot; then one link changes.
 */
export function unlinkHeldSingly(list: PoolList, slot: number): Change {
  let before = SENTINEL;
  let hops = 0;
  while (list.nodes[before]!.next !== slot) {
    const next = list.nodes[before]!.next;
    if (next === null || slot === SENTINEL)
      throw new RangeError('That slot is not in the list');
    before = next;
    hops++;
  }
  const result = copy(list);
  result.nodes[before]!.next = result.nodes[slot]!.next;
  return { list: result, hops, writes: 1, changed: [before] };
}

/** A doubly linked node: a link to the next node and one to the previous. */
export interface RingNode {
  /** null for the sentinel. */
  value: number | null;
  next: number;
  prev: number;
}

/**
 * A doubly linked list closed into a ring by one sentinel in slot 0, as in
 * Open Data Structures' DLList: the sentinel's next is the first value and its
 * prev the last, so every value node has both neighbours. Slot k + 1 holds
 * values[k], the same slots as fromValues.
 */
export function ringFromValues(values: readonly number[]): RingNode[] {
  const n = values.length;
  return [
    { value: null, next: n ? 1 : SENTINEL, prev: n },
    ...values.map((value, k) => ({
      value,
      next: k + 1 < n ? k + 2 : SENTINEL,
      prev: k,
    })),
  ];
}

/** The values in next-link order, checking that every prev link agrees. */
export function ringValues(ring: readonly RingNode[]): number[] {
  const values: number[] = [];
  let slot = ring[SENTINEL]!.next;
  let before = SENTINEL;
  while (slot !== SENTINEL) {
    if (values.length >= ring.length) throw new Error('The links form a cycle');
    if (ring[slot]!.prev !== before)
      throw new Error(`Slot ${slot} does not link back to slot ${before}`);
    values.push(ring[slot]!.value!);
    before = slot;
    slot = ring[slot]!.next;
  }
  if (ring[SENTINEL]!.prev !== before)
    throw new Error('The sentinel does not link back to the last node');
  return values;
}

/**
 * Unlink a node you already hold in the ring: no walk, and two links change,
 * the predecessor's next and the successor's prev.
 */
export function unlinkHeldDoubly(
  ring: readonly RingNode[],
  slot: number,
): { ring: RingNode[]; hops: number; writes: number; changed: number[] } {
  if (slot === SENTINEL || !ring[slot])
    throw new RangeError('That slot is not in the list');
  const result = ring.map((node) => ({ ...node }));
  const { prev, next } = result[slot]!;
  result[prev]!.next = next;
  result[next]!.prev = prev;
  return { ring: result, hops: 0, writes: 2, changed: [prev, next] };
}

export type Operation =
  { op: 'insert'; at: number; value: number } | { op: 'remove'; at: number };

/**
 * The attempt lab's reference: apply the operations in order to a list built
 * from values, and total the hops and writes. The input is not mutated.
 */
export function applyOperations(
  values: readonly number[],
  operations: readonly Operation[],
): { values: number[]; hops: number; writes: number } {
  let list = fromValues(values);
  let hops = 0;
  let writes = 0;
  for (const operation of operations) {
    const change =
      operation.op === 'insert'
        ? insertAt(list, operation.at, operation.value)
        : removeAt(list, operation.at);
    list = change.list;
    hops += change.hops;
    writes += change.writes;
  }
  return { values: toValues(list), hops, writes };
}

/** The arrays lesson's readings, and the two operations both lessons trace. */
export const READINGS = [12, 24, 36, 48] as const;
export const INSERTED = { at: 2, value: 30 } as const;
export const REMOVED_AT = 3;
