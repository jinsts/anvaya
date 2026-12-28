import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { CASES, scene } from './scene';
import { plan } from './sizing';

it('shows the model’s plan for each runtime and load', () => {
  expect(sceneProblems(scene)).toEqual([]);
  for (const f of scene.frames) {
    const { load, runtime } = CASES[f.chapter]!;
    const slow = f.stats!['in flight'] !== plan(load, runtime).inFlight;
    const p = plan(slow ? { ...load, waitMs: 75 } : load, runtime);
    const on = (deck: string) => f.blocks.filter((b) => b.deck === deck).length;
    expect(on('cores')).toBe(p.cpu);
    expect(on('cores') + on('waiting')).toBe(p.inFlight);
    if (f.chapter)
      expect(on('holders')).toBe(runtime === 'node' ? p.processes : p.threads);
  }
});

it('needs more threads for a longer wait only in a pool', () => {
  const holders = (chapter: number) =>
    new Set(
      scene.frames
        .filter((f) => f.chapter === chapter)
        .map((f) => f.blocks.filter((b) => b.deck === 'holders').length),
    );
  expect([1, 2, 3].map((c) => holders(c).size)).toEqual([2, 1, 1]);
});
