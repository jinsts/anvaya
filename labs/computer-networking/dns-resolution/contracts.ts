import { expect, it } from 'vitest';
import type { Answer, Entry, Zone } from './model';

type Solve = (
  zones: Zone[],
  queries: { at: number; name: string }[],
) => Answer[];

/** The expected results were checked by a second program in Python. */
export function contracts(solve: Solve) {
  const rec = (line: string): Entry => {
    const [name, ttl, type, value] = line.split(' ');
    return { name: name!, ttl: Number(ttl), type: type as 'A', value: value! };
  };
  const zone = (name: string, negative: number, ...lines: string[]): Zone => ({
    name,
    negative,
    records: lines.map(rec),
  });
  const root = zone('.', 500, 'org 9000 NS ns.org');
  const org = zone(
    'org',
    400,
    'a.org 9000 NS ns.a.org',
    'b.org 100 NS ns.b.org',
    'gone.org 9000 NS ns.gone.org',
  );
  const a = zone(
    'a.org',
    70,
    'a.org 200 A 198.51.100.1',
    'www.a.org 50 CNAME edge.b.org',
    'old.a.org 90 CNAME none.a.org',
    'mx.eu.a.org 40 A 198.51.100.9',
    'x.a.org 60 CNAME y.a.org',
    'y.a.org 60 CNAME x.a.org',
    'now.a.org 0 A 198.51.100.7',
    'also.a.org 45 CNAME now.a.org',
  );
  const b = zone(
    'b.org',
    30,
    'edge.b.org 500 A 203.0.113.5',
    'edge.b.org 500 A 203.0.113.6',
  );
  const all = [root, org, a, b];
  const run = (...queries: [number, string][]) =>
    solve(
      all,
      queries.map(([at, name]) => ({ at, name })),
    );
  const edge = ['203.0.113.5', '203.0.113.6'];

  it('unseen case 1', () =>
    // An alias leads into another zone, whose parent is known already.
    expect(run([0, 'www.a.org'], [20, 'WWW.a.org'], [50, 'www.a.org'])).toEqual(
      [
        { result: edge, ttl: 50, asked: ['.', 'org', 'a.org', 'org', 'b.org'] },
        { result: edge, ttl: 30, asked: [] },
        { result: edge, ttl: 50, asked: ['a.org'] },
      ],
    ));
  it('unseen case 2', () =>
    // "No such name" is kept as long as its zone says, and not a second longer.
    expect(run([5, 'no.a.org'], [74, 'no.a.org'], [75, 'no.a.org'])).toEqual([
      { result: 'NXDOMAIN', ttl: 70, asked: ['.', 'org', 'a.org'] },
      { result: 'NXDOMAIN', ttl: 1, asked: [] },
      { result: 'NXDOMAIN', ttl: 70, asked: ['a.org'] },
    ]));
  it('unseen case 3', () =>
    // The delegation runs out before the address does.
    expect(
      run([0, 'edge.b.org'], [150, 'edge.b.org'], [500, 'edge.b.org']),
    ).toEqual([
      { result: edge, ttl: 500, asked: ['.', 'org', 'b.org'] },
      { result: edge, ttl: 350, asked: [] },
      { result: edge, ttl: 500, asked: ['org', 'b.org'] },
    ]));
  it('unseen case 4', () =>
    // Aliases in a circle, and a delegation to a zone that no server has.
    expect(run([0, 'x.a.org'], [1, 'gone.org'], [2, 'y.a.org'])).toEqual([
      { result: 'SERVFAIL', ttl: 0, asked: ['.', 'org', 'a.org'] },
      { result: 'SERVFAIL', ttl: 0, asked: ['org', 'gone.org'] },
      { result: 'SERVFAIL', ttl: 0, asked: [] },
    ]));
  it('unseen case 5', () =>
    // A TTL of 0 serves only the query that asked.
    expect(run([0, 'also.a.org'], [0, 'now.a.org'], [9, 'also.a.org'])).toEqual(
      [
        { result: ['198.51.100.7'], ttl: 0, asked: ['.', 'org', 'a.org'] },
        { result: ['198.51.100.7'], ttl: 0, asked: ['a.org'] },
        { result: ['198.51.100.7'], ttl: 0, asked: ['a.org'] },
      ],
    ));
  it('unseen case 6', () =>
    // The name exists, because something is below it, but has no address.
    expect(run([0, 'eu.a.org'], [1, 'org'], [2, 'old.a.org'])).toEqual([
      { result: 'NODATA', ttl: 70, asked: ['.', 'org', 'a.org'] },
      { result: 'NODATA', ttl: 400, asked: ['org'] },
      { result: 'NXDOMAIN', ttl: 70, asked: ['a.org'] },
    ]));
  it('unseen case 7', () =>
    // The end of one name is not the parent of another.
    expect(run([0, 'a.org'], [0, 'aa.org'], [0, 'com'])).toEqual([
      { result: ['198.51.100.1'], ttl: 200, asked: ['.', 'org', 'a.org'] },
      { result: 'NXDOMAIN', ttl: 400, asked: ['org'] },
      { result: 'NXDOMAIN', ttl: 500, asked: ['.'] },
    ]));
  it('unseen case 8', () => {
    expect(() => solve([org, a], [{ at: 0, name: 'a.org' }])).toThrow(
      RangeError,
    );
    expect(() => run([3, 'a.org'], [2, 'a.org'])).toThrow(RangeError);
    expect(run()).toEqual([]);
  });
}
