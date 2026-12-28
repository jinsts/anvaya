import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { PAIRS, scene as gridScene, searches } from './gridScene';
import { allPairs } from './model';
import { UNSORTED, runs, scene } from './scene';

it('follows both scans', () => {
  expect(sceneProblems(scene)).toEqual([]);
  runs.forEach(({ steps }, chapter) => {
    const frames = scene.frames.filter((f) => f.chapter === chapter);
    steps.forEach((step, k) => {
      const frame = frames[k + 1]!;
      expect(frame.stats).toMatchObject({ sum: step.sum, sums: k + 1 });
      expect(frame.tags!.map((t) => t.col)).toEqual([step.i, step.j]);
    });
  });
  expect(runs[0]!.pair).toEqual([2, 3]);
  // The unsorted run misses pairs that are there.
  expect(runs[1]!.pair).toBeNull();
  expect(allPairs(UNSORTED.values, UNSORTED.target)).toEqual([
    [0, 1],
    [2, 3],
  ]);
  expect(scene.frames.at(-1)!.tags!.map((t) => t.col)).toEqual([1, 1]);
});

it('rules out every pair but the answer', () => {
  expect(sceneProblems(gridScene)).toEqual([]);
  for (const frame of gridScene.frames)
    expect(frame.blocks).toHaveLength(PAIRS);
  const left = (chapter: number) =>
    gridScene.frames
      .filter((f) => f.chapter === chapter)
      .map((f) => f.stats!['pairs left']);
  expect(left(0)).toEqual([10, 10, 6, 6, 3, 1, 1]);
  expect(left(1)).toEqual([10, 6, 3, 1, 0]);
  expect(searches.map((s) => s.steps.length)).toEqual([4, 4]);
});
