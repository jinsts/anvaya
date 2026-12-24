import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { RUNS, scene } from './scene';

it('ends each process as the model does', () => {
  expect(sceneProblems(scene)).toEqual([]);
  RUNS.forEach((run, c) => {
    const last = scene.frames.findLast((f) => f.chapter === c)!;
    expect(last.stats!.status).toBe(run.status);
    const dropped = run.outcomes.filter((o) => o.outcome === 'dropped');
    expect(
      last.blocks.filter((b) => b.deck === 'dropped').map((b) => b.id),
    ).toEqual(dropped.map((o) => o.signal));
  });
  expect(RUNS.map((r) => r.status)).toEqual([143, 137, 0]);
});
