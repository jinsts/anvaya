import { describe, expect, it } from 'vitest';
import { insertWithGrowth } from '../arrays/operations';
import { linkedListsExample } from './example';
import {
  INSERTED,
  READINGS,
  REMOVED_AT,
  SENTINEL,
  applyOperations,
  fromValues,
  insertAt,
  linkOrder,
  removeAt,
  reverseLinks,
  ringFromValues,
  ringValues,
  toValues,
  unlinkHeldDoubly,
  unlinkHeldSingly,
  type Operation,
  type PoolList,
} from './model';

/** Slots reachable from the sentinel, stopping at the end or at a repeat. */
function reachable(list: PoolList): number[] {
  const seen: number[] = [];
  let slot = list.nodes[SENTINEL]!.next;
  while (slot !== null && !seen.includes(slot)) {
    seen.push(slot);
    slot = list.nodes[slot]!.next;
  }
  return seen;
}

describe('a list in a node pool', () => {
  it('allocates the readings in slots 1–4 behind the sentinel in slot 0', () => {
    const list = fromValues(READINGS);
    expect(list.nodes).toEqual([
      { value: null, next: 1 },
      { value: 12, next: 2 },
      { value: 24, next: 3 },
      { value: 36, next: 4 },
      { value: 48, next: null },
    ]);
    expect(linkOrder(fromValues([]))).toEqual([]);
  });
  it('refuses to walk links that form a cycle', () => {
    const list = fromValues([1, 2]);
    list.nodes[2]!.next = 1;
    expect(() => linkOrder(list)).toThrow('The links form a cycle');
  });
});

describe('the lesson’s two operations', () => {
  const start = fromValues(READINGS);
  const inserted = insertAt(start, INSERTED.at, INSERTED.value);
  it('inserts 30 at position 2 with two hops and two writes', () => {
    expect(inserted.hops).toBe(2);
    expect(inserted.writes).toBe(2);
    // The new node lives in slot 5 but sits third in link order.
    expect(inserted.list.nodes[5]).toEqual({ value: 30, next: 3 });
    expect(inserted.list.nodes[2]).toEqual({ value: 24, next: 5 });
    expect(inserted.changed).toEqual([5, 2]);
    expect(linkOrder(inserted.list)).toEqual([1, 2, 5, 3, 4]);
    expect(toValues(start)).toEqual([12, 24, 36, 48]); // input untouched
  });
  it('removes 36 with three hops and one write; its node is left unreachable', () => {
    const removed = removeAt(inserted.list, REMOVED_AT);
    expect([removed.hops, removed.writes]).toEqual([3, 1]);
    expect(removed.changed).toEqual([5]);
    expect(removed.list.nodes[5]!.next).toBe(4);
    expect(removed.list.nodes[3]).toEqual({ value: 36, next: 4 });
    expect(linkOrder(removed.list)).toEqual([1, 2, 5, 4]);
    expect(toValues(removed.list)).toEqual([12, 24, 30, 48]);
  });
  it('totals 5 hops and 3 writes, and ends where the arrays lesson ends', () => {
    expect(
      applyOperations(READINGS, [
        { op: 'insert', ...INSERTED },
        { op: 'remove', at: REMOVED_AT },
      ]),
    ).toEqual({ values: [12, 24, 30, 48], hops: 5, writes: 3 });
  });
  it('the arrays lesson pays in moved values for the same insertion', () => {
    expect(insertWithGrowth([...READINGS], 4, 2, 30)).toMatchObject({
      copies: 4,
      shifts: 2,
    });
  });
});

