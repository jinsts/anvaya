import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { EXAMPLE, warmUp, warmUpExample } from './tiers';
import jit from './hot-jit.json';
import interpreted from './hot-interpreted.json';

it('prints the lesson’s expected output', () =>
  expect(warmUpExample()).toBe(
    'tiered: 1-200 tier 0, 201-1500 tier 3, 1501-2000 tier 4; 212.5 µs in all\ninterpreter only: 1-2000 tier 0; 700 µs in all\ndeoptimized after call 1,800: 1-200 tier 0, 201-1500 tier 3, 1501-1800 tier 4, 1801-2000 tier 0; 277.5 µs in all',
  ));

it('card 01: a thousand calls under the example policy, and interpreted', () => {
  expect(warmUp(1000, EXAMPLE)).toEqual({
    segments: [
      { first: 1, last: 200, tier: 0 },
      { first: 201, last: 1000, tier: 3 },
    ],
    cost: 150_000,
  });
  expect(warmUp(1000, { ...EXAMPLE, interpretOnly: true }).cost).toBe(350_000);
});

it('the javap listing shows score as a loop of long arithmetic', () => {
  const listing = readFileSync(
    'labs/operating-systems-runtime-internals/jvm-execution/hot-javap.txt',
    'utf8',
  );
  for (const op of [
    'static long score(long);',
    'lmul',
    'lushr',
    'ladd',
    'goto',
    'lreturn',
  ])
    expect(listing).toContain(op);
});

const median = (xs: number[]) =>
  [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]!;

it('the recording: score was compiled at tier 3, then tier 4, and the tier-3 code retired', () => {
  const score = jit.compiles.filter((c) => !c.osr);
  const t3 = score.find((c) => c.tier === 3 && !c.madeNotEntrant)!;
  const t4 = score.find((c) => c.tier === 4)!;
  expect(t3.ms).toBeLessThan(t4.ms);
  expect(score.some((c) => c.tier === 3 && c.madeNotEntrant)).toBe(true);
  expect(interpreted.compiles).toEqual([]);
  expect(jit.environment).toContain('not the owner');
});

it('the recording: the first batch was the slowest, the JIT run ended over ten times faster than -Xint, which stayed flat', () => {
  const ns = jit.batches.map((b) => b.nsPerCall);
  const slow = interpreted.batches.map((b) => b.nsPerCall);
  expect(ns[0]).toBe(Math.max(...ns.slice(0, 5)));
  expect(ns[0]!).toBeGreaterThan(3 * median(ns.slice(-10)));
  expect(median(ns.slice(-10)) * 10).toBeLessThan(median(slow));
  expect(Math.max(...slow) / Math.min(...slow)).toBeLessThan(1.5);
});
