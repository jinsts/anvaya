import { expect, it } from 'vitest';
import type { Header, Split } from './encapsulation';
// solve(message, mtu, headers) cuts a message of `message` bytes into packets
// and adds the same headers to each. `headers` are listed outermost first;
// the first belongs to the link and is not counted in the MTU. Return the
// message bytes per packet, the bytes each header costs over all packets,
// everything the link carries, and the message's share of it. An empty
// message still takes one packet. Throw a RangeError for a negative or
// fractional message, no headers, or an MTU that leaves no room.
const h = (name: string, bytes: number): Header => ({ name, bytes });
const ETH = h('Ethernet', 14);

export function contracts(
  solve: (message: number, mtu: number, headers: readonly Header[]) => Split,
) {
  const check = (
    actual: Split,
    segments: number[],
    overhead: number[],
    linkBytes: number,
    efficiency: number,
  ) => {
    expect(actual.segments).toEqual(segments);
    expect(actual.overhead).toEqual(overhead);
    expect(actual.linkBytes).toBe(linkBytes);
    expect(actual.efficiency).toBeCloseTo(efficiency, 6);
  };
  it('unseen case 1: a message that fits one packet', () =>
    check(
      solve(200, 1500, [ETH, h('IPv4', 20), h('TCP', 20)]),
      [200],
      [14, 20, 20],
      254,
      0.787402,
    ));
  it('unseen case 2: an exact fit', () =>
    check(
      solve(2920, 1500, [ETH, h('IPv4', 20), h('TCP', 20)]),
      [1460, 1460],
      [28, 40, 40],
      3028,
      0.964333,
    ));
  it('unseen case 3: one byte over', () =>
    check(
      solve(2921, 1500, [ETH, h('IPv4', 20), h('TCP', 20)]),
      [1460, 1460, 1],
      [42, 60, 60],
      3083,
      0.947454,
    ));
  it('unseen case 4: IPv6 on its smallest link', () =>
    check(
      solve(2500, 1280, [ETH, h('IPv6', 40), h('TCP', 32)]),
      [1208, 1208, 84],
      [42, 120, 96],
      2758,
      0.906454,
    ));
  it('unseen case 5: a packet inside a packet', () =>
    check(
      solve(3000, 1400, [ETH, h('IPv4', 20), h('IPv4', 20), h('TCP', 20)]),
      [1340, 1340, 320],
      [42, 60, 60, 60],
      3222,
      0.931099,
    ));
  it('unseen case 6: no message, only headers', () =>
    check(
      solve(0, 1500, [ETH, h('IPv4', 20), h('TCP', 40)]),
      [0],
      [14, 20, 40],
      74,
      0,
    ));
  it('unseen case 7: room for a single byte', () =>
    check(
      solve(2, 41, [ETH, h('IPv4', 20), h('TCP', 20)]),
      [1, 1],
      [28, 40, 40],
      110,
      0.018182,
    ));
  it('unseen case 8: an MTU the headers fill', () =>
    expect(() => solve(1, 40, [ETH, h('IPv4', 20), h('TCP', 20)])).toThrow(
      RangeError,
    ));
  it('unseen case 9: a negative message', () =>
    expect(() => solve(-1, 1500, [ETH, h('IPv4', 20)])).toThrow(RangeError));
  it('unseen case 10: no headers', () =>
    expect(() => solve(1, 1500, [])).toThrow(RangeError));
}