describe('reaching against shifting', () => {
  it('trades the array’s n − p shifts for the list’s p hops', () => {
    const n = 8;
    const values = Array.from({ length: n }, (_, k) => k + 1);
    for (let p = 0; p <= n; p++) {
      expect(insertAt(fromValues(values), p, 0).hops).toBe(p);
      expect(insertWithGrowth(values, 16, p, 0).shifts).toBe(n - p);
      expect(insertAt(fromValues(values), p, 0).writes).toBe(2);
    }
  });
  it('the list does less work before position 4, ties at 4 and does more after', () => {
    const n = 8;
    const values = Array.from({ length: n }, (_, k) => k + 1);
    const compare = (p: number) =>
      Math.sign(
        insertAt(fromValues(values), p, 0).hops -
          insertWithGrowth(values, 16, p, 0).shifts,
      );
    const positions = Array.from({ length: n + 1 }, (_, p) => p);
    expect(positions.filter((p) => compare(p) < 0)).toEqual([0, 1, 2, 3]);
    expect(positions.filter((p) => compare(p) === 0)).toEqual([4]);
    expect(positions.filter((p) => compare(p) > 0)).toEqual([5, 6, 7, 8]);
  });
  it('agrees with array splicing on 500 random operation sequences', () => {
    let seed = 7;
    const random = (limit: number) => {
      seed = (seed * 1103515245 + 12345) % 2 ** 31;
      return seed % limit;
    };
    for (let run = 0; run < 500; run++) {
      const values = Array.from({ length: random(6) }, () => random(100));
      const expected = [...values];
      const operations: Operation[] = [];
      let hops = 0;
      let writes = 0;
      for (let step = 0; step < 6; step++) {
        if (expected.length && random(2)) {
          const at = random(expected.length);
          operations.push({ op: 'remove', at });
          expected.splice(at, 1);
          hops += at;
          writes += 1;
        } else {
          const at = random(expected.length + 1);
          const value = random(100);
          operations.push({ op: 'insert', at, value });
          expected.splice(at, 0, value);
          hops += at;
          writes += 2;
        }
      }
      expect(applyOperations(values, operations)).toEqual({
        values: expected,
        hops,
        writes,
      });
    }
  });
});

describe('relinking a whole list', () => {
  it('reverses five readings with six writes and no new node', () => {
    const list = fromValues([12, 24, 30, 36, 48]);
    const reversed = reverseLinks(list);
    expect(toValues(reversed.list)).toEqual([48, 36, 30, 24, 12]);
    expect(reversed.writes).toBe(6);
    expect(reversed.list.nodes).toHaveLength(list.nodes.length);
    expect(reversed.list.nodes[SENTINEL]!.next).toBe(5);
  });
  it('writes each value node’s link once, in walk order, then the sentinel’s', () => {
    const reversed = reverseLinks(fromValues([12, 24, 30, 36, 48]));
    expect(reversed.changed).toEqual([1, 2, 3, 4, 5, SENTINEL]);
    expect(reversed.hops).toBe(4);
  });
  it('reverses an empty and a one-node list', () => {
    expect(reverseLinks(fromValues([])).writes).toBe(1);
    expect(toValues(reverseLinks(fromValues([7])).list)).toEqual([7]);
  });
});

describe('unlinking a node you already hold', () => {
  const values = [12, 24, 30, 36, 48];
  it('walks to the predecessor in a singly linked list', () => {
    const singly = unlinkHeldSingly(fromValues(values), 4);
    expect([singly.hops, singly.writes]).toEqual([3, 1]);
    expect(singly.changed).toEqual([3]);
    expect(toValues(singly.list)).toEqual([12, 24, 30, 48]);
    expect(() => unlinkHeldSingly(fromValues(values), 9)).toThrow(RangeError);
  });
  it('needs no walk, and two writes, in a doubly linked ring', () => {
    const ring = ringFromValues(values);
    expect(ringValues(ring)).toEqual(values);
    expect(ring[SENTINEL]).toEqual({ value: null, next: 1, prev: 5 });
    const doubly = unlinkHeldDoubly(ring, 4);
    expect([doubly.hops, doubly.writes]).toEqual([0, 2]);
    // 30's next and 48's prev change; every prev link still agrees.
    expect(doubly.changed).toEqual([3, 5]);
    expect(ringValues(doubly.ring)).toEqual([12, 24, 30, 48]);
    // The unlinked node still names its old neighbours; nothing leads to it.
    expect(doubly.ring[4]).toEqual({ value: 36, next: 5, prev: 3 });
    expect(doubly.ring.some((node) => node.next === 4 || node.prev === 4)).toBe(
      false,
    );
    expect(ringValues(ring)).toEqual(values); // input untouched
    expect(() => unlinkHeldDoubly(ring, SENTINEL)).toThrow(RangeError);
  });
  it('unlinks the first and last nodes with the same two writes', () => {
    const ring = ringFromValues(values);
    expect(ringValues(unlinkHeldDoubly(ring, 1).ring)).toEqual([
      24, 30, 36, 48,
    ]);
    expect(ringValues(unlinkHeldDoubly(ring, 5).ring)).toEqual([
      12, 24, 30, 36,
    ]);
    expect(ringValues(unlinkHeldDoubly(ringFromValues([7]), 1).ring)).toEqual(
      [],
    );
    expect(ringValues(ringFromValues([]))).toEqual([]);
  });
});

