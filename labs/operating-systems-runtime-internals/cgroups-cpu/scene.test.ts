import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { LOADS, RUNS, bucket, doing, scene } from './scene';

it('runs and waits as long as the model says', () => {
  expect(sceneProblems(scene)).toEqual([]);
  RUNS.forEach((run, i) => {
    const { period } = LOADS[i]!;
    let ran = 0;
    let waited = 0;
    for (let t = 0; t < run.finish; t += 25) {
      if (doing(i, t) === 'run') ran += 25;
      else waited += 25;
      expect(bucket(i, t)).toBeGreaterThanOrEqual(0);
    }
    expect(ran).toBe(run.periods.reduce((n, p) => n + p.ran, 0));
    expect(waited).toBe(run.periods.reduce((n, p) => n + p.throttled, 0));
    expect(bucket(i, period)).toBe(LOADS[i]!.quota);
  });
  expect(RUNS.map((r) => r.finish)).toEqual([350, 125]);
});
