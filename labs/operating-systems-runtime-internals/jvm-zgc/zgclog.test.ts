import { expect, it } from 'vitest';
import { EXAMPLE, summarizeZ, zgcExample } from './zgclog';
import { summarize } from '../jvm-g1/g1log';
import zgc from './work-zgc.json';
import g1 from '../jvm-g1/work-g1.json';

it('prints the lesson’s expected output', () =>
  expect(zgcExample()).toBe(
    'GC(0) young mark-start 0.02 ms; GC(0) young mark-end 0.015 ms; GC(0) young relocate-start 0.012 ms; GC(0) old mark-end 0.011 ms; GC(0) old relocate-start 0.014 ms; GC(1) young mark-start 0.018 ms; GC(1) young mark-end 0.01 ms; GC(1) young relocate-start 0.009 ms\n1 major, 1 minor; 8 pauses, longest 0.02 ms, total 0.109 ms; concurrent 6 ms',
  ));

it('card 01: the example has far more concurrent work than pause', () => {
  const s = summarizeZ(EXAMPLE);
  expect(s.concurrentMs / s.totalMs).toBeGreaterThan(50);
  expect(s.pauses.filter((p) => p.generation === 'old').length).toBe(2);
});

it('the recording: every ZGC pause was under a millisecond and shorter than G1’s typical pause', () => {
  const z = summarizeZ(zgc.gc);
  const g = summarize(g1.gc);
  expect(z.minor).toBeGreaterThan(0);
  expect(z.major).toBeGreaterThan(0);
  expect(z.maxMs).toBeLessThan(1);
  expect(z.maxMs).toBeLessThan(g.medianMs);
  expect(z.totalMs * 5).toBeLessThan(g.totalMs);
  expect(zgc.environment).toContain('not the owner');
});

it('the recording: ZGC did far more concurrent work than it paused, and collected more often than G1 paused', () => {
  const z = summarizeZ(zgc.gc);
  const g = summarize(g1.gc);
  expect(z.concurrentMs).toBeGreaterThan(10 * z.totalMs);
  expect(z.minor + z.major).toBeGreaterThan(g.pauses.length);
});

it('the recording: request latency was set by the blocking call under both collectors', () => {
  for (const run of [zgc, g1]) {
    expect(run.latencyUs.p50).toBeGreaterThanOrEqual(1000);
    expect(run.latencyUs.p99).toBeLessThan(5000);
  }
});
