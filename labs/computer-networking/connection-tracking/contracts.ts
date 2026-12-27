import { expect, it } from 'vitest';
// solve(router, packets) returns what the router sends on for each packet:
// { from, to }, or null if it drops the packet.
//   router:  { address, ports: [first, last], idle }
//   packets: { at, on, from, to }, in time order (seconds). `on` is the side
//            the packet arrives on, 'lan' or 'wan'; from and to are
//            "address:port".
// - From the LAN: if the router tracks a flow with this from and to, use its
//   port. Otherwise start tracking one. Its port is the sender's own port if
//   that is in the range and no tracked flow to the same `to` uses it, or
//   else the lowest port in the range that no tracked flow to the same `to`
//   uses. With none left, drop the packet. Forward it with the source
//   replaced by the router's address and that port.
// - From the WAN: forward it only if it is addressed to the router's address
//   and the port of a tracked flow whose remote end is exactly `from`, with
//   the destination replaced by the LAN host's address and port.
// - Every forwarded packet, in either direction, restarts its flow's idle
//   time. A flow is forgotten once `idle` seconds have passed since then.
// - Refuse packets out of time order with a RangeError.
type Router = { address: string; ports: [number, number]; idle: number };
type Packet = { at: number; on: 'lan' | 'wan'; from: string; to: string };
type Solve = (
  router: Router,
  packets: Packet[],
) => ({ from: string; to: string } | null)[];
export function contracts(solve: Solve) {
  const router: Router = {
    address: '198.51.100.1',
    ports: [5000, 5002],
    idle: 60,
  };
  const web = '192.0.2.10:443';
  const lan = (at: number, from: string, to = web): Packet => ({
    at,
    on: 'lan',
    from,
    to,
  });
  const wan = (at: number, port: number, from = web): Packet => ({
    at,
    on: 'wan',
    from,
    to: `198.51.100.1:${port}`,
  });
  const out = (port: number, to = web) => ({
    from: `198.51.100.1:${port}`,
    to,
  });
  const back = (to: string, from = web) => ({ from, to });
  const a = '192.168.7.1:5001';
  const b = '192.168.7.2:5001';
  it('unseen case 1', () =>
    expect(solve(router, [lan(0, a), wan(1, 5001), lan(2, a)])).toEqual([
      out(5001),
      back(a),
      out(5001),
    ]));
  it('unseen case 2', () =>
    // Nobody inside has spoken, or not to this end, or not on this address.
    expect(
      solve(router, [
        wan(0, 5001),
        lan(1, a),
        wan(2, 5001, '192.0.2.10:80'),
        wan(3, 5001, '192.0.2.11:443'),
        { at: 4, on: 'wan', from: web, to: '198.51.100.2:5001' },
        wan(5, 5001),
      ]),
    ).toEqual([null, out(5001), null, null, null, back(a)]));
  it('unseen case 3', () =>
    // The same port twice towards one server: the second gets another.
    expect(
      solve(router, [lan(0, a), lan(1, b), wan(2, 5000), wan(3, 5001)]),
    ).toEqual([out(5001), out(5000), back(b), back(a)]));
  it('unseen case 4', () => {
    // Towards different servers the port is no conflict.
    const other = '192.0.2.99:443';
    expect(
      solve(router, [lan(0, a), lan(1, b, other), wan(2, 5001, other)]),
    ).toEqual([out(5001), out(5001, other), back(b, other)]);
  });
  it('unseen case 5', () =>
    // Three ports, four hosts; a port comes back when its flow is forgotten.
    expect(
      solve(router, [
        lan(0, '192.168.7.1:80'),
        lan(10, '192.168.7.2:80'),
        lan(20, '192.168.7.3:80'),
        lan(30, '192.168.7.4:80'),
        lan(60, '192.168.7.4:80'),
      ]),
    ).toEqual([out(5000), out(5001), out(5002), null, out(5000)]));
  it('unseen case 6', () =>
    // 59 idle seconds are not 60, and a reply counts as use.
    expect(
      solve(router, [lan(0, a), wan(59, 5001), wan(118, 5001), wan(178, 5001)]),
    ).toEqual([out(5001), back(a), back(a), null]));
  it('unseen case 7', () =>
    // A dropped packet keeps nothing alive.
    expect(
      solve(router, [
        lan(0, a),
        wan(50, 5001, '192.0.2.66:443'),
        wan(60, 5001),
        lan(61, a),
        wan(62, 5001),
      ]),
    ).toEqual([out(5001), null, null, out(5001), back(a)]));
  it('unseen case 8', () => {
    expect(() => solve(router, [lan(5, a), lan(4, b)])).toThrow(RangeError);
    expect(solve(router, [])).toEqual([]);
  });
}
