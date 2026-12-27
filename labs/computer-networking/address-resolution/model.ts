// Address resolution: a host's ARP module (RFC 826) with a cache that
// forgets entries, and the IPv6 neighbour discovery address mapping
// (RFC 4291 solicited-node addresses, RFC 2464 multicast MAC addresses).

export const BROADCAST = 'ff:ff:ff:ff:ff:ff';

export interface Host {
  readonly ip: string;
  readonly mac: string;
}

export interface Entry {
  readonly ip: string;
  readonly mac: string;
  /** When the entry was added or last updated, in seconds. */
  readonly seen: number;
}

export type Event =
  /** The host has an IP packet for a neighbour on the link. */
  | { readonly at: number; readonly kind: 'send'; readonly to: string }
  /** An ARP packet arrives. */
  | {
      readonly at: number;
      readonly kind: 'arp';
      readonly op: 'request' | 'reply';
      readonly senderIp: string;
      readonly senderMac: string;
      readonly targetIp: string;
    };

/** A frame the host sends. */
export type Frame =
  | {
      readonly kind: 'request';
      readonly to: typeof BROADCAST;
      readonly targetIp: string;
    }
  | { readonly kind: 'reply'; readonly to: string; readonly targetIp: string }
  | { readonly kind: 'data'; readonly to: string; readonly ip: string };

export interface Step {
  readonly event: Event;
  /** Entries forgotten before the event because they were too old. */
  readonly expired: readonly string[];
  /** What the event did to the sender's entry, for ARP packets. */
  readonly learned: 'added' | 'updated' | 'ignored' | null;
  readonly frames: readonly Frame[];
  /** The cache after the event, by IP address. */
  readonly cache: readonly Entry[];
  /** Addresses with packets waiting for a reply. */
  readonly waiting: readonly string[];
}

/** The hosts of the lesson and of the recorded capture. */
export const CLIENT: Host = { ip: '10.0.0.1', mac: '02:00:00:00:00:01' };
export const SERVER: Host = { ip: '10.0.0.2', mac: '02:00:00:00:00:02' };
export const LESSON_TIMEOUT = 60;

/** The worked example, seen by the client. */
export const LESSON_EVENTS: readonly Event[] = [
  { at: 0, kind: 'send', to: SERVER.ip },
  { at: 0, kind: 'send', to: SERVER.ip },
  {
    at: 0,
    kind: 'arp',
    op: 'reply',
    senderIp: SERVER.ip,
    senderMac: SERVER.mac,
    targetIp: CLIENT.ip,
  },
  { at: 1, kind: 'send', to: SERVER.ip },
  {
    at: 2,
    kind: 'arp',
    op: 'request',
    senderIp: '10.0.0.3',
    senderMac: '02:00:00:00:00:03',
    targetIp: '10.0.0.4',
  },
  {
    at: 3,
    kind: 'arp',
    op: 'request',
    senderIp: SERVER.ip,
    senderMac: '02:00:00:00:00:22',
    targetIp: SERVER.ip,
  },
  { at: 70, kind: 'send', to: SERVER.ip },
];

const IPV4 =
  /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;
const MAC = /^[0-9a-f]{2}(:[0-9a-f]{2}){5}$/;

function checkIp(ip: string) {
  if (!IPV4.test(ip)) throw new RangeError(`not an IPv4 address: ${ip}`);
}
function checkMac(mac: string) {
  if (!MAC.test(mac) || mac === BROADCAST)
    throw new RangeError(`not a host's MAC address: ${mac}`);
}

/**
 * Runs a host's address resolution over a sequence of events. Before each
 * event, entries `timeout` seconds or more old are forgotten. A packet for
 * an address in the cache goes straight to its MAC address; otherwise it
 * waits, and the first waiting packet for that address broadcasts a
 * request. An ARP packet is handled as RFC 826 describes: a sender already
 * in the cache is updated; a sender is added only if the packet is for this
 * host; and a request for this host is answered. Learning an address sends
 * the packets waiting for it.
 */
