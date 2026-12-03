import { expect, it } from 'vitest';
import type { Outcome, Step } from './carriers';
// solve(tasks, carriers) runs virtual threads, each a list of steps, on that
// many carrier threads and returns each task's finish time and the carrier
// time spent pinned. CPU work and a pinned sleep (a sleep inside
// synchronized) hold a carrier; a plain sleep gives it up until the thread
// wakes. A mounted thread keeps its carrier from one CPU or pinned step to
// the next; a thread that needs a carrier waits for a free one, first come,
// first served (by when it became ready, then task order). Throw a
// RangeError for carriers that are not a whole number of at least 1, or a
// step that is negative or of an unknown kind.
type Solve = (tasks: Step[][], carriers: number) => Outcome;
const many = (n: number, s: Step) => Array.from({ length: n }, () => [s]);

export function contracts(solve: Solve) {
  it('unseen case 1: one task of CPU work', () =>
    expect(solve([[{ cpu: 5 }]], 1)).toEqual({ finish: [5], pinnedMs: 0 }));
  it('unseen case 2: sleeps unmount, so they overlap on one carrier', () =>
    expect(solve(many(3, { sleep: 10 }), 1)).toEqual({
      finish: [10, 10, 10],
      pinnedMs: 0,
    }));
  it('unseen case 3: pinned sleeps hold the only carrier, one after another', () =>
    expect(solve(many(3, { pinnedSleep: 10 }), 1)).toEqual({
      finish: [10, 20, 30],
      pinnedMs: 30,
    }));
  it('unseen case 4: two carriers run two pinned sleeps at a time', () =>
    expect(solve(many(4, { pinnedSleep: 10 }), 2).finish).toEqual([
      10, 10, 20, 20,
    ]));
  it('unseen case 5: a thread sleeps off its carrier and waits for one to come back', () =>
    expect(
      solve([[{ cpu: 2 }, { sleep: 5 }, { cpu: 3 }], [{ cpu: 4 }]], 1).finish,
    ).toEqual([10, 6]));
  it('unseen case 6: a pinned thread delays everyone’s CPU work', () =>
    expect(solve([[{ pinnedSleep: 10 }], [{ cpu: 1 }]], 1)).toEqual({
      finish: [10, 11],
      pinnedMs: 10,
    }));
  it('unseen case 7: a mounted thread keeps its carrier between CPU steps', () =>
    expect(solve([[{ cpu: 3 }, { cpu: 3 }], [{ cpu: 1 }]], 1).finish).toEqual([
      6, 7,
    ]));
  it('unseen case 8: a task with no steps finishes at once', () =>
    expect(solve([[], [{ cpu: 1 }]], 1).finish).toEqual([0, 1]));
  it('unseen case 9: refuses bad carrier counts and bad steps', () => {
    expect(() => solve([], 0)).toThrow(/carriers/);
    expect(() => solve([], 1.5)).toThrow(RangeError);
    expect(() => solve([[{ cpu: -1 }]], 1)).toThrow(RangeError);
    expect(() => solve([[{ yield: 1 } as unknown as Step]], 1)).toThrow(
      RangeError,
    );
  });
}
