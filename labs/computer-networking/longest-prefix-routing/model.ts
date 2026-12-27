/**
 * Choosing a route and following a packet (TypeScript 6 / Node 24).
 *
 * A routing table is a set of routes: a prefix, the next hop's address (none
 * for a network the machine is attached to) and a metric. The choice is RFC
 * 1812's: keep the routes whose prefix holds the destination, then the
 * longest of those prefixes; a tie goes to the lowest metric, as Linux does.
 * The order of the table does not matter.
 *
 * Assumptions: one table, no type of service, no policy rules and no load
 * splitting: two routes with the same prefix and metric are refused. A
 * router that receives a packet with a TTL of 1 for another machine drops it
 * and reports that to the sender from the address of the interface that
 * faces it. Links and address resolution always work.
 */
import {
  bitsIn,
  contains,
  networkOf,
  parseAddress,
  parseCidr,
  type Address,
  type Cidr,
} from '../ip-addressing/model';

export interface Route {
  /** The destination block; 0.0.0.0/0 or ::/0 is the default route. */
  prefix: string;
  /** The next router's address; absent on an attached network. */
  via?: string;
  metric?: number;
}

const metricOf = (route: Route) => route.metric ?? 0;

/** The routes whose prefix holds the address, longest prefix first. */
export function matches(routes: readonly Route[], to: string): Route[] {
  const address = parseAddress(to);
  return routes
    .map((route) => ({ route, block: parseCidr(route.prefix) }))
    .filter(
      ({ block }) =>
        block.version === address.version && contains(block, address),
    )
    .sort(
      (a, b) =>
        b.block.prefix - a.block.prefix ||
        metricOf(a.route) - metricOf(b.route),
    )
    .map(({ route }) => route);
}

/** The route a packet to this address takes, or null if there is none. */
export function choose(routes: readonly Route[], to: string): Route | null {
  const [best, next] = matches(routes, to);
  if (
    best &&
    next &&
    parseCidr(best.prefix).prefix === parseCidr(next.prefix).prefix &&
    metricOf(best) === metricOf(next)
  )
    throw new RangeError(
      `Two routes with the same prefix and metric: ${best.prefix}`,
    );
  return best ?? null;
}

/** The contract's form: no route is an error, as it is for a sender. */
export function solve(routes: readonly Route[], to: string): Route {
  const route = choose(routes, to);
  if (!route) throw new Error(`No route to ${to}`);
  return route;
}

interface TrieNode {
  route?: Route;
  children: [TrieNode?, TrieNode?];
}

/**
 * The same choice from a binary trie: one level per prefix bit, so a lookup
 * walks at most 32 nodes in IPv4 and 128 in IPv6 however many routes there
 * are, and remembers the last route it passed.
 */
export class RouteTrie {
  private readonly roots = new Map<number, TrieNode>();

  constructor(routes: readonly Route[]) {
    for (const route of routes) {
      const block = networkOf(parseCidr(route.prefix));
      let node = this.roots.get(block.version);
      if (!node) this.roots.set(block.version, (node = { children: [] }));
      for (let i = 0; i < block.prefix; i++)
        node = node.children[bit(block, i)] ??= { children: [] };
      if (!node.route || metricOf(route) < metricOf(node.route))
        node.route = route;
    }
  }

  lookup(to: string): { route: Route | null; steps: number } {
    const address = parseAddress(to);
    let node = this.roots.get(address.version);
    let route: Route | null = null;
    let steps = 0;
    while (node) {
      route = node.route ?? route;
      if (steps === bitsIn(address.version)) break;
      const next: TrieNode | undefined = node.children[bit(address, steps)];
      if (!next) break;
      node = next;
      steps++;
    }
    return { route, steps };
  }
}

const bit = ({ version, value }: Address, i: number) =>
  Number((value >> BigInt(bitsIn(version) - 1 - i)) & 1n) as 0 | 1;

/** Each route's prefix under the longest other prefix that holds it. */
export interface PrefixNode {
  route: Route;
  children: PrefixNode[];
}

