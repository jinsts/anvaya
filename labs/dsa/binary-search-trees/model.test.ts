import { describe, expect, it } from 'vitest';
import { fromLevelOrder, height, toLevelOrder } from '../binary-trees/model';
import {
  LESSON_KEYS,
  averageHitCompares,
  balancedOrder,
  bstRun,
  build,
  insert,
  isBst,
  isBstChildrenOnly,
  randomShapes,
  search,
  seeded,
  shapeOf,
  shuffled,
  sortedKeys,
} from './model';
import { CHILDREN_ONLY_TREE, binarySearchTreesExample } from './example';

const lesson = build(LESSON_KEYS);
const ascending = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

describe('the lesson tree', () => {
  it('has the shape the figures draw', () => {
    expect(toLevelOrder(lesson.root)).toEqual([50, 30, 70, 20, 40, 60, 80]);
    expect(height(lesson.root)).toBe(2);
    expect(lesson.compares).toBe(10);
    expect(isBst(lesson.root)).toBe(true);
  });

  it('searches one path for a hit and a miss', () => {
    expect(search(lesson.root, 40)).toEqual({
      found: true,
      path: [50, 30, 40],
    });
    expect(search(lesson.root, 65)).toEqual({
      found: false,
      path: [50, 70, 60],
    });
    expect(search(lesson.root, 50)).toEqual({ found: true, path: [50] });
    expect(search(null, 1)).toEqual({ found: false, path: [] });
  });

  it('inserts where the search ended, and ignores a duplicate', () => {
    const tree = build(LESSON_KEYS).root;
    const step = insert(tree, 65);
    expect(step.inserted).toBe(true);
    expect(step.path).toEqual([50, 70, 60]);
    expect(toLevelOrder(step.root)).toEqual([
      50,
      30,
      70,
      20,
      40,
      60,
      80,
      null,
      null,
      null,
      null,
      null,
      65,
    ]);
    const again = insert(step.root, 30);
    expect(again.inserted).toBe(false);
    expect(again.path).toEqual([50, 30]);
    expect(sortedKeys(again.root)).toEqual([20, 30, 40, 50, 60, 65, 70, 80]);
  });

  it('becomes a chain when the keys arrive in increasing order', () => {
    const chain = build([...LESSON_KEYS].sort((a, b) => a - b));
    expect(height(chain.root)).toBe(6);
    expect(chain.compares).toBe(21);
    expect(search(chain.root, 80).path).toHaveLength(7);
    expect(averageHitCompares(chain.root)).toBe(4);
    expect(averageHitCompares(lesson.root)).toBeCloseTo(17 / 7, 12);
  });

  it('prints the example the lesson shows', () => {
    expect(binarySearchTreesExample()).toBe(
      [
        'insert 50, 30, 70, 20, 40, 60, 80: height 2, inorder 20 30 40 50 60 70 80, 10 compares',
        'search 40: 50 → 30 → 40, found in 3 compares',
        'search 65: 50 → 70 → 60, not found; insert puts it right of 60',
        'the same keys in increasing order: height 6, 21 compares to build; search 80 takes 7',
        'average compares to find a key: 2.43 in the lesson tree, 4.00 in the chain',
        '[50, 30, 70, 20, 60] passes the children-only check: true; the full rule: false',
      ].join('\n'),
    );
  });
});

