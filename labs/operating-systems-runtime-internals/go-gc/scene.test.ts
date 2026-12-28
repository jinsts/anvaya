import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { CASES, scene, targets } from './scene';

it('fills the heap to the model’s target and counts its cycles', () => {
  expect(sceneProblems(scene)).toEqual([]);
  expect(targets.map((t) => t.target)).toEqual([18, 28, 16, 16]);
  expect(targets.map((t) => t.cycles)).toEqual([6, 3, 7, 30]);
  expect(targets.map((t) => t.boundBy)).toEqual([
    'gogc',
    'gogc',
    'limit',
    'limit',
  ]);
  for (const f of scene.frames) {
    const cubes = f.blocks.filter((b) => b.deck === 'heap').length;
    const { target } = targets[f.chapter]!;
    // Either swept back to what is live, or grown exactly to the target.
    expect([CASES[f.chapter]!.heap.live, target]).toContain(cubes * 2);
    expect(f.tags![0]!.col).toBe(target / 2 - 1);
    expect(f.blocks.filter((b) => b.deck === 'cycles')).toHaveLength(
      Number(f.stats!.collections),
    );
  }
});
