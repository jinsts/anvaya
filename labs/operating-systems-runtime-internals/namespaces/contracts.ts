import { expect, it } from 'vitest';
import type { View, World } from './view';
// solve(world, viewer) returns what process `viewer` sees: the processes in
// its PID namespace and in namespaces nested under it, with the PIDs its own
// namespace gives them (each namespace numbers the processes it can see from
// 1, in creation order), sorted by PID; and the hostname of its UTS namespace
// and the interfaces of its network namespace. Throw a RangeError for an
// unknown viewer or namespace, a repeated process name, or PID namespaces
// whose parents form a loop.
const world = (
  pidNamespaces: World['pidNamespaces'],
  processes: [string, string, string?, string?][],
): World => ({
  pidNamespaces,
  hostnames: { h: 'host', c: 'ctr' },
  networks: { h: ['lo', 'eth0'], c: ['lo'] },
  processes: processes.map(([name, pid, uts = 'h', net = 'h']) => ({
    name,
    pid,
    uts,
    net,
  })),
});
const sees = (v: View) => v.processes.map((p) => `${p.name}=${p.pid}`);

export function contracts(solve: (world: World, viewer: string) => View) {
  const two = { root: null, inner: 'root' };
  it('unseen case 1: one namespace numbers in creation order', () =>
    expect(
      solve(
        world({ root: null }, [
          ['a', 'root'],
          ['b', 'root'],
        ]),
        'b',
      ),
    ).toEqual({
      processes: [
        { name: 'a', pid: 1 },
        { name: 'b', pid: 2 },
      ],
      hostname: 'host',
      interfaces: ['lo', 'eth0'],
    }));
  it('unseen case 2: the first process in a new namespace is 1', () =>
    expect(
      sees(
        solve(
          world(two, [
            ['a', 'root'],
            ['x', 'inner'],
            ['y', 'inner'],
          ]),
          'y',
        ),
      ),
    ).toEqual(['x=1', 'y=2']));
  it('unseen case 3: the parent namespace numbers them its own way', () =>
    expect(
      sees(
        solve(
          world(two, [
            ['a', 'root'],
            ['x', 'inner'],
            ['b', 'root'],
          ]),
          'a',
        ),
      ),
    ).toEqual(['a=1', 'x=2', 'b=3']));
  it('unseen case 4: a middle namespace sees down, not up', () =>
    expect(
      sees(
        solve(
          world({ r: null, m: 'r', l: 'm' }, [
            ['top', 'r'],
            ['mid', 'm'],
            ['low', 'l'],
          ]),
          'mid',
        ),
      ),
    ).toEqual(['mid=1', 'low=2']));
  it('unseen case 5: hostname and network follow their own namespaces', () => {
    const v = solve(world(two, [['a', 'root', 'c', 'c']]), 'a');
    expect([v.hostname, v.interfaces]).toEqual(['ctr', ['lo']]);
  });
  it('unseen case 6: an unknown viewer', () =>
    expect(() => solve(world(two, [['a', 'root']]), 'z')).toThrow(RangeError));
  it('unseen case 7: an unknown PID namespace', () =>
    expect(() => solve(world(two, [['a', 'nope']]), 'a')).toThrow(RangeError));
  it('unseen case 8: a repeated process name', () =>
    expect(() =>
      solve(
        world(two, [
          ['a', 'root'],
          ['a', 'inner'],
        ]),
        'a',
      ),
    ).toThrow(RangeError));
  it('unseen case 9: namespaces in a loop', () =>
    expect(() => solve(world({ p: 'q', q: 'p' }, [['a', 'p']]), 'a')).toThrow(
      RangeError,
    ));
}
