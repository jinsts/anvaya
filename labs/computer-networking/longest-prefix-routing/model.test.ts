import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contains, parseAddress, parseCidr } from '../ip-addressing/model';
import { routingExample } from './example';
import {
  CLIENT,
  DESTINATIONS,
  LOST_ADDRESS,
  MACHINES,
  RouteTrie,
  SERVER_ADDRESS,
  choose,
  follow,
  matches,
  prefixTree,
  solve,
  table,
  type PrefixNode,
  type Route,
} from './model';
import {
  recordedChoices,
  recordedProbes,
  recordedRoutes,
  section,
} from './recording';

const here = (name: string) => new URL(name, import.meta.url);
const recorded = readFileSync(here('routes.txt'), 'utf8');
const routes = table(CLIENT);

describe('against the kernel', () => {
  it('starts from the table the kernel printed', () => {
    const order = (list: Route[]) =>
      list
        .map(
          (r) =>
            `${r.prefix.replace('10.0.0.1/24', '10.0.0.0/24')} ${r.via ?? 'link'}`,
        )
        .sort();
    expect(order(recordedRoutes(recorded))).toEqual(order(routes));
  });

  it('chooses the next hop the kernel chose for every destination', () => {
    const choices = recordedChoices(recorded);
    expect(choices.map((c) => c.to)).toEqual(DESTINATIONS);
    for (const { to, via } of choices)
      expect(choose(routes, to)!.via ?? null, to).toBe(via);
  });

  it('breaks a tie by the lower metric, as the kernel did', () => {
    const tie = [
      { prefix: '0.0.0.0/0', via: '10.0.0.253', metric: 50 },
      { prefix: '0.0.0.0/0', via: '10.0.0.252', metric: 100 },
    ];
    expect(section(recorded, 'metrics')[0]).toContain(
      `${SERVER_ADDRESS} via ${choose(tie, SERVER_ADDRESS)!.via} `,
    );
  });

  it('has no route without the default, as the kernel reported', () => {
    expect(
      choose(
        routes.filter((r) => r.prefix !== '0.0.0.0/0'),
        SERVER_ADDRESS,
      ),
    ).toBeNull();
    expect(section(recorded, 'no route')).toEqual([
      'RTNETLINK answers: Network is unreachable',
    ]);
  });

  it('gets each probe’s report from the machine that sent it', () => {
    const probes = recordedProbes(recorded);
    expect(probes.map((p) => [p.to, p.ttl])).toEqual([
      [SERVER_ADDRESS, 1],
      [SERVER_ADDRESS, 2],
      [SERVER_ADDRESS, 3],
      [LOST_ADDRESS, 64],
    ]);
    for (const probe of probes) {
      const journey = follow(MACHINES, 'client', probe.to, probe.ttl);
      expect(journey.from).toBe(probe.reportFrom);
      expect(journey.outcome).toBe(probe.expired ? 'TTL expired' : 'delivered');
    }
  });
});

