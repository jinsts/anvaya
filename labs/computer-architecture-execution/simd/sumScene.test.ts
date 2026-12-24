import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { sumByLanes, sumInOrder } from './lanes';
import { VALUES, sumScene } from './sumScene';

it('ends each chapter at the model’s sum', () => {
  expect(sceneProblems(sumScene)).toEqual([]);
  const last = (chapter: number) =>
    sumScene.frames
      .filter((f) => f.chapter === chapter)
      .at(-1)!
      .blocks.filter((b) => b.deck !== 'values')
      .map((b) => b.label);
  expect(sumInOrder(VALUES)).toBe(2 ** 24);
  expect(last(0)).toEqual(['2²⁴']);
  expect(last(1)).toEqual([`2²⁴+${sumByLanes(VALUES) - 2 ** 24}`]);
});

it('uses a true statement about spacing above 2²⁴', () => {
  expect(Math.fround(2 ** 24 + 1)).toBe(2 ** 24);
  expect(Math.fround(2 ** 24 + 2)).toBe(2 ** 24 + 2);
});
