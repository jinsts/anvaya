/**
 * A NAT router that tracks flows (TypeScript 6 / Node 24).
 *
 * The router keeps one entry for each flow that a host on its LAN started:
 * the host's address and port, the remote end, and the port that stands for
 * the host on the router's own address. A packet from the LAN creates or
 * refreshes its entry and leaves with the router's address as its source. A
 * packet from outside must match an entry exactly, remote end included;
 * otherwise it is dropped. An entry ends when no packet has used it for its
 * idle time.
 *
 * Assumptions: one protocol, one outside address and exact timers. As in
 * Linux, an entry belongs to one remote end, and the host's own port is kept
 * when it is free towards that end; where Linux picks another port in its
 * own way, the model takes the lowest free one. TCP's states are not
 * followed: `replied` is the idle time once a packet has come back. Traffic
 * to and from the router itself is left out.
 */
export interface Packet {
  /** Seconds since the start; packets are given in time order. */
  at: number;
  /** The side of the router the packet arrives on. */
  on: 'lan' | 'wan';
  /** `address:port`. */
  from: string;
  to: string;
}

export interface RouterConfig {
  /** The router's address on the outside. */
  address: string;
  /** The first and last port it may use there. */
  ports: readonly [number, number];
  /** Idle seconds before an entry ends, before and after a reply. */
  idle: { unreplied: number; replied: number };
}

export interface Entry {
  host: string;
  remote: string;
  /** The port that stands for the host on the router's address. */
  port: number;
  replied: boolean;
  lastSeen: number;
}

export type Verdict =
  | { forwarded: true; from: string; to: string; entry: 'new' | 'known' }
  | { forwarded: false; reason: 'no entry' | 'no free port' };

export function parseEndpoint(text: string): { address: string; port: number } {
  const [, address, digits] = /^(\d+(?:\.\d+){3}):(\d{1,5})$/.exec(text) ?? [];
  const port = Number(digits);
  if (
    !address ||
    address.split('.').some((part) => Number(part) > 255) ||
    port < 1 ||
    port > 65535
  )
    throw new RangeError(`Not an address:port: ${text}`);
  return { address, port };
}

export class NatRouter {
  private entries: Entry[] = [];
  private now = -Infinity;

  constructor(private readonly config: RouterConfig) {
    const [first, last] = config.ports;
    if (
      ![first, last].every(Number.isInteger) ||
      first < 1 ||
      last > 65535 ||
      first > last
    )
      throw new RangeError('The ports must be a range within 1 to 65535');
    if (!(config.idle.unreplied > 0 && config.idle.replied > 0))
      throw new RangeError('Idle times must be positive');
  }

  /** The entries still alive at this time. */
  table(at = this.now): Entry[] {
    const { unreplied, replied } = this.config.idle;
    return this.entries
      .filter((e) => at - e.lastSeen < (e.replied ? replied : unreplied))
      .map((e) => ({ ...e }));
  }

  handle({ at, on, from, to }: Packet): Verdict {
    if (!(at >= this.now))
      throw new RangeError('Packets must be in time order');
    const source = parseEndpoint(from);
    const target = parseEndpoint(to);
    this.now = at;
    this.entries = this.table(at);
    if (on === 'wan') {
      const entry =
        target.address === this.config.address
          ? this.entries.find(
              (e) => e.port === target.port && e.remote === from,
            )
          : undefined;
      if (!entry) return { forwarded: false, reason: 'no entry' };
      Object.assign(entry, { replied: true, lastSeen: at });
      return { forwarded: true, from, to: entry.host, entry: 'known' };
    }
    const known = this.entries.find((e) => e.host === from && e.remote === to);
    const port = known?.port ?? this.freePort(source.port, to);
    if (port === null) return { forwarded: false, reason: 'no free port' };
    if (known) known.lastSeen = at;
    else
      this.entries.push({
        host: from,
        remote: to,
        port,
        replied: false,
        lastSeen: at,
      });
    return {
      forwarded: true,
      from: `${this.config.address}:${port}`,
      to,
      entry: known ? 'known' : 'new',
    };
  }

  /** The host's own port if it is free towards this end, or the lowest. */
  private freePort(wanted: number, remote: string): number | null {
    const [first, last] = this.config.ports;
    const used = new Set(
      this.entries.filter((e) => e.remote === remote).map((e) => e.port),
    );
    if (wanted >= first && wanted <= last && !used.has(wanted)) return wanted;
    for (let port = first; port <= last; port++)
      if (!used.has(port)) return port;
    return null;
  }
}

/** The contract's form: one idle time, and null for a dropped packet. */
export function solve(
  router: { address: string; ports: readonly [number, number]; idle: number },
  packets: readonly Packet[],
): ({ from: string; to: string } | null)[] {
  const { address, ports, idle } = router;
  const nat = new NatRouter({
    address,
    ports,
    idle: { unreplied: idle, replied: idle },
  });
  return packets.map((packet) => {
    const verdict = nat.handle(packet);
    return verdict.forwarded ? { from: verdict.from, to: verdict.to } : null;
  });
}

/** The lesson's router, with Linux's default times for UDP. */
export const ROUTER: RouterConfig = {
  address: '203.0.113.1',
  ports: [40000, 49999],
  idle: { unreplied: 30, replied: 120 },
};
export const SERVER = '203.0.113.80:80';

/** The lesson's packets, each with the reason it is in the story. */
export const STORY: (Packet & { note: string })[] = [
  {
    at: 0,
    on: 'lan',
    from: '10.0.0.1:40000',
    to: SERVER,
    note: 'Client 1 starts a flow',
  },
  {
    at: 1,
    on: 'wan',
    from: SERVER,
    to: '203.0.113.1:40000',
    note: 'The server replies',
  },
  {
    at: 2,
    on: 'lan',
    from: '10.0.0.2:40000',
    to: SERVER,
    note: 'Client 2 uses the same source port',
  },
  {
    at: 3,
    on: 'wan',
    from: '198.51.100.7:80',
    to: '203.0.113.1:40000',
    note: 'A stranger sends to client 1’s port',
  },
  {
    at: 32,
    on: 'wan',
    from: SERVER,
    to: '203.0.113.1:40001',
    note: 'The server answers client 2 after 30 s',
  },
  {
    at: 100,
    on: 'wan',
    from: SERVER,
    to: '203.0.113.1:40000',
    note: 'The server sends client 1 more',
  },
];

export function tell(packets = STORY, config = ROUTER) {
  const nat = new NatRouter(config);
  return packets.map((packet) => ({
    packet,
    verdict: nat.handle(packet),
    table: nat.table(),
  }));
}
