import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { CALLS, POLICIES, scene, spent, tierOf } from './scene';
import { warmUp } from './tiers';

const LABEL = { 0: 'int', 3: 't3', 4: 't4' };

it('colours every hundred calls by the tier that ran them', () => {
  expect(sceneProblems(scene)).toEqual([]);
  for (const frame of scene.frames) {
    const policy = POLICIES[frame.chapter]!;
    const cubes = frame.blocks.filter((b) => b.deck === 'calls');
    cubes.forEach((cube, i) => {
      // Both ends of the cube's hundred calls are in one tier.
      const tiers = [i * 100 + 1, (i + 1) * 100].map((c) => tierOf(policy, c));
      expect(new Set(tiers).size).toBe(1);
      expect(cube.label).toBe(LABEL[tiers[0]!]);
    });
  }
});

it('adds up the model’s time', () => {
  expect(POLICIES.map((p) => spent(p, CALLS))).toEqual([212.5, 277.5, 700]);
  expect(warmUp(CALLS, POLICIES[0]!).segments).toHaveLength(3);
});
