import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { RUNS, scene } from './scene';

it('runs the callbacks in the model’s order and phases', () => {
  expect(sceneProblems(scene)).toEqual([]);
  RUNS.forEach((run, c) => {
    const frames = scene.frames.filter((f) => f.chapter === c);
    run.forEach((r, i) => {
      const f = frames.find(
        (x) => x.blocks.filter((b) => b.deck === 'ran').length === i + 1,
      )!;
      expect(f.blocks.find((b) => b.deck === 'ran' && b.col === i)!.id).toBe(
        r.name,
      );
      expect(f.stats).toEqual({ time: `${r.at} ms`, phase: r.phase });
    });
  });
});
