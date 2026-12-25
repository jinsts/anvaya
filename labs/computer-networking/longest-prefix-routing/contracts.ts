import { expect, it } from 'vitest';
// solve(routes, destination) returns the route a packet to `destination`
// takes. A route is { prefix, via?, metric? }: a CIDR block, whose address may
// have host bits set, the next router's address, and a preference (0 if
// absent). Of the routes whose prefix holds the destination, choose the one
// with the longest prefix, and of those the one with the lowest metric; the
// order of the list does not matter. Return that route object unchanged. An
// IPv4 route never holds an IPv6 destination, and the reverse. If no route
// holds the destination, throw an Error whose message contains "No route".
// Refuse with a RangeError: a malformed prefix or destination, and a choice
// between two routes with the same prefix and the same metric. You may import
// parseAddress, parseCidr and contains from ../ip-addressing/model.
type Route = { prefix: string; via?: string; metric?: number };
type Solve = (routes: Route[], destination: string) => Route;
export function contracts(solve: Solve) {
  const routes: Route[] = [
    { prefix: '172.16.0.0/12', via: '192.168.1.2' },
    { prefix: '0.0.0.0/0', via: '192.168.1.1' },
    { prefix: '172.16.8.0/21', via: '192.168.1.3' },
    { prefix: '192.168.1.0/24' },
    { prefix: '172.16.10.0/24', via: '192.168.1.4' },
  ];
  it('unseen case 1', () =>
    expect(solve(routes, '172.16.10.77')).toEqual(routes[4]));
  it('unseen case 2', () =>
    // In the /21 and not in the /24.
    expect(solve(routes, '172.16.15.255')).toEqual(routes[2]));
  it('unseen case 3', () => {
    expect(solve(routes, '172.16.16.0')).toEqual(routes[0]);
    expect(solve(routes, '172.32.0.1')).toEqual(routes[1]);
  });
  it('unseen case 4', () =>
    expect(solve(routes, '192.168.1.200')).toEqual(routes[3]));
  it('unseen case 5', () => {
    // A longer prefix wins whatever the metrics say; a tie goes to the lower.
    const metrics: Route[] = [
      { prefix: '0.0.0.0/0', via: '10.0.0.1', metric: 10 },
      { prefix: '0.0.0.0/0', via: '10.0.0.2', metric: 5 },
      { prefix: '10.9.0.0/16', via: '10.0.0.3', metric: 900 },
    ];
    expect(solve(metrics, '8.8.8.8')).toEqual(metrics[1]);
    expect(solve(metrics, '10.9.1.1')).toEqual(metrics[2]);
  });
  it('unseen case 6', () => {
    const v6: Route[] = [
      { prefix: '::/0', via: 'fe80::1' },
      { prefix: '2001:db8::/32', via: 'fe80::2' },
      { prefix: '2001:db8:0:40::7/64' },
      { prefix: '0.0.0.0/0', via: '10.0.0.1' },
    ];
    expect(solve(v6, '2001:db8:0:40:1::')).toEqual(v6[2]);
    expect(solve(v6, '2001:db8:0:41::1')).toEqual(v6[1]);
    expect(solve(v6, '2001:db9::1')).toEqual(v6[0]);
  });
  it('unseen case 7', () => {
    expect(() => solve(routes.slice(2), '9.9.9.9')).toThrow(/No route/);
    expect(() => solve([], '10.0.0.1')).toThrow(/No route/);
    expect(() => solve([{ prefix: '0.0.0.0/0' }], '::1')).toThrow(/No route/);
  });
  it('unseen case 8', () => {
    const twice: Route[] = [
      { prefix: '10.1.0.0/16', via: '10.0.0.1', metric: 7 },
      { prefix: '10.1.0.0/16', via: '10.0.0.2', metric: 7 },
      { prefix: '10.1.2.0/24', via: '10.0.0.3' },
    ];
    expect(() => solve(twice, '10.1.9.9')).toThrow(RangeError);
    // The tie is no problem where a longer prefix decides.
    expect(solve(twice, '10.1.2.9')).toEqual(twice[2]);
    expect(() => solve([{ prefix: '10.0.0.0/40' }], '10.0.0.1')).toThrow(
      RangeError,
    );
    expect(() => solve(routes, '172.16.10')).toThrow(RangeError);
  });
}
