import { describe, expect, it } from 'vitest';
import { twoPointersExample } from './example';
import {
  MISSING_TARGET,
  READINGS,
  TARGET,
  allPairs,
  countPairsAtMost,
  findPair,
  inwardScan,
  pairGrid,
  pairWithSum,
} from './model';

describe('the lesson trace', () => {
  it('finds 30 + 36 = 66 at indices 2 and 3 after four sums', () => {
    expect(findPair(READINGS, TARGET)).toEqual({
      pair: [2, 3],
      steps: [
        { i: 0, j: 4, sum: 60, move: 'left' },
        { i: 1, j: 4, sum: 72, move: 'right' },
        { i: 1, j: 3, sum: 60, move: 'left' },
        { i: 2, j: 3, sum: 66, move: 'found' },
      ],
    });
  });
  it('rules out all ten pairs of the miss with four sums', () => {
    const { pair, steps } = findPair(READINGS, MISSING_TARGET);
    expect(pair).toBeNull();
    expect(steps.map((s) => [s.i, s.j, s.sum, s.move])).toEqual([
      [0, 4, 60, 'right'],
      [0, 3, 48, 'left'],
      [1, 3, 60, 'right'],
      [1, 2, 54, 'right'],
    ]);
    expect(allPairs(READINGS, MISSING_TARGET)).toEqual([]);
  });
});

describe('the pair grid', () => {
  it('assigns each of the hit’s ten pairs to the step that ruled it out', () => {
    const grid = pairGrid(READINGS, TARGET);
    expect(grid).toHaveLength(10);
    const at = (i: number, j: number) =>
      grid.find((c) => c.i === i && c.j === j)!;
    // Step 1 (sum 60 < 66) rules out row 0: 12 pairs with nothing.
    expect([1, 2, 3, 4].map((j) => at(0, j).step)).toEqual([1, 1, 1, 1]);
    // Step 2 (sum 72 > 66) rules out column 4 from row 1 on.
    expect([1, 2, 3].map((i) => at(i, 4).step)).toEqual([2, 2, 2]);
    // Step 3 (sum 60 < 66) rules out the rest of row 1; step 4 finds (2, 3).
    expect([at(1, 2).step, at(1, 3).step]).toEqual([3, 3]);
    expect(at(2, 3)).toEqual({
      i: 2,
      j: 3,
      step: 4,
      checked: true,
      found: true,
    });
    expect(grid.filter((c) => c.checked)).toHaveLength(4);
    expect(grid.every((c) => c.step !== null)).toBe(true);
  });
  it('rules out every pair of the miss, summing only four', () => {
    const grid = pairGrid(READINGS, MISSING_TARGET);
    expect(grid.every((c) => c.step !== null && !c.found)).toBe(true);
    expect(grid.filter((c) => c.checked).map((c) => [c.i, c.j])).toEqual([
      [0, 3],
      [0, 4],
      [1, 2],
      [1, 3],
    ]);
  });
  it('leaves pairs unreached when the scan stops early', () => {
    const grid = pairGrid([0, 2, 3, 5, 9], 5);
    expect(grid.filter((c) => c.step === null)).toHaveLength(5);
  });
});

describe('correctness against brute force', () => {
  it('finds a pair exactly when one exists, within n − 1 sums', () => {
    // Every sorted array of length 0–6 over -3..3 (with repeats), every target.
    const arrays: number[][] = [[]];
    for (let n = 1; n <= 6; n++) {
      const next: number[][] = [];
      for (const a of arrays.filter((x) => x.length === n - 1))
        for (let v = a.length ? a[a.length - 1]! : -3; v <= 3; v++)
          next.push([...a, v]);
      arrays.push(...next);
    }
    let checked = 0;
    for (const values of arrays)
      for (let target = -7; target <= 7; target++) {
        const { pair, steps } = findPair(values, target);
        const expected = allPairs(values, target);
        expect(pair !== null).toBe(expected.length > 0);
        if (pair) expect(values[pair[0]]! + values[pair[1]]!).toBe(target);
        expect(steps.length).toBeLessThanOrEqual(
          Math.max(0, values.length - 1),
        );
        checked++;
      }
    expect(checked).toBe(1716 * 15);
  });
  it('can return a different pair from the first one brute force finds', () => {
    expect(pairWithSum([0, 2, 3, 5, 9], 5)).toEqual({ pair: [0, 3], sums: 2 });
    expect(allPairs([0, 2, 3, 5, 9], 5)).toEqual([
      [0, 3],
      [1, 2],
    ]);
    expect(pairWithSum([1, 2, 3, 4, 5], 6).pair).toEqual([0, 4]);
  });
});