describe('choosing a route', () => {
  it('lists every match, longest first', () => {
    expect(matches(routes, '10.20.70.1').map((r) => r.prefix)).toEqual([
      '10.20.64.0/18',
      '10.20.0.0/16',
      '0.0.0.0/0',
    ]);
  });

  it('ignores the order of the table', () => {
    const reversed = [...routes].reverse();
    for (const to of DESTINATIONS)
      expect(choose(reversed, to)).toEqual(choose(routes, to));
  });

  it('follows RFC 1812’s own example', () => {
    const rfc = [
      '10.144.2.0/24',
      '10.0.0.0/8',
      '10.144.0.0/16',
      '128.12.0.0/16',
    ].map((prefix) => ({ prefix }));
    expect(matches(rfc, '10.144.2.5').map((r) => r.prefix)).toEqual([
      '10.144.2.0/24',
      '10.144.0.0/16',
      '10.0.0.0/8',
    ]);
  });

  it('breaks one destination and no other when the VPN’s route arrives', () => {
    // The hook: the table before and after 10.20.0.0/16 is added.
    const before = routes.filter((r) => r.prefix !== '10.20.0.0/16');
    const changed = DESTINATIONS.filter(
      (to) => choose(before, to)!.via !== choose(routes, to)!.via,
    );
    expect(changed).toEqual(['10.20.5.9']);
    expect(choose(before, '10.20.5.9')!.via).toBe('10.0.0.254');
    // No metric moves it back; a longer prefix does.
    const cheap = routes.map((r) =>
      r.prefix === '10.20.0.0/16' ? { ...r, metric: 9999 } : r,
    );
    expect(choose(cheap, '10.20.5.9')!.via).toBe('10.0.0.253');
    const longer = [...routes, { prefix: '10.20.5.9/32', via: '10.0.0.254' }];
    expect(choose(longer, '10.20.5.9')!.via).toBe('10.0.0.254');
  });

  it('answers card 01 and the README’s example', () => {
    const card = [
      { prefix: '0.0.0.0/0', via: '10.0.0.254' },
      { prefix: '10.0.0.0/8', via: '10.0.0.253' },
      { prefix: '10.20.0.0/16', via: '10.0.0.252' },
      { prefix: '10.20.128.0/17', via: '10.0.0.251' },
    ];
    expect(
      ['10.20.127.255', '10.20.128.0', '10.21.0.1', '11.0.0.1'].map(
        (to) => solve(card, to).via,
      ),
    ).toEqual(['10.0.0.252', '10.0.0.251', '10.0.0.253', '10.0.0.254']);
    const readme = [
      { prefix: '0.0.0.0/0', via: '10.0.0.254' },
      { prefix: '10.0.0.0/24' },
    ];
    expect(solve(readme, '10.0.0.9')).toBe(readme[1]);
    expect(solve(readme, '9.9.9.9')).toBe(readme[0]);
  });

  it('answers the concept check: length first, metric only for ties', () => {
    const check = [
      { prefix: '0.0.0.0/0', via: 'A', metric: 10 },
      { prefix: '172.16.0.0/12', via: 'B', metric: 500 },
      { prefix: '172.16.5.0/24', via: 'C', metric: 0 },
    ];
    expect(choose(check, '172.16.6.1')!.via).toBe('B');
    expect(choose(check, '172.16.5.9')!.via).toBe('C');
  });

  it('refuses a tie it cannot break', () => {
    const twice = [{ prefix: '10.0.0.0/8' }, { prefix: '10.0.0.0/8' }];
    expect(() => choose(twice, '10.1.1.1')).toThrow(RangeError);
    expect(choose(twice, '11.1.1.1')).toBeNull();
  });
});

describe('the trie and the tree', () => {
  it('agrees with the scan on 1,000 random lookups, within its step limit', () => {
    // Seeded, so a failure repeats. Few distinct octets make prefixes nest.
    let seed = 11;
    const random = (n: number) => {
      seed = (seed * 48271) % 2147483647;
      return seed % n;
    };
    const octet = () => [0, 10, 20, 64, 128, 255][random(6)]!;
    const address = () => Array.from({ length: 4 }, octet).join('.');
    for (let i = 0; i < 100; i++) {
      const list: Route[] = Array.from({ length: 12 }, (_, id) => ({
        prefix: `${address()}/${random(33)}`,
        via: `10.0.0.${id}`,
        metric: id,
      }));
      const trie = new RouteTrie(list);
      for (let j = 0; j < 10; j++) {
        const to = address();
        const found = trie.lookup(to);
        expect(found.route).toEqual(choose(list, to));
        expect(found.steps).toBeLessThanOrEqual(32);
      }
    }
  });

  it('counts one step per bit down to the /32, and stops early elsewhere', () => {
    const trie = new RouteTrie(routes);
    expect(trie.lookup('10.20.64.10')).toEqual({ route: routes[4], steps: 32 });
    expect(trie.lookup(SERVER_ADDRESS)).toEqual({ route: routes[1], steps: 0 });
    expect(trie.lookup('::1')).toEqual({ route: null, steps: 0 });
  });

  it('nests each prefix under the longest one that holds it', () => {
    const show = (nodes: PrefixNode[]): unknown[] =>
      nodes.map((n) => [n.route.prefix, ...show(n.children)]);
    expect(show(prefixTree(routes))).toEqual([
      [
        '0.0.0.0/0',
        ['10.20.0.0/16', ['10.20.64.0/18', ['10.20.64.10/32']]],
        ['10.0.0.1/24'],
      ],
    ]);
    // Going down while a child holds the destination ends at the choice.
    for (const to of DESTINATIONS) {
      let nodes = prefixTree(routes);
      let last: Route | null = null;
      for (;;) {
        const next = nodes.find((n) =>
          contains(parseCidr(n.route.prefix), parseAddress(to)),
        );
        if (!next) break;
        last = next.route;
        nodes = next.children;
      }
      expect(last).toEqual(choose(routes, to));
    }
  });
});

