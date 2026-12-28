import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { doing, FINISH, LOAD, RUNTIMES, scene } from './scene';

it('gives every request its CPU time and its wait', () => {
  expect(sceneProblems(scene)).toEqual([]);
  expect(FINISH).toEqual([
    [15, 20, 25],
    [15, 30, 45],
    [15, 15, 30],
    [15, 15, 20],
  ]);
  FINISH.forEach((finish, m) => {
    const { runtime } = RUNTIMES[m]!;
    for (let now = 0; now < Math.max(...finish); now += 5) {
      const states = LOAD.map((_, r) => doing(m, r, now));
      const count = (...s: string[]) =>
        states.filter((x) => s.includes(x)).length;
      // Never more on a core, or in progress, than the runtime allows.
      expect(count('cpu')).toBeLessThanOrEqual(runtime.cores);
      if (runtime.waitHoldsCore)
        expect(count('cpu', 'wait')).toBeLessThanOrEqual(runtime.cores);
      if (runtime.slots)
        expect(count('cpu', 'wait')).toBeLessThanOrEqual(runtime.slots);
    }
  });
});