describe('the ordering rule', () => {
  it('holds after any sequence of insertions, and inorder is sorted', () => {
    const next = seeded(21);
    for (let trial = 0; trial < 300; trial++) {
      const keys = Array.from({ length: Math.floor(next() * 50) }, () =>
        Math.floor(next() * 40),
      );
      const { root, duplicates } = build(keys);
      const distinct = [...new Set(keys)].sort((a, b) => a - b);
      expect(isBst(root)).toBe(true);
      expect(sortedKeys(root)).toEqual(distinct);
      expect(duplicates).toBe(keys.length - distinct.length);
      for (let q = -1; q <= 40; q++)
        expect(search(root, q).found).toBe(distinct.includes(q));
    }
  });

  it('compares one key per level on the path', () => {
    const next = seeded(22);
    for (let trial = 0; trial < 200; trial++) {
      const { root } = build(shuffled(1 + Math.floor(next() * 60), next));
      for (const key of sortedKeys(root)) {
        const { path } = search(root, key);
        expect(path.length).toBeLessThanOrEqual(height(root) + 1);
        expect(path[0]).toBe(root!.value);
      }
    }
  });

  it('is broken by a tree that passes the children-only check', () => {
    const local = fromLevelOrder(CHILDREN_ONLY_TREE);
    expect(isBstChildrenOnly(local)).toBe(true);
    expect(isBst(local)).toBe(false);
    // 60 is in the left subtree of 50, so a search goes right and misses it.
    expect(search(local, 60)).toEqual({ found: false, path: [50, 70] });
    expect(isBst(fromLevelOrder([2, 2]))).toBe(false);
    expect(isBst(null)).toBe(true);
  });

  it('refuses keys that are not finite numbers', () => {
    expect(() => build([1, Number.NaN])).toThrow(TypeError);
    expect(() => search(lesson.root, Number.POSITIVE_INFINITY)).toThrow(
      TypeError,
    );
    expect(() => bstRun([1], [Number.NaN])).toThrow(TypeError);
  });
});

describe('height decides the cost', () => {
  it('builds the shortest tree from the middle-first order', () => {
    // A million keys middle first: height 19, so at most 20 compares.
    expect(height(build(balancedOrder(1_000_000)).root)).toBe(19);
    for (const n of [1, 2, 3, 7, 10, 127, 1023]) {
      const order = balancedOrder(n);
      expect([...order].sort((a, b) => a - b)).toEqual(ascending(n));
      expect(height(build(order).root)).toBe(Math.floor(Math.log2(n)));
    }
  });

  it('builds a chain from sorted keys, costing n(n − 1)/2 compares', () => {
    for (const n of [1, 2, 7, 127, 1023]) {
      const built = build(ascending(n));
      expect(height(built.root)).toBe(n - 1);
      expect(built.compares).toBe((n * (n - 1)) / 2);
      expect(averageHitCompares(built.root)).toBe((n + 1) / 2);
    }
  });

  it('gives random orders an average near 2 ln n, far from n / 2', () => {
    // Analytic cross-check: the expected compares for a hit in a tree built
    // from a random order of n keys is 2(1 + 1/n)H_n − 3.
    const exact = (n: number) => {
      let h = 0;
      for (let i = 1; i <= n; i++) h += 1 / i;
      return 2 * (1 + 1 / n) * h - 3;
    };
    for (const n of [7, 127, 1023]) {
      const r = randomShapes(n, 200, 7);
      expect(Math.abs(r.meanAverageHit - exact(n)) / exact(n)).toBeLessThan(
        0.03,
      );
      expect(r.meanAverageHit).toBeLessThan(2 * Math.log(n));
      expect(r.meanAverageHit).toBeGreaterThan(
        shapeOf(balancedOrder(n)).averageHit,
      );
      expect(r.maxHeight).toBeLessThan(n - 1);
    }
    // The ratio to 2 ln n grows with n: 7, 127, 1023.
    const ratios = [7, 127, 1023].map(
      (n) => randomShapes(n, 200, 7).meanAverageHit / (2 * Math.log(n)),
    );
    expect(ratios[0]!).toBeLessThan(ratios[1]!);
    expect(ratios[1]!).toBeLessThan(ratios[2]!);
    expect(randomShapes(1023, 200, 7)).toEqual(randomShapes(1023, 200, 7));
  });
});

it('does not mutate the keys or queries it reads', () => {
  const keys = Object.freeze([...LESSON_KEYS]);
  const queries = Object.freeze([40, 65]);
  expect(bstRun(keys, queries)).toEqual({
    inorder: [20, 30, 40, 50, 60, 70, 80],
    height: 2,
    results: [
      { found: true, compares: 3 },
      { found: false, compares: 3 },
    ],
  });
  expect(keys).toEqual(LESSON_KEYS);
  expect(queries).toEqual([40, 65]);
});
