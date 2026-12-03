import { expect, it } from 'vitest';
import { WORK, plan, sizingExample } from './sizing';
import { EIGHT, MODELS, serve } from '../concurrency-models/serve';
import recording from './work-go.json';

it('prints the lesson’s expected output', () =>
  expect(sizingExample()).toBe(
    'thread-pool: 1 process(es), 22 threads; 22 in flight, 2 cores of CPU, fits true\nvirtual-threads: 1 process(es), 4 threads; 22 in flight, 2 cores of CPU, fits true\ngoroutines: 1 process(es), 4 threads; 22 in flight, 2 cores of CPU, fits true\nnode: 3 process(es), 3 threads; 22 in flight, 2 cores of CPU, fits true',
  ));

it('card 01: work at 1,000 requests a second', () => {
  const busy = { ...WORK, rate: 1000 };
  expect(plan(busy, 'thread-pool')).toEqual({
    cpu: 5,
    inFlight: 55,
    processes: 1,
    threads: 55,
    fits: false,
  });
  expect(plan(busy, 'node').processes).toBe(8);
  expect(plan({ ...busy, cores: 7 }, 'goroutines').fits).toBe(false);
  expect(plan({ ...busy, cores: 8 }, 'goroutines').fits).toBe(true);
});

it('the recording: goroutines finished within 5% below and 15% above the concurrency model', () => {
  const model = serve(MODELS.goroutines(4), EIGHT);
  expect(recording.finishes).toHaveLength(8);
  recording.finishes.forEach((ms, i) => {
    expect(ms).toBeGreaterThanOrEqual(model[i]! * 0.95);
    expect(ms).toBeLessThanOrEqual(model[i]! * 1.15);
  });
  expect(recording.environment).toContain('not the owner');
});
