import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { after, scene } from './scene';
import { ROUND_TRIP } from './switches';

it('follows the model’s round trip and counts its switches', () => {
  expect(sceneProblems(scene)).toEqual([]);
  expect(scene.frames).toHaveLength(ROUND_TRIP.length + 1);
  expect(scene.frames.at(-1)!.stats!['context switches']).toBe(
    ROUND_TRIP.filter((s) => s.switches).length,
  );
  // Whoever acts in a step was the task on the CPU before it.
  ROUND_TRIP.forEach(({ who }, i) => expect(after(i).running).toBe(who));
  // The round trip ends as it began: A runs and both pipes are empty.
  expect({ ...after(ROUND_TRIP.length), switches: 0 }).toEqual(after(0));
});
