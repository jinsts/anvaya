import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { run, scene } from './scene';

it('holds the memory the model counts after every step', () => {
  expect(sceneProblems(scene)).toEqual([]);
  const settled = scene.frames.filter(
    (f) => f.stats!.outcome !== 'not settled',
  );
  expect(settled).toHaveLength(run.steps.length);
  settled.forEach((f, i) => {
    const count = (label: string) =>
      f.blocks.filter((b) => b.deck === 'group' && b.label === label).length *
      10;
    expect([count('own'), count('f')]).toEqual([
      run.steps[i]!.anon,
      run.steps[i]!.file,
    ]);
  });
  expect(settled.at(-1)!.blocks.at(-1)!.label).toBe(String(run.status));
});
