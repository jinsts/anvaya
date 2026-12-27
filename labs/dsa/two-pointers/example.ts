import { READINGS, TARGET, allPairs, findPair } from './model';

const verb = { left: 'move i right', right: 'move j left', found: 'found' };
const relation = (sum: number, target: number) =>
  sum < target ? ` < ${target}` : sum > target ? ` > ${target}` : '';

// The lesson's trace: two readings that sum to the target, from both ends.
export function twoPointersExample(): string {
  const values = [...READINGS];
  const { pair, steps } = findPair(values, TARGET);
  const n = values.length;
  return [
    `values: [${values.join(', ')}], target ${TARGET}`,
    ...steps.map(
      (s, k) =>
        `${k + 1}: i=${s.i} j=${s.j}  ${values[s.i]} + ${values[s.j]} = ${s.sum}${relation(s.sum, TARGET)}, ${verb[s.move]}`,
    ),
    `pair: indices ${pair![0]} and ${pair![1]} after ${steps.length} sums; all ${(n * (n - 1)) / 2} pairs hold ${allPairs(values, TARGET).length} answer`,
  ].join('\n');
}