describe('pitfalls', () => {
  it('writing the predecessor’s link first loses the rest of the list', () => {
    // The two writes of insertAt in the wrong order: 24 links to the new node,
    // then the new node copies 24's link, which now points at itself.
    const list = fromValues(READINGS);
    const before = 2;
    const slot = list.nodes.length;
    list.nodes.push({ value: INSERTED.value, next: null });
    list.nodes[before]!.next = slot;
    list.nodes[slot]!.next = list.nodes[before]!.next;
    expect(reachable(list)).toEqual([1, 2, 5]);
    expect(() => linkOrder(list)).toThrow('The links form a cycle');
  });
  it('the sentinel is the predecessor at the front and in an empty list', () => {
    const front = insertAt(fromValues(READINGS), 0, 6);
    expect(front.changed).toEqual([5, SENTINEL]);
    const empty = insertAt(fromValues([]), 0, 9);
    expect([empty.hops, empty.writes]).toEqual([0, 2]);
    expect(empty.changed).toEqual([1, SENTINEL]);
    expect(removeAt(front.list, 0).changed).toEqual([SENTINEL]);
  });
  it('changing position p needs the node at p − 1', () => {
    // Removing 36 at position 3 rewrites the link of 30, at position 2.
    const inserted = insertAt(
      fromValues(READINGS),
      INSERTED.at,
      INSERTED.value,
    );
    const removed = removeAt(inserted.list, REMOVED_AT);
    expect(removed.list.nodes[removed.changed[0]!]!.value).toBe(30);
  });
});

describe('positions are validated', () => {
  it('refuses positions outside the list and removal from an empty one', () => {
    const list = fromValues([1, 2, 3]);
    expect(() => insertAt(list, 4, 0)).toThrow(RangeError);
    expect(() => insertAt(list, -1, 0)).toThrow(RangeError);
    expect(() => removeAt(list, 3)).toThrow(RangeError);
    expect(() => removeAt(fromValues([]), 0)).toThrow(
      'Cannot remove from an empty list',
    );
  });
});

describe('practice reveals', () => {
  it('card 01: remove at 2 from [7, 8, 9], then insert 6 at 0', () => {
    expect(
      applyOperations(
        [7, 8, 9],
        [
          { op: 'remove', at: 2 },
          { op: 'insert', at: 0, value: 6 },
        ],
      ),
    ).toEqual({ values: [6, 7, 8], hops: 2, writes: 3 });
  });
  it('README example: insert 2 at 1 into [1, 3]', () => {
    expect(
      applyOperations([1, 3], [{ op: 'insert', at: 1, value: 2 }]),
    ).toEqual({ values: [1, 2, 3], hops: 1, writes: 2 });
  });
});

describe('verified lesson output', () => {
  it('prints exactly what the lesson shows', () => {
    expect(linkedListsExample()).toBe(
      'start: [12, 24, 36, 48]  links: #1 → #2 → #3 → #4\ninsert 30 at 2: 2 hops, 2 writes, new node in slot #5\n  [12, 24, 30, 36, 48]  links: #1 → #2 → #5 → #3 → #4\nremove at 3: 3 hops, 1 write\n  [12, 24, 30, 48]  links: #1 → #2 → #5 → #4',
    );
  });
});
