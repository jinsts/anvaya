import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { EXAMPLE } from './readiness';
import { RUNS, packets, scene } from './scene';

it('leaves the bytes the model leaves in every run', () => {
  expect(sceneProblems(scene)).toEqual([]);
  RUNS.forEach((run, i) => {
    const end = packets(i, EXAMPLE.length - 1, true);
    for (const fd of ['a', 'b'])
      expect(end[fd]!.end - end[fd]!.taken).toBe(run.left[fd]);
  });
  expect(RUNS.map((r) => r.left.a)).toEqual([0, 2000, 0]);
});

it('tags exactly the descriptors epoll reports', () => {
  for (const f of scene.frames)
    expect(f.tags!.map((t) => t.deck)).toEqual(
      RUNS[f.chapter]!.ticks[(f.stats!.tick as number) - 1]!.map((r) => r.fd),
    );
});
