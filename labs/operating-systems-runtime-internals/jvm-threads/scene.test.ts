import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { outcomes, replays, scene } from './scene';

it('replays the finish times and pinned time of the tested model', () => {
  expect(sceneProblems(scene)).toEqual([]);
  replays.forEach((moments, k) => {
    const finish = outcomes[k]!.finish.map(
      (_, i) => moments.findIndex((m) => m.doing[i] === 'done') * 10,
    );
    expect(finish).toEqual(outcomes[k]!.finish);
    const pinned = moments
      .flatMap((m) => m.doing)
      .filter((d) => d === 'pinned');
    expect(pinned.length * 10).toBe(outcomes[k]!.pinnedMs);
  });
  expect(outcomes.map((o) => Math.max(...o.finish))).toEqual([70, 120]);
});

it('never leaves a carrier free while a thread is ready', () => {
  for (const { doing, carrier } of replays.flat())
    if (doing.includes('ready'))
      expect(carrier.filter((c) => c !== null)).toHaveLength(2);
});
