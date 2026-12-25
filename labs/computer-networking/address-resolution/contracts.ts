import { expect, it } from 'vitest';
// solve(host, timeout, events, initial) runs one host's address resolution.
// host is { ip, mac }; initial is the starting cache of { ip, mac, seen }.
// Events come in order with times in seconds that never decrease:
// { kind: 'send', to } means the host has an IP packet for that neighbour;
// { kind: 'arp', op: 'request' | 'reply', senderIp, senderMac, targetIp }
// means an ARP packet arrives. Before each event, forget entries whose seen
// time is `timeout` or more seconds ago. A packet for a cached address goes
// out as { kind: 'data', to: mac, ip }. Otherwise it waits, and the first
// waiting packet for that address sends { kind: 'request', to:
// 'ff:ff:ff:ff:ff:ff', targetIp }. For an ARP packet: if the sender's IP is
// cached, update its MAC and seen time; if the target is this host, add the
// sender if it was not cached, and answer a request with { kind: 'reply',
// to: senderMac, targetIp: senderIp }. Then, if the sender is now cached,
// send its waiting packets as data frames. Return each event's frames in
// that order and the final cache sorted by address. Refuse with a
// RangeError: a malformed IPv4 or MAC address (a host's MAC may not be the
// broadcast address), a timeout that is not positive, a time that
// decreases, and a packet for the host's own address.
type Entry = { ip: string; mac: string; seen: number };
type Host = { ip: string; mac: string };
type Event =
  | { at: number; kind: 'send'; to: string }
  | {
      at: number;
      kind: 'arp';
      op: 'request' | 'reply';
      senderIp: string;
      senderMac: string;
      targetIp: string;
    };
type Frame = { kind: string; to: string; ip?: string; targetIp?: string };
type Solve = (
  host: Host,
  timeout: number,
  events: Event[],
  initial?: Entry[],
) => { frames: Frame[][]; cache: Entry[] };
const ME: Host = { ip: '172.16.0.10', mac: '02:00:00:00:10:10' };
const G = { ip: '172.16.0.1', mac: '02:00:00:00:10:01' };
const N = { ip: '172.16.0.20', mac: '02:00:00:00:10:20' };
const ALL = 'ff:ff:ff:ff:ff:ff';
const arp = (
  at: number,
  op: 'request' | 'reply',
  from: { ip: string; mac: string },
  targetIp: string,
): Event => ({
  at,
  kind: 'arp',
  op,
  senderIp: from.ip,
  senderMac: from.mac,
  targetIp,
});
export function contracts(solve: Solve) {
  it('unseen case 1', () =>
    expect(
      solve(ME, 30, [{ at: 10, kind: 'send', to: G.ip }], [{ ...G, seen: 0 }]),
    ).toEqual({
      frames: [[{ kind: 'data', to: G.mac, ip: G.ip }]],
      cache: [{ ...G, seen: 0 }],
    }));
  it('unseen case 2', () =>
    expect(
      solve(ME, 30, [
        { at: 0, kind: 'send', to: N.ip },
        { at: 0, kind: 'send', to: N.ip },
        arp(1, 'reply', N, ME.ip),
      ]),
    ).toEqual({
      frames: [
        [{ kind: 'request', to: ALL, targetIp: N.ip }],
        [],
        [
          { kind: 'data', to: N.mac, ip: N.ip },
          { kind: 'data', to: N.mac, ip: N.ip },
        ],
      ],
      cache: [{ ...N, seen: 1 }],
    }));
  it('unseen case 3', () =>
    expect(
      solve(ME, 30, [{ at: 30, kind: 'send', to: G.ip }], [{ ...G, seen: 0 }]),
    ).toEqual({
      frames: [[{ kind: 'request', to: ALL, targetIp: G.ip }]],
      cache: [],
    }));
  it('unseen case 4', () =>
    expect(
      solve(
        ME,
        30,
        [arp(5, 'request', { ip: G.ip, mac: '02:00:00:00:10:99' }, G.ip)],
        [{ ...G, seen: 0 }],
      ),
    ).toEqual({
      frames: [[]],
      cache: [{ ip: G.ip, mac: '02:00:00:00:10:99', seen: 5 }],
    }));
  it('unseen case 5', () =>
    expect(solve(ME, 30, [arp(5, 'request', N, N.ip)])).toEqual({
      frames: [[]],
      cache: [],
    }));
  it('unseen case 6', () =>
    expect(solve(ME, 30, [arp(2, 'request', N, ME.ip)])).toEqual({
      frames: [[{ kind: 'reply', to: N.mac, targetIp: N.ip }]],
      cache: [{ ...N, seen: 2 }],
    }));
  it('unseen case 7', () =>
    expect(
      solve(
        ME,
        30,
        [arp(4, 'request', N, G.ip)],
        [
          { ...G, seen: 0 },
          { ...N, seen: 0 },
        ],
      ),
    ).toEqual({
      frames: [[]],
      cache: [
        { ...G, seen: 0 },
        { ...N, seen: 4 },
      ],
    }));
  it('unseen case 8', () => {
    const send: Event = { at: 0, kind: 'send', to: G.ip };
    expect(() => solve(ME, 0, [send])).toThrow(RangeError);
    expect(() => solve(ME, 30, [{ ...send, to: '172.16.0' }])).toThrow(
      RangeError,
    );
    expect(() => solve(ME, 30, [{ ...send, at: 3 }, send])).toThrow(RangeError);
    expect(() => solve(ME, 30, [{ ...send, to: ME.ip }])).toThrow(RangeError);
    expect(() =>
      solve(ME, 30, [arp(0, 'reply', { ip: G.ip, mac: ALL }, ME.ip)]),
    ).toThrow(RangeError);
  });
}
