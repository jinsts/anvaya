import { expect, it } from 'vitest';
type Solve = (listener: {
  backlog: number;
  patience: number;
  arrivals: number[];
  accepts: number[];
}) => { connected: number | null; accepted: number | null }[];

export function contracts(solve: Solve): void {
  const run = (
    backlog: number,
    patience: number,
    arrivals: number[],
    accepts: number[],
  ) =>
    solve({ backlog, patience, arrivals, accepts }).map((o) => [
      o.connected,
      o.accepted,
    ]);
  it('unseen case 1', () =>
    // Nobody accepts: the queue fills, and the rest give up.
    expect(run(3, 2500, [0, 1, 2, 3, 4, 5], [])).toEqual([
      [0, null],
      [1, null],
      [2, null],
      [3, null],
      [null, null],
      [null, null],
    ]));
  it('unseen case 2', () =>
    // A backlog of 0 still has room for one, and room comes back in between.
    expect(run(0, 5000, [0, 10, 30], [20, 1020])).toEqual([
      [0, 20],
      [2010, null],
      [30, 1020],
    ]));
  it('unseen case 3', () =>
    // Calls that wait take a connection without the queue.
    expect(run(0, 1000, [50, 60, 70, 80], [0, 10])).toEqual([
      [50, 50],
      [60, 60],
      [70, null],
      [null, null],
    ]));
  it('unseen case 4', () =>
    // The first to connect is the first accepted, not the first to try.
    expect(run(1, 5000, [0, 5, 10, 900], [500, 1300, 1400, 1500])).toEqual([
      [0, 500],
      [5, 1300],
      [2010, 2010],
      [900, 1400],
    ]));
  it('unseen case 5', () => {
    // A SYN that would leave exactly when patience ends is not sent.
    expect(run(0, 1000, [0, 5], [100])).toEqual([
      [0, 100],
      [null, null],
    ]);
    expect(run(0, 1001, [0, 5], [100])).toEqual([
      [0, 100],
      [1005, null],
    ]);
  });
  it('unseen case 6', () =>
    // At the same moment, the program takes one before the next arrives.
    expect(run(0, 10, [0, 7, 7], [7])).toEqual([
      [0, 7],
      [7, null],
      [null, null],
    ]));
  it('unseen case 7', () => {
    // A client that is connected waits in the queue past its patience.
    expect(run(2, 100, [0, 1], [5000, 6000])).toEqual([
      [0, 5000],
      [1, 6000],
    ]);
    expect(run(2, 100, [], [1])).toEqual([]);
  });
  it('unseen case 8', () => {
    for (const bad of [
      () => run(-1, 100, [], []),
      () => run(1.5, 100, [], []),
      () => run(1, 0, [], []),
      () => run(1, 100, [-1], []),
      () => run(1, 100, [], [5, 4]),
    ])
      expect(bad).toThrow(RangeError);
  });
}
