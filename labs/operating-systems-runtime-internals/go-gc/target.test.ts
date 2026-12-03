import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { heapTarget, targetExample } from './target';
import gogc100 from './gogc100.json';
import gogc200 from './gogc200.json';
import limit40 from './limit40.json';

it('prints the lesson’s expected output', () =>
  expect(targetExample()).toBe(
    'GOGC=100: target 18 MB (gogc), 100 cycles per 1000 MB\nGOGC=50: target 13 MB (gogc), 200 cycles per 1000 MB\nGOGC=200: target 28 MB (gogc), 50 cycles per 1000 MB\nGOGC=200, GOMEMLIMIT=20 MB: target 16 MB (limit), 125 cycles per 1000 MB',
  ));

it('card 01: a 50 MB live heap, without and with a 90 MB limit', () => {
  expect(heapTarget({ live: 50, roots: 2 }, { gogc: 100 }, 600)).toEqual({
    target: 102,
    boundBy: 'gogc',
    headroom: 52,
    cycles: 11,
  });
  expect(
    heapTarget(
      { live: 50, roots: 2 },
      { gogc: 100, limit: 90, other: 10 },
      600,
    ),
  ).toEqual({ target: 80, boundBy: 'limit', headroom: 30, cycles: 20 });
});

type Run = typeof gogc100;
// Cycles after the live set is built: the previous cycle left at least 18 MB.
const steady = (run: Run) =>
  run.cycles.filter((_, i) => i > 0 && run.cycles[i - 1]!.live >= 18);

it('the recordings: each goal is the model’s target from the previous cycle’s live heap', () => {
  for (const [run, gogc] of [
    [gogc100, 100],
    [gogc200, 200],
  ] as const) {
    const cycles = steady(run);
    expect(cycles.length).toBeGreaterThan(5);
    for (const c of cycles) {
      const prev = run.cycles[run.cycles.indexOf(c) - 1]!;
      const model = heapTarget(
        { live: prev.live, roots: prev.stacks + prev.globals },
        { gogc },
      ).target;
      // gctrace rounds to whole MB, so the live heap is off by up to 1 MB.
      expect(Math.abs(c.goal - model)).toBeLessThanOrEqual(1 + gogc / 100);
    }
  }
  expect(gogc100.environment).toContain('not the owner');
});

it('the recordings: doubling GOGC halved the cycles; the limit kept every goal under 40 MB', () => {
  const ratio = gogc100.reportedCycles / gogc200.reportedCycles;
  expect(ratio).toBeGreaterThan(1.6);
  expect(ratio).toBeLessThan(2.4);
  for (const c of limit40.cycles) expect(c.goal).toBeLessThan(40);
  expect(limit40.reportedCycles).toBeGreaterThan(gogc100.reportedCycles);
});

it('the recordings: steady-state cycles are within 15% of the model’s count for 400 MB', () => {
  for (const [run, settings] of [
    [gogc100, { gogc: 100 }],
    [gogc200, { gogc: 200 }],
  ] as const) {
    const live = steady(run)[0]!.live;
    const model = heapTarget({ live, roots: 0 }, settings, 400).cycles!;
    expect(Math.abs(steady(run).length - model) / model).toBeLessThan(0.15);
  }
});

it('the escape report: two points move to the heap; sum’s and length’s do not', () => {
  const report = readFileSync(
    'labs/operating-systems-runtime-internals/go-gc/escape.txt',
    'utf8',
  );
  expect(report).toContain('escape.go:20:2: moved to heap: p');
  expect(report).toContain('escape.go:29:2: moved to heap: p');
  expect(report).toContain('escape.go:36:13: p does not escape');
  expect(report).not.toContain('escape.go:13:');
});
