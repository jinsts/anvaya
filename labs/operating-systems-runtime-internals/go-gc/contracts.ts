import { expect, it } from 'vitest';
import type { Heap, Settings, Target } from './target';
// solve(heap, settings, allocated) returns Go's heap target in MB, which
// setting bounds it, the headroom (target minus live, at least 0) and how
// many whole cycles allocating `allocated` MB takes. The GOGC target is
// live + (live + roots) × GOGC / 100, or none when GOGC is 'off'; a memory
// limit allows a heap of the limit minus `other` (default 0); the lower
// applies, boundBy 'gogc' on a tie, and 'none' with neither. Cycles are
// allocated / headroom rounded down: 0 with unbounded headroom, and null
// when a limit leaves no headroom and there is something to allocate.
// Throw a RangeError for a negative or non-finite live, roots, other or
// allocated, a GOGC below 0 that is not 'off', or a limit not above 0.
type Solve = (heap: Heap, settings: Settings, allocated?: number) => Target;

export function contracts(solve: Solve) {
  it('unseen case 1: GOGC=100 doubles the live heap plus its roots', () =>
    expect(solve({ live: 30, roots: 2 }, { gogc: 100 }, 640)).toEqual({
      target: 62,
      boundBy: 'gogc',
      headroom: 32,
      cycles: 20,
    }));

  it('unseen case 2: GOGC=25 runs far more often', () =>
    expect(solve({ live: 40, roots: 0 }, { gogc: 25 }, 1000)).toEqual({
      target: 50,
      boundBy: 'gogc',
      headroom: 10,
      cycles: 100,
    }));

  it('unseen case 3: a limit lower than the GOGC target bounds it', () =>
    expect(
      solve({ live: 30, roots: 2 }, { gogc: 100, limit: 50, other: 6 }, 100),
    ).toEqual({ target: 44, boundBy: 'limit', headroom: 14, cycles: 7 }));

  it('unseen case 4: a limit above the GOGC target changes nothing', () =>
    expect(
      solve({ live: 10, roots: 0 }, { gogc: 100, limit: 500, other: 10 }, 45),
    ).toEqual({ target: 20, boundBy: 'gogc', headroom: 10, cycles: 4 }));

  it('unseen case 5: GOGC off with a limit: only the limit', () =>
    expect(
      solve(
        { live: 100, roots: 4 },
        { gogc: 'off', limit: 256, other: 16 },
        700,
      ),
    ).toEqual({ target: 240, boundBy: 'limit', headroom: 140, cycles: 5 }));

  it('unseen case 6: GOGC off and no limit: no target and no cycles', () =>
    expect(solve({ live: 5, roots: 1 }, { gogc: 'off' }, 10_000)).toEqual({
      target: Infinity,
      boundBy: 'none',
      headroom: Infinity,
      cycles: 0,
    }));

  it('unseen case 7: a limit below the live heap leaves no headroom', () => {
    expect(
      solve({ live: 90, roots: 1 }, { gogc: 100, limit: 80, other: 5 }, 10),
    ).toEqual({ target: 75, boundBy: 'limit', headroom: 0, cycles: null });
    expect(
      solve({ live: 90, roots: 1 }, { gogc: 100, limit: 80, other: 5 }).cycles,
    ).toBe(0);
  });

  it('unseen case 8: refuses negative or non-finite sizes', () => {
    expect(() => solve({ live: -1, roots: 0 }, { gogc: 100 })).toThrow(
      RangeError,
    );
    expect(() => solve({ live: 1, roots: NaN }, { gogc: 100 })).toThrow(
      RangeError,
    );
    expect(() => solve({ live: 1, roots: 0 }, { gogc: 100 }, -5)).toThrow(
      RangeError,
    );
    expect(() =>
      solve({ live: 1, roots: 0 }, { gogc: 100, limit: 10, other: -1 }),
    ).toThrow(RangeError);
  });

  it('unseen case 9: refuses a negative GOGC and a limit of 0 or less', () => {
    expect(() => solve({ live: 1, roots: 0 }, { gogc: -10 })).toThrow(
      RangeError,
    );
    expect(() => solve({ live: 1, roots: 0 }, { gogc: 100, limit: 0 })).toThrow(
      RangeError,
    );
    expect(() =>
      solve({ live: 1, roots: 0 }, { gogc: 'never' as 'off' }),
    ).toThrow(RangeError);
  });
}
