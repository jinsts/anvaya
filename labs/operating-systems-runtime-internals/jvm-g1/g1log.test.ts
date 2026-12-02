import { expect, it } from 'vitest';
import { EXAMPLE, g1Example, summarize } from './g1log';
import recording from './work-g1.json';

it('prints the lesson’s expected output', () =>
  expect(g1Example()).toBe(
    'young 2 ms (30->12 MB); young 3 ms (40->20 MB); concurrent-start 4 ms (45->30 MB); remark 1.5 ms (33->33 MB); cleanup 0.1 ms (34->34 MB); prepare-mixed 3.5 ms (50->32 MB); mixed 5 ms (48->22 MB)\n7 pauses, median 3 ms, p99 5 ms, total 19.1 ms',
  ));

it('card 01: the example log after the mixed pause, with one more young pause', () => {
  const s = summarize([
    ...EXAMPLE,
    '[1.100s][info][gc] GC(6) Pause Young (Normal) (G1 Evacuation Pause) 40M->15M(64M) 2.500ms',
  ]);
  expect(s.counts).toEqual({
    young: 3,
    'concurrent-start': 1,
    remark: 1,
    cleanup: 1,
    'prepare-mixed': 1,
    mixed: 1,
  });
  expect([s.medianMs, s.p99Ms, s.totalMs]).toEqual([2.5, 5, 21.6]);
});

it('the recording: G1 went through whole cycles, each pause short, a small share of the run', () => {
  const s = summarize(recording.gc);
  for (const kind of [
    'young',
    'concurrent-start',
    'remark',
    'cleanup',
    'prepare-mixed',
    'mixed',
  ] as const)
    expect(s.counts[kind] ?? 0).toBeGreaterThan(0);
  expect(s.counts.full ?? 0).toBe(0);
  expect(s.maxMs).toBeLessThan(10);
  expect(s.totalMs).toBeLessThan(0.05 * 6000);
  // Each cycle's marking starts with a Concurrent Start pause and ends with
  // Remark and Cleanup before any Prepare Mixed.
  expect(s.counts['concurrent-start']).toBe(s.counts.remark);
  expect(s.counts.remark).toBe(s.counts.cleanup);
  expect(recording.environment).toContain('not the owner');
});

it('the recording: requests mostly took the 1 ms blocking call plus a little', () => {
  expect(recording.latencyUs.p50).toBeGreaterThanOrEqual(1000);
  expect(recording.latencyUs.p99).toBeLessThan(5000);
});
