import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { vectorPlan } from './lanes';
import { OUT, scene } from './scene';

it('stores the right sums in the planned number of iterations', () => {
  expect(sceneProblems(scene)).toEqual([]);
  expect(OUT).toEqual([11, 22, 33, 44, 55, 66]);
  const last = scene.frames.at(-1)!;
  expect(
    last.blocks.filter((b) => b.deck === 'out').map((b) => Number(b.label)),
  ).toEqual(OUT);
  expect(last.stats).toEqual({
    'loop iterations': vectorPlan(OUT.length, 4).loopIterations,
    'elements done': OUT.length,
  });
});