describe('following a packet', () => {
  it('uses each machine’s own table, and takes one from the TTL at routers', () => {
    const { hops, outcome } = follow(MACHINES, 'client', SERVER_ADDRESS, 64);
    expect(outcome).toBe('delivered');
    expect(hops).toEqual([
      { machine: 'client', ttl: 64, route: '0.0.0.0/0', next: '10.0.0.254' },
      { machine: 'router 1', ttl: 64, route: '0.0.0.0/0', next: '192.0.2.2' },
      {
        machine: 'router 2',
        ttl: 63,
        route: '203.0.113.1/24',
        next: SERVER_ADDRESS,
      },
      { machine: 'server', ttl: 62, route: null, next: null },
    ]);
  });

  it('loops between two defaults until the TTL runs out', () => {
    const { hops } = follow(MACHINES, 'client', LOST_ADDRESS, 64);
    expect(hops).toHaveLength(65);
    expect(hops.slice(1, 5).map((h) => h.machine)).toEqual([
      'router 1',
      'router 2',
      'router 1',
      'router 2',
    ]);
  });

  it('reports a missing route and an address nobody has', () => {
    const cut = MACHINES.map((m) =>
      m.name === 'router 2' ? { ...m, routes: [] } : m,
    );
    expect(follow(cut, 'client', LOST_ADDRESS, 64)).toMatchObject({
      outcome: 'no route',
      from: '192.0.2.2',
    });
    expect(follow(MACHINES, 'client', '10.0.0.77', 64).outcome).toBe(
      'nobody has the address',
    );
    expect(() => follow(MACHINES, 'client', LOST_ADDRESS, 0)).toThrow(
      RangeError,
    );
    expect(() => follow(MACHINES, 'nobody', LOST_ADDRESS, 1)).toThrow(
      RangeError,
    );
  });

  it('prints the lesson’s output', () => {
    expect(routingExample()).toBe(
      [
        '10.0.0.2: 2 match, longest 10.0.0.1/24 on the link',
        '10.20.5.9: 2 match, longest 10.20.0.0/16 via 10.0.0.253',
        '10.20.70.1: 3 match, longest 10.20.64.0/18 via 10.0.0.252',
        '10.20.64.10: 4 match, longest 10.20.64.10/32 via 10.0.0.254',
        '203.0.113.80: 1 match, longest 0.0.0.0/0 via 10.0.0.254',
        'TTL 1 to 203.0.113.80: TTL expired after 2 machines, report from 10.0.0.254',
        'TTL 2 to 203.0.113.80: TTL expired after 3 machines, report from 192.0.2.2',
        'TTL 3 to 203.0.113.80: delivered after 4 machines, report from 203.0.113.80',
        'TTL 64 to 198.51.100.9: TTL expired after 65 machines, report from 192.0.2.2',
      ].join('\n'),
    );
  });
});
