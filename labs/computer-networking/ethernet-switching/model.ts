// A learning switch (A Systems Approach 3.2): learn each frame's source
// port, forward a frame to its destination's port when known, flood it to
// every other port when not, and forget entries not refreshed within the
// ageing time.

export const BROADCAST = 'ff:ff:ff:ff:ff:ff';

/** The hosts of the lesson and of the recorded bridge. */
export const HOSTS = {
  A: '02:00:00:00:00:01',
  B: '02:00:00:00:00:02',
  C: '02:00:00:00:00:03',
  D: '02:00:00:00:00:04',
  E: '02:00:00:00:00:05',
} as const;

/** A name for an address in the lesson: A, B, C or "everyone". */
export function nameOf(address: string): string {
  if (address === BROADCAST) return 'everyone';
  const hit = Object.entries(HOSTS).find(([, a]) => a === address);
  return hit ? hit[0] : address;
}

const { A, B, C, D, E } = HOSTS;
const frame = (at: number, port: number, source: string, destination: string) =>
  ({ at, port, source, destination }) as Frame;

/**
 * The worked example: a 4-port switch with A, B and C on ports 1 to 3, and
 * a second switch with D and E behind port 4.
 */
export const LESSON_PORTS = 4;
export const LESSON_AGEING = 300;
export const LESSON_FRAMES: readonly Frame[] = [
  frame(0, 1, A, B),
  frame(1, 2, B, A),
  frame(2, 3, C, BROADCAST),
  frame(3, 1, A, C),
  frame(4, 4, D, E),
  frame(5, 4, E, D),
];

/** A moves behind port 4 and is sent to before it sends anything. */
export const MOVED_FRAMES: readonly Frame[] = [
  ...LESSON_FRAMES,
  frame(10, 2, B, A),
  frame(11, 4, A, B),
  frame(12, 2, B, A),
];

export interface Frame {
  /** Seconds since the switch started; never decreases. */
  readonly at: number;
  /** The port the frame arrived on, from 1. */
  readonly port: number;
  readonly source: string;
  readonly destination: string;
}

export interface Entry {
  readonly address: string;
  readonly port: number;
  /** When a frame from this address last arrived. */
  readonly seen: number;
}

export type Decision = 'forward' | 'filter' | 'flood' | 'broadcast';

export interface Step {
  readonly frame: Frame;
  /** What arriving did to the source's entry. */
  readonly learned: 'new' | 'refreshed' | 'moved';
  /** Entries dropped because they aged out before this frame. */
  readonly expired: readonly string[];
  readonly decision: Decision;
  /** Ports the frame leaves by, ascending. */
  readonly out: readonly number[];
  /** The table after this frame, by address. */
  readonly table: readonly Entry[];
}

const MAC = /^[0-9a-f]{2}(:[0-9a-f]{2}){5}$/;

/** True for broadcast and multicast: the first octet's lowest bit is 1. */
export function isGroup(address: string): boolean {
  return (parseInt(address.slice(0, 2), 16) & 1) === 1;
}

function check(ports: number, frames: readonly Frame[], ageing: number) {
  if (!Number.isInteger(ports) || ports < 2)
    throw new RangeError('a switch needs at least 2 ports');
  if (!(ageing > 0) || !Number.isFinite(ageing))
    throw new RangeError('the ageing time must be a positive number');
  let last = 0;
  for (const f of frames) {
    if (!Number.isInteger(f.port) || f.port < 1 || f.port > ports)
      throw new RangeError(`no port ${f.port}`);
    if (!(f.at >= last) || !Number.isFinite(f.at))
      throw new RangeError('frame times must not decrease');
    last = f.at;
    for (const a of [f.source, f.destination])
      if (!MAC.test(a)) throw new RangeError(`not a MAC address: ${a}`);
    if (isGroup(f.source))
      throw new RangeError(`a source cannot be a group address: ${f.source}`);
  }
}