describe('pitfalls', () => {
  // A scan with the pitfalls switched on: moving both pointers on a miss, or
  // letting them meet. Only the tests use it.
  function variant(
    values: readonly number[],
    target: number,
    { both = false, meet = false } = {},
  ): [number, number] | null {
    let i = 0;
    let j = values.length - 1;
    while (meet ? i <= j : i < j) {
      const sum = values[i]! + values[j]!;
      if (sum === target) return [i, j];
      if (both) {
        i++;
        j--;
      } else if (sum < target) i++;
      else j--;
    }
    return null;
  }
  it('misses both pairs of an unsorted array, so the model refuses it', () => {
    expect(() => findPair([12, 48, 24, 36], 60)).toThrow(
      'Values must be sorted in non-decreasing order',
    );
    expect(allPairs([12, 48, 24, 36], 60)).toEqual([
      [0, 1],
      [2, 3],
    ]);
    const unchecked = inwardScan([12, 48, 24, 36], 60);
    expect(unchecked.pair).toBeNull();
    expect(unchecked.steps.map((s) => s.sum)).toEqual([48, 84, 72]);
  });
  it('pairs a value with itself if the pointers may meet', () => {
    expect(pairWithSum([5], 10)).toEqual({ pair: null, sums: 0 });
    expect(variant([5], 10, { meet: true })).toEqual([0, 0]);
    expect(pairWithSum([5, 5], 10)).toEqual({ pair: [0, 1], sums: 1 });
  });
  it('skips 5 + 9 if j moves on a sum below the target (the concept check)', () => {
    const values = [1, 5, 9];
    // The wrong move: on 1 + 9 = 10 < 14, drop j instead of i.
    expect(values[0]! + values[2]!).toBeLessThan(14);
    expect(inwardScan(values.slice(0, 2), 14).pair).toBeNull();
    expect(findPair(values, 14).pair).toEqual([1, 2]);
  });
  it('skips 6 + 9 if both pointers move on a miss', () => {
    expect(variant([1, 6, 8, 9], 15, { both: true })).toBeNull();
    expect(findPair([1, 6, 8, 9], 15).pair).toEqual([1, 3]);
  });
  it('misses a pair whose floating-point sum rounds, so the model takes integers', () => {
    // 0.1 + 0.2 is 0.30000000000000004 in binary floating point.
    expect(inwardScan([0.1, 0.2], 0.3).pair).toBeNull();
    expect(() => findPair([0.1, 0.2], 0)).toThrow('Values must be integers');
  });
  it('refuses non-integers', () => {
    expect(() => findPair([1, 1.5], 2)).toThrow('Values must be integers');
    expect(() => findPair([1, 2], 2.5)).toThrow('Target must be an integer');
    expect(() => countPairsAtMost([2, 1], 3)).toThrow(RangeError);
  });
});

describe('counting pairs at most a limit', () => {
  it('counts a whole row at once when its largest pair fits', () => {
    // 12+24, 12+30, 12+36, 12+48, 24+30, 24+36: six pairs, four sums.
    expect(countPairsAtMost(READINGS, 60)).toEqual({ count: 6, sums: 4 });
  });
  it('agrees with counting every pair', () => {
    const values = [-5, -2, -2, 0, 3, 4, 4, 8];
    for (let limit = -12; limit <= 16; limit++) {
      let brute = 0;
      for (let i = 0; i < values.length; i++)
        for (let j = i + 1; j < values.length; j++)
          if (values[i]! + values[j]! <= limit) brute++;
      expect(countPairsAtMost(values, limit).count).toBe(brute);
    }
  });
});

describe('practice reveals', () => {
  it('card 01: [1, 4, 6, 7, 9] with target 11 finds [1, 3] after three sums', () => {
    expect(pairWithSum([1, 4, 6, 7, 9], 11)).toEqual({ pair: [1, 3], sums: 3 });
  });
  it('README example: [1, 2, 4, 7] with target 6', () => {
    expect(pairWithSum([1, 2, 4, 7], 6)).toEqual({ pair: [1, 2], sums: 3 });
  });
});

describe('verified lesson output', () => {
  it('prints exactly what the lesson shows', () => {
    expect(twoPointersExample()).toBe(
      'values: [12, 24, 30, 36, 48], target 66\n1: i=0 j=4  12 + 48 = 60 < 66, move i right\n2: i=1 j=4  24 + 48 = 72 > 66, move j left\n3: i=1 j=3  24 + 36 = 60 < 66, move i right\n4: i=2 j=3  30 + 36 = 66, found\npair: indices 2 and 3 after 4 sums; all 10 pairs hold 1 answer',
    );
  });
});
