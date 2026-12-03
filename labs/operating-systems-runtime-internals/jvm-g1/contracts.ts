import { expect, it } from 'vitest';
import type { Summary } from './g1log';
// solve(lines) reads G1's -Xlog:gc lines and returns its pauses in order,
// each with its GC number, kind, heap before and after in MB and pause in
// ms; the count of each kind; and the nearest-rank median and p99, the
// maximum and the total pause time. Kinds: young (Pause Young (Normal)),
// concurrent-start, prepare-mixed, mixed, remark, cleanup, full. Lines that
// are not pauses are ignored. Throw a RangeError for a pause of an unknown
// kind.
const L = (
  gc: number,
  what: string,
  before: number,
  after: number,
  ms: string,
) => `[1.000s][info][gc] GC(${gc}) ${what} ${before}M->${after}M(64M) ${ms}ms`;
const young = (gc: number, ms: string) =>
  L(gc, 'Pause Young (Normal) (G1 Evacuation Pause)', 40, 10, ms);

export function contracts(solve: (lines: string[]) => Summary) {
  it('unseen case 1: one young pause', () =>
    expect(solve([young(7, '2.500')])).toEqual({
      pauses: [
        { gc: 7, kind: 'young', beforeMb: 40, afterMb: 10, pauseMs: 2.5 },
      ],
      counts: { young: 1 },
      medianMs: 2.5,
      p99Ms: 2.5,
      maxMs: 2.5,
      totalMs: 2.5,
    }));
  it('unseen case 2: lines that are not pauses are ignored', () =>
    expect(
      solve([
        '[0.005s][info][gc] Using G1',
        young(0, '1.000'),
        '[0.200s][info][gc] GC(1) Concurrent Mark Cycle 12.000ms',
      ]).pauses.length,
    ).toBe(1));
  it('unseen case 3: every kind of pause is recognised', () =>
    expect(
      solve([
        L(0, 'Pause Young (Normal) (G1 Evacuation Pause)', 1, 1, '1'),
        L(1, 'Pause Young (Concurrent Start) (G1 Evacuation Pause)', 1, 1, '1'),
        L(2, 'Pause Remark', 1, 1, '1'),
        L(2, 'Pause Cleanup', 1, 1, '1'),
        L(3, 'Pause Young (Prepare Mixed) (G1 Evacuation Pause)', 1, 1, '1'),
        L(4, 'Pause Young (Mixed) (G1 Evacuation Pause)', 1, 1, '1'),
        L(5, 'Pause Full (G1 Compaction Pause)', 1, 1, '1'),
      ]).counts,
    ).toEqual({
      young: 1,
      'concurrent-start': 1,
      remark: 1,
      cleanup: 1,
      'prepare-mixed': 1,
      mixed: 1,
      full: 1,
    }));
  it('unseen case 4: nearest-rank median and p99 of four pauses', () => {
    const s = solve([
      young(0, '4'),
      young(1, '1'),
      young(2, '3'),
      young(3, '2'),
    ]);
    expect([s.medianMs, s.p99Ms, s.maxMs]).toEqual([2, 4, 4]);
  });
  it('unseen case 5: the total is exact to three places', () =>
    expect(solve([young(0, '0.100'), young(1, '0.200')]).totalMs).toBe(0.3));
  it('unseen case 6: heap sizes and pauses are read as numbers', () =>
    expect(
      solve([
        L(9, 'Pause Young (Mixed) (G1 Evacuation Pause)', 1234, 567, '12.345'),
      ]).pauses[0],
    ).toEqual({
      gc: 9,
      kind: 'mixed',
      beforeMb: 1234,
      afterMb: 567,
      pauseMs: 12.345,
    }));
  it('unseen case 7: no pauses, all zero', () =>
    expect(solve(['[0.005s][info][gc] Using G1'])).toEqual({
      pauses: [],
      counts: {},
      medianMs: 0,
      p99Ms: 0,
      maxMs: 0,
      totalMs: 0,
    }));
  it('unseen case 8: other log decorations do not matter', () =>
    expect(
      solve([
        '[2026-12-02T10:00:00.000+0000][3.2s][info][gc] GC(12) Pause Young (Normal) (G1 Evacuation Pause) 50M->20M(64M) 1.250ms',
      ]).pauses[0]!.pauseMs,
    ).toBe(1.25));
  it('unseen case 9: refuses a pause of a kind it does not know', () =>
    expect(() =>
      solve([L(0, 'Pause Young (Sideways) (Something)', 1, 1, '1')]),
    ).toThrow(RangeError));
}