/** Every frame's decision and the table after it. */
export function trace(
  ports: number,
  frames: readonly Frame[],
  ageing: number,
): Step[] {
  check(ports, frames, ageing);
  const table = new Map<string, Entry>();
  const all = Array.from({ length: ports }, (_, i) => i + 1);
  return frames.map((frame) => {
    const expired: string[] = [];
    for (const [address, e] of table)
      if (frame.at - e.seen >= ageing) {
        table.delete(address);
        expired.push(address);
      }
    const before = table.get(frame.source);
    const learned = !before
      ? 'new'
      : before.port === frame.port
        ? 'refreshed'
        : 'moved';
    table.set(frame.source, {
      address: frame.source,
      port: frame.port,
      seen: frame.at,
    });
    const others = all.filter((p) => p !== frame.port);
    const known = table.get(frame.destination);
    let decision: Decision;
    let out: number[];
    if (isGroup(frame.destination)) [decision, out] = ['broadcast', others];
    else if (!known) [decision, out] = ['flood', others];
    else if (known.port === frame.port) [decision, out] = ['filter', []];
    else [decision, out] = ['forward', [known.port]];
    const snapshot = [...table.values()].sort((a, b) =>
      a.address < b.address ? -1 : 1,
    );
    return {
      frame,
      learned,
      expired: expired.sort(),
      decision,
      out,
      table: snapshot,
    };
  });
}

/** The lab contract: each frame's output ports and the final table. */
export function solve(
  ports: number,
  frames: readonly Frame[],
  ageing: number,
): { out: number[][]; table: Entry[] } {
  const steps = trace(ports, frames, ageing);
  return {
    out: steps.map((s) => [...s.out]),
    table: steps.length ? steps.at(-1)!.table.map((e) => ({ ...e })) : [],
  };
}

/**
 * Copies of one broadcast in flight after each hop, when switches with no
 * spanning tree flood it out every link but the one it arrived on. Switches
 * are numbered from 0; the frame enters at switch `start` from a host, and
 * each count is the copies crossing links during that hop.
 */
export function stormCopies(
  switches: number,
  links: readonly (readonly [number, number])[],
  start: number,
  hops: number,
): number[] {
  if (!Number.isInteger(switches) || switches < 1)
    throw new RangeError('at least one switch');
  if (!Number.isInteger(start) || start < 0 || start >= switches)
    throw new RangeError(`no switch ${start}`);
  if (!Number.isInteger(hops) || hops < 1)
    throw new RangeError('at least one hop');
  for (const [a, b] of links)
    if (
      a === b ||
      !Number.isInteger(a) ||
      !Number.isInteger(b) ||
      a < 0 ||
      b < 0 ||
      a >= switches ||
      b >= switches
    )
      throw new RangeError(`bad link ${a}-${b}`);
  // A copy is on link i heading to switch `to`.
  let inFlight = new Map<string, number>();
  const add = (m: Map<string, number>, i: number, to: number, n: number) =>
    m.set(`${i}>${to}`, (m.get(`${i}>${to}`) ?? 0) + n);
  links.forEach(([a, b], i) => {
    if (a === start) add(inFlight, i, b, 1);
    if (b === start) add(inFlight, i, a, 1);
  });
  const counts: number[] = [];
  for (let h = 0; h < hops; h++) {
    counts.push([...inFlight.values()].reduce((s, c) => s + c, 0));
    const next = new Map<string, number>();
    for (const [key, n] of inFlight) {
      const [from, to] = key.split('>').map(Number) as [number, number];
      links.forEach(([a, b], i) => {
        if (i === from) return;
        if (a === to) add(next, i, b, n);
        if (b === to) add(next, i, a, n);
      });
    }
    inFlight = next;
  }
  return counts;
}

/** A copy of a broadcast crossing one link during a hop. */
export interface Copy {
  readonly from: number;
  readonly to: number;
}

/**
 * The same flood as stormCopies, naming each copy's two switches. A copy that
 * is flooded on by one link keeps its place in the list; extra copies follow
 * it. Meant for a few hops: the list can double at every one.
 */
export function stormHops(
  links: readonly (readonly [number, number])[],
  start: number,
  hops: number,
): Copy[][] {
  const leaving = (at: number, arrivedBy: number) =>
    links.flatMap(([a, b], link) =>
      link === arrivedBy || (a !== at && b !== at)
        ? []
        : [{ link, from: at, to: a === at ? b : a }],
    );
  const result: Copy[][] = [];
  let flight = leaving(start, -1);
  for (let hop = 0; hop < hops; hop++) {
    result.push(flight.map(({ from, to }) => ({ from, to })));
    flight = flight.flatMap((copy) => leaving(copy.to, copy.link));
  }
  return result;
}
