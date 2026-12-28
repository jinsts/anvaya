import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { samples, scene } from './scene';

it('piles up the samples the model’s monitor records', () => {
  expect(sceneProblems(scene)).toEqual([]);
  const blocked = samples([{ at: 100, ms: 30 }]);
  const last = scene.frames.findLast((f) => f.chapter === 1)!;
  const cubes = last.blocks.filter((b) => b.deck === 'delay').length;
  expect(cubes * 10).toBe(
    blocked.filter((s) => s.at > 80).reduce((n, s) => n + s.waited, 0),
  );
  expect(last.stats!['longest here']).toBe('40 ms');
  expect(scene.frames.at(-1)!.stats!['longest here']).toBe('10 ms');
});
