import { expect, it } from 'vitest';
import { recordedReadings, use, useExample } from './use';
import recording from './use.json';

it('prints the lesson’s expected output', () =>
  expect(useExample()).toBe(
    'cpu: average 48%, peak 55%: ok\nmemory: average 62%, peak 63%: ok\ndisk: average 49%, peak 100%: busy\nnetwork: average 21%, peak 25%: errors\nfirst problem: disk',
  ));

it('card 01: a high CPU is found first, though the disk is saturated', () => {
  const out = use([
    { resource: 'cpu', utilization: [0.9, 0.95], saturation: 0, errors: 0 },
    { resource: 'memory', utilization: [0.5], saturation: 0, errors: 0 },
    { resource: 'disk', utilization: [0.5], saturation: 3, errors: 0 },
  ]);
  expect(out.checks.map((c) => c.verdict)).toEqual(['high', 'ok', 'saturated']);
  expect(out.first).toBe('cpu');
});

it('the recording: half the CPUs busy is ok; twice as many threads as CPUs saturates them', () => {
  expect(recording.cpus).toBe(4);
  const checks = use(recordedReadings(recording)).checks;
  expect(checks.map((c) => c.verdict)).toEqual(['ok', 'ok', 'saturated']);
  const [idle, half, over] = recording.phases;
  expect(idle!.utilizationPct).toBeLessThan(10);
  expect(half!.utilizationPct).toBeGreaterThan(35);
  expect(half!.utilizationPct).toBeLessThan(65);
  expect(half!.runnable).toBeLessThanOrEqual(recording.cpus);
  expect(half!.pressurePct).toBeLessThan(10);
  expect(over!.utilizationPct).toBeGreaterThanOrEqual(95);
  expect(over!.runnable).toBeGreaterThan(2 * recording.cpus);
  expect(over!.pressurePct).toBeGreaterThan(90);
  expect(recording.environment).toContain('not the owner');
});
