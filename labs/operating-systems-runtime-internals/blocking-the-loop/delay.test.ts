import { expect, it } from 'vitest';
import { delayExample, inlineBlocks, monitor } from './delay';
import recording from './blocking.json';

it('prints the lesson’s expected output', () =>
  expect(delayExample()).toBe(
    'idle: p50 10 ms, p99 10 ms, max 10 ms over 200 samples\n30 ms block every 100 ms: p50 10 ms, p99 40 ms, max 40 ms over 143 samples',
  ));

it('card 01: a 200 ms block once, then idle, at a 20 ms resolution', () =>
  expect(monitor(20, 400, [{ at: 150, ms: 200 }])).toMatchObject({
    samples: [20, 20, 20, 20, 20, 20, 20, 210, 20, 20],
    p50: 20,
    p99: 210,
    max: 210,
  }));

const phase = (name: string) => recording.phases.find((p) => p.phase === name)!;

it('the recording: idle and offloaded delays stay near the resolution; inline work adds its length', () => {
  const model = monitor(10, 2000, inlineBlocks());
  for (const name of ['idle', 'worker']) {
    expect(phase(name).p99Ms).toBeLessThan(13);
    expect(phase(name).p50Ms).toBeGreaterThanOrEqual(10);
  }
  expect(phase('inline').p50Ms).toBeLessThan(13);
  expect(Math.abs(phase('inline').maxMs - model.max)).toBeLessThan(4);
  expect(Math.abs(phase('inline').p99Ms - model.p99)).toBeLessThan(4);
  expect(recording.environment).toContain('not the owner');
});

it('the recording: inline work collected on the main thread; offloaded work collected on the worker, short pauses', () => {
  expect(phase('inline').mainCollections).toBeGreaterThan(10);
  expect(phase('worker').workerCollections).toBeGreaterThan(10);
  expect(phase('worker').mainCollections).toBe(0);
  expect(phase('inline').longestMainPauseMs).toBeLessThan(10);
});
