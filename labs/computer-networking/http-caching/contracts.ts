import { expect, it } from 'vitest';
import type { Request, Response, Result } from './model';

export function contracts(
  solve: (
    shared: boolean,
    response: Response,
    changes: number[],
    requests: Request[],
  ) => Result[],
) {
  /** "hit1 304:2" is a hit with version 1, and then a 304 with version 2. */
  const run = (
    shared: boolean,
    response: Response,
    changes: number[],
    requests: (number | [number, Record<string, string>])[],
  ) =>
    solve(
      shared,
      response,
      changes,
      requests.map((r) =>
        typeof r === 'number' ? { at: r } : { at: r[0], fields: r[1] },
      ),
    )
      .map((r) => `${r.result}:${r.version}`)
      .join(' ');

  it('unseen case 1', () =>
    // Fresh until just before 25 s, and stale at 25.
    expect(
      run(
        false,
        { cacheControl: 'max-age=25', etag: true },
        [],
        [7, 31, 32, 56, 57],
      ),
    ).toBe('200:1 hit:1 304:1 hit:1 304:1'));
  it('unseen case 2', () =>
    // A fresh answer is used even if the origin has something newer.
    expect(
      run(
        true,
        { cacheControl: 'max-age=100', etag: true },
        [10, 90],
        [0, 20, 99, 100, 150],
      ),
    ).toBe('200:1 hit:1 hit:1 200:3 hit:3'));
  it('unseen case 3', () =>
    // Without an ETag, there is nothing to ask with.
    expect(run(false, { cacheControl: 'max-age=5' }, [], [0, 4, 5, 12])).toBe(
      '200:1 hit:1 200:1 200:1',
    ));
  it('unseen case 4', () => {
    const none = { cacheControl: 'no-store, max-age=500', etag: true };
    expect(run(false, none, [2], [0, 1, 2])).toBe('200:1 200:1 200:2');
    const check = { cacheControl: 'max-age=500, no-cache', etag: true };
    expect(run(false, check, [2], [0, 1, 2, 3])).toBe(
      '200:1 304:1 200:2 304:2',
    );
    const zero = { cacheControl: 'max-age=0', etag: true };
    expect(run(true, zero, [2], [0, 0, 2])).toBe('200:1 304:1 200:2');
  });
  it('unseen case 5', () => {
    // s-maxage and private are for shared caches only.
    const both = { cacheControl: 'max-age=10, s-maxage=40', etag: true };
    expect(run(true, both, [], [0, 15, 39, 40])).toBe(
      '200:1 hit:1 hit:1 304:1',
    );
    expect(run(false, both, [], [0, 9, 15])).toBe('200:1 hit:1 304:1');
    const own = { cacheControl: 'private, max-age=10', etag: true };
    expect(run(true, own, [], [0, 5])).toBe('200:1 200:1');
    expect(run(false, own, [], [0, 5])).toBe('200:1 hit:1');
  });
  it('unseen case 6', () => {
    // One answer for each value, and the name in any case.
    const vary = {
      cacheControl: 'max-age=50',
      etag: true,
      vary: ['Accept-Encoding'],
    };
    expect(
      run(
        true,
        vary,
        [],
        [
          [0, { 'accept-encoding': 'br' }],
          [1, { 'Accept-Encoding': 'gzip' }],
          [2, { 'ACCEPT-ENCODING': 'br', cookie: 'x' }],
          3,
          [4, { 'accept-encoding': '' }],
          [50, { 'accept-encoding': 'gzip' }],
          [51, { 'accept-encoding': 'gzip' }],
          52,
        ],
      ),
    ).toBe('200:1 200:1 hit:1 200:1 200:1 hit:1 304:1 hit:1');
    expect(run(true, { ...vary, vary: ['*'] }, [], [0, 1])).toBe('200:1 200:1');
  });
  it('unseen case 7', () => {
    // No rule at all: stored, but always asked.
    expect(run(true, { etag: true }, [3], [0, 1, 3])).toBe('200:1 304:1 200:2');
    expect(
      run(true, { cacheControl: ' Public ,MAX-AGE="8"' }, [], [0, 7, 8]),
    ).toBe('200:1 hit:1 200:1');
  });
  it('unseen case 8', () => {
    expect(() => run(true, { cacheControl: 'max-age=soon' }, [], [0])).toThrow(
      RangeError,
    );
    expect(() => run(true, {}, [], [5, 4])).toThrow(RangeError);
    expect(run(true, { cacheControl: 'max-age=1' }, [], [])).toBe('');
  });
}