export function trace(
  host: Host,
  timeout: number,
  events: readonly Event[],
  initial: readonly Entry[] = [],
): Step[] {
  checkIp(host.ip);
  checkMac(host.mac);
  if (!(timeout > 0) || !Number.isFinite(timeout))
    throw new RangeError('the timeout must be a positive number');
  const cache = new Map<string, Entry>();
  for (const e of initial) {
    checkIp(e.ip);
    checkMac(e.mac);
    cache.set(e.ip, { ...e });
  }
  const waiting = new Map<string, number>();
  let last = -Infinity;
  return events.map((event) => {
    if (!(event.at >= last) || !Number.isFinite(event.at))
      throw new RangeError('event times must not decrease');
    last = event.at;
    const expired: string[] = [];
    for (const [ip, e] of cache)
      if (event.at - e.seen >= timeout) {
        cache.delete(ip);
        expired.push(ip);
      }
    const frames: Frame[] = [];
    let learned: Step['learned'] = null;
    if (event.kind === 'send') {
      checkIp(event.to);
      if (event.to === host.ip)
        throw new RangeError('a host does not resolve its own address');
      const hit = cache.get(event.to);
      if (hit) frames.push({ kind: 'data', to: hit.mac, ip: event.to });
      else {
        const queued = waiting.get(event.to) ?? 0;
        if (queued === 0)
          frames.push({ kind: 'request', to: BROADCAST, targetIp: event.to });
        waiting.set(event.to, queued + 1);
      }
    } else {
      checkIp(event.senderIp);
      checkIp(event.targetIp);
      checkMac(event.senderMac);
      let merged = false;
      if (cache.has(event.senderIp)) {
        cache.set(event.senderIp, {
          ip: event.senderIp,
          mac: event.senderMac,
          seen: event.at,
        });
        merged = true;
        learned = 'updated';
      }
      if (event.targetIp === host.ip) {
        if (!merged) {
          cache.set(event.senderIp, {
            ip: event.senderIp,
            mac: event.senderMac,
            seen: event.at,
          });
          learned = 'added';
        }
        if (event.op === 'request')
          frames.push({
            kind: 'reply',
            to: event.senderMac,
            targetIp: event.senderIp,
          });
      }
      if (!learned) learned = 'ignored';
      const queued = waiting.get(event.senderIp) ?? 0;
      if (queued && cache.has(event.senderIp)) {
        for (let i = 0; i < queued; i++)
          frames.push({
            kind: 'data',
            to: event.senderMac,
            ip: event.senderIp,
          });
        waiting.delete(event.senderIp);
      }
    }
    const byIp = (a: Entry, b: Entry) => ipNumber(a.ip) - ipNumber(b.ip);
    return {
      event,
      expired: expired.sort((a, b) => ipNumber(a) - ipNumber(b)),
      learned,
      frames,
      cache: [...cache.values()].sort(byIp).map((e) => ({ ...e })),
      waiting: [...waiting.keys()].sort((a, b) => ipNumber(a) - ipNumber(b)),
    };
  });
}

function ipNumber(ip: string): number {
  return ip.split('.').reduce((n, part) => n * 256 + Number(part), 0);
}

/** The lab contract: every event's frames and the final cache. */
export function solve(
  host: Host,
  timeout: number,
  events: readonly Event[],
  initial: readonly Entry[] = [],
): { frames: Frame[][]; cache: Entry[] } {
  const steps = trace(host, timeout, events, initial);
  return {
    frames: steps.map((s) => s.frames.map((f) => ({ ...f }))),
    cache: steps.length
      ? steps.at(-1)!.cache.map((e) => ({ ...e }))
      : [...initial].sort((a, b) => ipNumber(a.ip) - ipNumber(b.ip)),
  };
}

/** The eight 16-bit groups of an IPv6 address, :: expanded. */
export function ipv6Groups(address: string): number[] {
  const text = address.toLowerCase();
  if (!/^[0-9a-f:]+$/.test(text) || (text.match(/::/g) ?? []).length > 1)
    throw new RangeError(`not an IPv6 address: ${address}`);
  const [head, tail] = text.includes('::') ? text.split('::') : [text, null];
  const part = (s: string) => (s === '' ? [] : s.split(':'));
  const left = part(head!);
  const right = tail === null ? [] : part(tail);
  const fill = 8 - left.length - right.length;
  if (tail === null ? left.length !== 8 : fill < 1)
    throw new RangeError(`not an IPv6 address: ${address}`);
  const groups = [
    ...left,
    ...Array<string>(tail === null ? 0 : fill).fill('0'),
    ...right,
  ];
  return groups.map((g) => {
    if (!/^[0-9a-f]{1,4}$/.test(g))
      throw new RangeError(`not an IPv6 address: ${address}`);
    return parseInt(g, 16);
  });
}

const hex4 = (n: number) => n.toString(16);

/** RFC 4291: ff02::1:ff followed by the address's low 24 bits. */
export function solicitedNode(address: string): string {
  const g = ipv6Groups(address);
  const low = ((g[6]! & 0xff) << 16) | g[7]!;
  return `ff02::1:ff${hex4(low >> 16).padStart(2, '0')}:${hex4(low & 0xffff)}`;
}

/** RFC 2464: 33:33 followed by the last four bytes of the multicast address. */
export function multicastMac(address: string): string {
  const g = ipv6Groups(address);
  if (g[0]! >> 8 !== 0xff)
    throw new RangeError(`not a multicast address: ${address}`);
  const bytes = [g[6]! >> 8, g[6]! & 0xff, g[7]! >> 8, g[7]! & 0xff];
  return [
    '33',
    '33',
    ...bytes.map((b) => b.toString(16).padStart(2, '0')),
  ].join(':');
}
