import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import {
  APPENDS,
  bufferAfter,
  scene as growthScene,
  totals,
} from './growthScene';
import { workedExample } from './examples';
import { insertWithGrowth } from './operations';
import { scene } from './scene';

const row = (frame: (typeof scene.frames)[number], deck: string) =>
  frame.blocks
    .filter((b) => b.deck === deck)
    .sort((a, b) => a.col - b.col)
    .map((b) => Number(b.label));

it('ends each chapter with the arrays the operations give', () => {
  expect(sceneProblems(scene)).toEqual([]);
  const worked = workedExample();
  const insertion = scene.frames.filter((f) => f.chapter === 1).at(-1)!;
  expect(row(insertion, 'new')).toEqual(worked.inserted);
  const counted = insertWithGrowth([12, 24, 36, 48], 4, 2, 30);
  expect(insertion.stats).toMatchObject({
    capacity: counted.capacity,
    copies: counted.copies,
    shifts: counted.shifts,
  });
  const last = scene.frames.at(-1)!;
  expect(row(last, 'new')).toEqual(worked.final);
  expect(last.stats).toMatchObject({ length: 4, capacity: 8, shifts: 3 });
});

it('grows both buffers by their rule', () => {
  expect(sceneProblems(growthScene)).toEqual([]);
  expect([totals.double.at(-1), totals['plus-one'].at(-1)]).toEqual([7, 28]);
  // What the question says about the last three appends.
  expect(totals.double[7]! - totals.double[4]!).toBe(0);
  expect(totals['plus-one'][7]! - totals['plus-one'][4]!).toBe(18);
  const capacities = (policy: 'double' | 'plus-one') =>
    Array.from(
      { length: APPENDS },
      (_, k) => bufferAfter(policy, k + 1).capacity,
    );
  expect(capacities('double')).toEqual([1, 2, 4, 4, 8, 8, 8, 8]);
  expect(capacities('plus-one')).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
});
