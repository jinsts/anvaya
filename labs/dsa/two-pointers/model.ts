// Two pointers from both ends of a sorted array (TypeScript 6 / Node 24).
// Assumptions: values are integers in non-decreasing order, small enough that
// every sum is exact (|value| ≤ 2^52), and adding or comparing two values costs
// one unit, as in the arrays lesson's RAM model. It teaches the scan, not how a
// JavaScript engine stores an Array.

/** What the scan did after computing one sum. */
export type Move = 'left' | 'right' | 'found';

export interface Step {
  i: number;
  j: number;
  sum: number;
  /** 'left': i moves right; 'right': j moves left; 'found': the scan stops. */
  move: Move;
}

export interface PairSearch {
  pair: [number, number] | null;
  steps: Step[];
}

function checkSorted(values: readonly number[]) {
  for (let k = 0; k < values.length; k++) {
    if (!Number.isInteger(values[k]))
      throw new RangeError('Values must be integers');
    if (k > 0 && values[k]! < values[k - 1]!)
      throw new RangeError('Values must be sorted in non-decreasing order');
  }
}

function checkTarget(target: number) {
  if (!Number.isInteger(target))
    throw new RangeError('Target must be an integer');
}

/**
 * The inward scan itself, without checking its input: i starts at the first
 * index and j at the last. A sum below the target moves i right, a sum above
 * it moves j left, and the scan stops when the sum matches or i meets j. Its
 * moves are only justified on sorted input; the tests run it on unsorted
 * input to show the pairs it then misses.
 */
export function inwardScan(
  values: readonly number[],
  target: number,
): PairSearch {
  const steps: Step[] = [];
  let i = 0;
  let j = values.length - 1;
  while (i < j) {
    const sum = values[i]! + values[j]!;
    if (sum === target) {
      steps.push({ i, j, sum, move: 'found' });
      return { pair: [i, j], steps };
    }
    if (sum < target) {
      steps.push({ i, j, sum, move: 'left' });
      i++;
    } else {
      steps.push({ i, j, sum, move: 'right' });
      j--;
    }
  }
  return { pair: null, steps };
}

/** Find indices i < j with values[i] + values[j] = target in sorted values. */
export function findPair(
  values: readonly number[],
  target: number,
): PairSearch {
  checkSorted(values);
  checkTarget(target);
  return inwardScan(values, target);
}

/** One cell of the pair grid: the pair (i, j) with i < j. */
export interface PairCell {
  i: number;
  j: number;
  /** The step (1-based) whose move ruled this pair out, or found it; null if never reached. */
  step: number | null;
  /** True when the scan computed this pair's sum. */
  checked: boolean;
  found: boolean;
}

/**
 * Which step ruled out each pair. Moving i right after a sum below the target
 * rules out every remaining pair in row i; moving j left rules out every
 * remaining pair in column j. Only the pairs on the scan's path are summed.
 */
export function pairGrid(
  values: readonly number[],
  target: number,
): PairCell[] {
  const { steps } = findPair(values, target);
  const n = values.length;
  const cells = new Map<string, PairCell>();
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++)
      cells.set(`${i},${j}`, {
        i,
        j,
        step: null,
        checked: false,
        found: false,
      });
  steps.forEach((s, index) => {
    const step = index + 1;
    const mark = (i: number, j: number) => {
      const cell = cells.get(`${i},${j}`)!;
      if (cell.step === null) cell.step = step;
    };
    cells.get(`${s.i},${s.j}`)!.checked = true;
    if (s.move === 'found') {
      const cell = cells.get(`${s.i},${s.j}`)!;
      cell.found = true;
      cell.step = step;
    } else if (s.move === 'left') {
      for (let k = s.i + 1; k <= s.j; k++) mark(s.i, k);
    } else {
      for (let k = s.i; k < s.j; k++) mark(k, s.j);
    }
  });
  return [...cells.values()];
}

/** Every pair with the target sum, by checking all n(n − 1)/2 pairs. */
export function allPairs(
  values: readonly number[],
  target: number,
): [number, number][] {
  const pairs: [number, number][] = [];
  for (let i = 0; i < values.length; i++)
    for (let j = i + 1; j < values.length; j++)
      if (values[i]! + values[j]! === target) pairs.push([i, j]);
  return pairs;
}

/**
 * Count the pairs i < j with values[i] + values[j] ≤ limit in one inward scan.
 * When the sum of i and j fits, so does i with every index between i and j,
 * because those values are no larger than values[j]: count j − i pairs at
 * once and move i right. Otherwise move j left.
 */
export function countPairsAtMost(
  values: readonly number[],
  limit: number,
): { count: number; sums: number } {
  checkSorted(values);
  checkTarget(limit);
  let i = 0;
  let j = values.length - 1;
  let count = 0;
  let sums = 0;
  while (i < j) {
    sums++;
    if (values[i]! + values[j]! <= limit) {
      count += j - i;
      i++;
    } else {
      j--;
    }
  }
  return { count, sums };
}

/** The attempt lab's reference: the pair the scan finds and how many sums it computed. */
export function pairWithSum(
  values: readonly number[],
  target: number,
): { pair: [number, number] | null; sums: number } {
  const { pair, steps } = findPair(values, target);
  return { pair, sums: steps.length };
}

/** The lesson's running example: the arrays lesson's readings after inserting 30. */
export const READINGS = [12, 24, 30, 36, 48] as const;
export const TARGET = 66;
/** A target no pair of readings reaches. */
export const MISSING_TARGET = 50;
