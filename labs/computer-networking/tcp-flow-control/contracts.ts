import { expect, it } from 'vitest';
type WindowEvent = { receive: number } | { read: number };
interface Announced {
  held: number;
  window: number;
  field: number;
}
type Solve = (
  buffer: number,
  segment: number,
  events: WindowEvent[],
) => Announced[];

export function contracts(solve: Solve): void {
  const windows = (...args: Parameters<Solve>) =>
    solve(...args).map((a) => [a.held, a.window, a.field]);
  it('unseen case 1', () => {
    // Nobody reads: every byte held is a byte less to send.
    expect(
      windows(6000, 1500, [
        { receive: 1500 },
        { receive: 700 },
        { receive: 3800 },
      ]),
    ).toEqual([
      [1500, 4500, 4500],
      [2200, 3800, 3800],
      [6000, 0, 0],
    ]);
    expect(solve(6000, 1500, [])).toEqual([]);
  });
  it('unseen case 2', () =>
    // Small reads add up before the window opens.
    expect(
      windows(6000, 1500, [
        { receive: 6000 },
        { read: 1499 },
        { read: 1 },
        { read: 1000 },
        { read: 900 },
      ]),
    ).toEqual([
      [6000, 0, 0],
      [4501, 0, 0],
      [4500, 1500, 1500],
      [3500, 1500, 1500],
      [2600, 3400, 3400],
    ]));
  it('unseen case 3', () =>
    // A buffer smaller than two segments: half of it is enough.
    expect(
      windows(1000, 1460, [{ receive: 1000 }, { read: 499 }, { read: 1 }]),
    ).toEqual([
      [1000, 0, 0],
      [501, 0, 0],
      [500, 500, 500],
    ]));
  it('unseen case 4', () =>
    // Free space held back by a small read is offered once a segment is due.
    expect(
      windows(5000, 1000, [
        { receive: 2000 },
        { read: 900 },
        { receive: 1000 },
        { read: 100 },
      ]),
    ).toEqual([
      [2000, 3000, 3000],
      [1100, 3000, 3000],
      [2100, 2000, 2000],
      [2000, 3000, 3000],
    ]));
  it('unseen case 5', () =>
    // 1 MiB needs a shift of 5, and the field loses the last bits.
    expect(windows(2 ** 20, 1460, [{ receive: 1460 }, { read: 1460 }])).toEqual(
      [
        [1460, 1_047_116, 32_722],
        [0, 1_048_576, 32_768],
      ],
    ));
  it('unseen case 6', () => {
    // The largest buffer without a shift, the next one, and the largest.
    const field = (buffer: number) =>
      solve(buffer, 1000, [{ receive: 1 }])[0]!.field;
    expect(field(65_535)).toBe(65_534);
    expect(field(65_536)).toBe(32_767);
    expect(field(65_535 * 2 ** 14)).toBe(65_534);
  });
  it('unseen case 7', () => {
    // A sender may not go past the window, even if the buffer has room.
    expect(() =>
      solve(4000, 1000, [{ receive: 4000 }, { read: 999 }, { receive: 1 }]),
    ).toThrow(RangeError);
    expect(() => solve(4000, 1000, [{ receive: 4001 }])).toThrow(RangeError);
  });
  it('unseen case 8', () => {
    for (const bad of [
      () => solve(4000, 1000, [{ read: 1 }]),
      () => solve(4000, 1000, [{ receive: 0 }]),
      () => solve(4000, 1000, [{ receive: 1.5 }]),
      () => solve(0, 1000, []),
      () => solve(4000, 0, []),
    ])
      expect(bad).toThrow(RangeError);
  });
}
