import { expect, it } from 'vitest';
import type { Pool, Request, Result } from './model';

export function contracts(
  solve: (pool: Pool, requests: Request[]) => Result[],
) {
  /** "0/30 500/10r": requests at 0 and 500, the second one repeatable. */
  const run = (pool: Pool, text: string) =>
    solve(
      pool,
      text.split(' ').map((part) => {
        const [at, takes] = part.split('/');
        const repeatable = takes!.endsWith('r');
        return { at: Number(at), takes: parseInt(takes!, 10), repeatable };
      }),
    ).map((r) => `${r.used ? 'used' : 'new'} ${r.sent}-${r.done} ${r.result}`);

  it('unseen case 1', () =>
    // The second one saves the setup.
    expect(
      run({ size: 4, keep: 900, closesAfter: 900, trip: 5 }, '0/10 200/10'),
    ).toEqual(['new 10-30 answered', 'used 200-220 answered']));
  it('unseen case 2', () => {
    // Equal limits do not help: the window is one round trip long.
    const pool = { size: 1, keep: 300, closesAfter: 300, trip: 20 };
    // The first answer comes at 90, so the client knows of the end at 390.
    const second = (at: number) => run(pool, `0/10 ${at}/10`)[1];
    expect(second(349)).toBe('used 349-399 answered');
    expect(second(350)).toBe('used 350-390 reset');
    expect(second(389)).toBe('used 389-429 reset');
    expect(second(390)).toBe('new 430-480 answered');
  });
  it('unseen case 3', () =>
    // Three at once, with room for two.
    expect(
      run(
        { size: 2, keep: 5000, closesAfter: 9000, trip: 1 },
        '0/100 1/40 2/10 3/10',
      ),
    ).toEqual([
      'new 2-104 answered',
      'new 3-45 answered',
      'used 45-57 answered',
      'used 57-69 answered',
    ]));
  it('unseen case 4', () =>
    // One that may be repeated comes again on a new connection.
    expect(
      run(
        { size: 1, keep: 800, closesAfter: 400, trip: 30 },
        '0/0 480/5r 500/5',
      ),
    ).toEqual([
      'new 60-120 answered',
      'used 480-665 repeated',
      'used 665-730 answered',
    ]));
  it('unseen case 5', () =>
    // One that may not leaves an empty place behind.
    expect(
      run(
        { size: 1, keep: 800, closesAfter: 400, trip: 30 },
        '0/0 480/5 490/5',
      ),
    ).toEqual([
      'new 60-120 answered',
      'used 480-540 reset',
      'new 600-665 answered',
    ]));
  it('unseen case 6', () =>
    // A client that closes early enough never meets the race.
    expect(
      [259, 260, 330, 360].map(
        (at) =>
          run(
            { size: 1, keep: 200, closesAfter: 300, trip: 15 },
            `0/0 ${at}/0`,
          )[1],
      ),
    ).toEqual([
      'used 259-289 answered',
      'new 290-320 answered',
      'new 360-390 answered',
      'new 390-420 answered',
    ]));
  it('unseen case 7', () =>
    // Of two free ones, it takes the one that was used last.
    expect(
      run(
        { size: 2, keep: 100, closesAfter: 1000, trip: 1 },
        '0/0 0/50 90/0 100/200 101/0',
      ),
    ).toEqual([
      'new 2-4 answered',
      'new 2-54 answered',
      'used 90-92 answered',
      'used 100-302 answered',
      'used 101-103 answered',
    ]));
  it('unseen case 8', () => {
    expect(() =>
      run({ size: 0, keep: 1, closesAfter: 1, trip: 1 }, '0/0'),
    ).toThrow(RangeError);
    expect(() =>
      run({ size: 1, keep: 1, closesAfter: 1, trip: 1 }, '5/0 4/0'),
    ).toThrow(RangeError);
    // Without keeping, every request pays for its own connection.
    expect(
      run({ size: 1, keep: 0, closesAfter: 500, trip: 10 }, '0/0 40/0'),
    ).toEqual(['new 20-40 answered', 'new 60-80 answered']);
  });
}
