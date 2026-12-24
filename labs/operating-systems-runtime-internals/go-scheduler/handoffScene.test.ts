import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { handoffScene, STEPS } from './handoffScene';

it('keeps the rules of G, M and P in every step', () => {
  expect(sceneProblems(handoffScene)).toEqual([]);
  STEPS.forEach((s, i) => {
    // No goroutine is lost or doubled, and only a thread with the P runs Go.
    const all = [...s.on.filter(Boolean), ...s.queue, ...(s.done ?? [])];
    expect(all.sort()).toEqual(['g1', 'g2', 'g3', 'g4']);
    const running = handoffScene.frames[i]!.stats!['running Go code'];
    expect(running).toBeLessThanOrEqual(1);
  });
});