export function prefixTree(routes: readonly Route[]): PrefixNode[] {
  const inside = (outer: Cidr, inner: Cidr) =>
    outer.version === inner.version &&
    outer.prefix < inner.prefix &&
    contains(outer, inner);
  const nodes = routes
    .map((route) => ({
      block: parseCidr(route.prefix),
      node: { route, children: [] } as PrefixNode,
    }))
    .sort((a, b) => a.block.prefix - b.block.prefix);
  const roots: PrefixNode[] = [];
  nodes.forEach(({ block, node }, i) => {
    const parent = nodes
      .slice(0, i)
      .reverse()
      .find((other) => inside(other.block, block));
    (parent ? parent.node.children : roots).push(node);
  });
  return roots;
}

/** A host or router: its interfaces' addresses and its other routes. */
export interface Machine {
  name: string;
  interfaces: string[];
  routes: Route[];
}

/** A machine's whole table: its attached networks, then its routes. */
export const table = (machine: Machine): Route[] => [
  ...machine.interfaces.map((text) => ({ prefix: text })),
  ...machine.routes,
];

export interface Hop {
  machine: string;
  /** The packet's TTL when it arrives; the sender's own value at first. */
  ttl: number;
  route: string | null;
  next: string | null;
}
export interface Journey {
  hops: Hop[];
  outcome: 'delivered' | 'no route' | 'TTL expired' | 'nobody has the address';
  /** The address that reports the outcome to the sender, if any does. */
  from: string | null;
}

const addressOf = (cidr: string) => cidr.split('/')[0]!;

/** Follows one packet from machine to machine, each using its own table. */
export function follow(
  machines: readonly Machine[],
  start: string,
  to: string,
  ttl: number,
): Journey {
  if (!Number.isInteger(ttl) || ttl < 1 || ttl > 255)
    throw new RangeError('The TTL must be 1 to 255');
  const owner = (address: string) =>
    machines.find((m) => m.interfaces.some((i) => addressOf(i) === address));
  const hops: Hop[] = [];
  let machine = machines.find((m) => m.name === start);
  if (!machine) throw new RangeError(`No machine called ${start}`);
  // The address of the interface the packet arrived on; null at the sender.
  let arrived: string | null = null;
  let left = ttl;
  for (;;) {
    const here = { machine: machine.name, ttl: left };
    if (machine === owner(to)) {
      hops.push({ ...here, route: null, next: null });
      return { hops, outcome: 'delivered', from: to };
    }
    if (arrived !== null) {
      // A router takes one from the TTL before it sends the packet on.
      if (left === 1) {
        hops.push({ ...here, route: null, next: null });
        return { hops, outcome: 'TTL expired', from: arrived };
      }
      left--;
    }
    const route = choose(table(machine), to);
    const next = route ? (route.via ?? to) : null;
    hops.push({ ...here, route: route && route.prefix, next });
    if (next === null) return { hops, outcome: 'no route', from: arrived };
    const neighbour = owner(next);
    if (!neighbour)
      return { hops, outcome: 'nobody has the address', from: arrived };
    arrived = next;
    machine = neighbour;
  }
}

/** The lesson's machines: routes.sh builds the same ones in namespaces. */
export const CLIENT: Machine = {
  name: 'client',
  interfaces: ['10.0.0.1/24'],
  routes: [
    { prefix: '0.0.0.0/0', via: '10.0.0.254' },
    { prefix: '10.20.0.0/16', via: '10.0.0.253' },
    { prefix: '10.20.64.0/18', via: '10.0.0.252' },
    { prefix: '10.20.64.10/32', via: '10.0.0.254' },
  ],
};
export const MACHINES: Machine[] = [
  CLIENT,
  {
    name: 'router 1',
    interfaces: ['10.0.0.254/24', '192.0.2.1/30'],
    routes: [{ prefix: '0.0.0.0/0', via: '192.0.2.2' }],
  },
  {
    name: 'router 2',
    interfaces: ['192.0.2.2/30', '203.0.113.1/24'],
    routes: [{ prefix: '0.0.0.0/0', via: '192.0.2.1' }],
  },
  {
    name: 'server',
    interfaces: ['203.0.113.80/24'],
    routes: [{ prefix: '0.0.0.0/0', via: '203.0.113.1' }],
  },
];
export const SERVER_ADDRESS = '203.0.113.80';
/** An address no machine has: the routers' defaults point at each other. */
export const LOST_ADDRESS = '198.51.100.9';
export const DESTINATIONS = [
  '10.0.0.2',
  '10.20.5.9',
  '10.20.70.1',
  '10.20.64.10',
  SERVER_ADDRESS,
];
