/**
 * Reads the bytes of one captured TCP segment in an Ethernet frame (tcpdump
 * -xx output) into its three headers: the whole SYN, or a data segment
 * captured with a snap length that keeps only its headers. Used by the
 * native registry to parse the recorded measurements and by the tests that
 * check them.
 */
export interface SegmentHeaders {
  bytes: number[];
  ethernet: { destination: string; source: string; type: number };
  ipv4: {
    version: number;
    headerBytes: number;
    totalLength: number;
    ttl: number;
    protocol: number;
    source: string;
    destination: string;
  };
  tcp: {
    sourcePort: number;
    destinationPort: number;
    headerBytes: number;
    flags: number;
    options: { kind: number; name: string; length: number; value?: number }[];
  };
}

/** The hex bytes of a tcpdump -x or -xx dump, in order. */
export function dumpBytes(dump: string): number[] {
  const bytes: number[] = [];
  for (const line of dump.split('\n')) {
    const m = line.match(/^\s+0x[0-9a-f]{4}:\s+((?:[0-9a-f]{2,4}\s?)+)/i);
    if (!m) continue;
    for (const group of m[1]!.trim().split(/\s+/))
      for (let i = 0; i < group.length; i += 2)
        bytes.push(parseInt(group.slice(i, i + 2), 16));
  }
  return bytes;
}

const OPTION_NAMES: Record<number, string> = {
  0: 'end of options',
  1: 'no-operation',
  2: 'maximum segment size',
  3: 'window scale',
  4: 'selective ACK permitted',
  8: 'timestamps',
};

const mac = (b: number[], at: number) =>
  b
    .slice(at, at + 6)
    .map((x) => x.toString(16).padStart(2, '0'))
    .join(':');
const ip = (b: number[], at: number) => b.slice(at, at + 4).join('.');
const u16 = (b: number[], at: number) => (b[at]! << 8) | b[at + 1]!;

export function parseSegment(dump: string): SegmentHeaders {
  const b = dumpBytes(dump);
  if (b.length < 54)
    throw new Error(`expected the frame's headers, got ${b.length} bytes`);
  const type = u16(b, 12);
  if (type !== 0x0800)
    throw new Error(`not IPv4: ethertype ${type.toString(16)}`);
  const ipAt = 14;
  const headerBytes = (b[ipAt]! & 0x0f) * 4;
  const tcpAt = ipAt + headerBytes;
  const tcpBytes = (b[tcpAt + 12]! >> 4) * 4;
  const options: SegmentHeaders['tcp']['options'] = [];
  for (let at = tcpAt + 20; at < tcpAt + tcpBytes;) {
    const kind = b[at]!;
    if (kind === 0 || kind === 1) {
      options.push({ kind, name: OPTION_NAMES[kind]!, length: 1 });
      at += 1;
      if (kind === 0) break;
      continue;
    }
    const length = b[at + 1]!;
    const option: SegmentHeaders['tcp']['options'][number] = {
      kind,
      name: OPTION_NAMES[kind] ?? `kind ${kind}`,
      length,
    };
    if (kind === 2) option.value = u16(b, at + 2);
    if (kind === 3) option.value = b[at + 2]!;
    options.push(option);
    at += length;
  }
  return {
    bytes: b,
    ethernet: { destination: mac(b, 0), source: mac(b, 6), type },
    ipv4: {
      version: b[ipAt]! >> 4,
      headerBytes,
      totalLength: u16(b, ipAt + 2),
      ttl: b[ipAt + 8]!,
      protocol: b[ipAt + 9]!,
      source: ip(b, ipAt + 12),
      destination: ip(b, ipAt + 16),
    },
    tcp: {
      sourcePort: u16(b, tcpAt),
      destinationPort: u16(b, tcpAt + 2),
      headerBytes: tcpBytes,
      flags: b[tcpAt + 13]!,
      options,
    },
  };
}

/** Payload lengths of the data segments each side of offload.sh captured. */
export function parseOffload(stdout: string): {
  sender: number[];
  receiver: number[];
} {
  const sides: Record<string, number[]> = { sender: [], receiver: [] };
  let side = '';
  for (const line of stdout.split('\n')) {
    const header = line.match(/^# (sender|receiver)$/);
    if (header) side = header[1]!;
    else if (side && / length (\d+)$/.test(line))
      sides[side]!.push(Number(line.match(/ length (\d+)$/)![1]));
  }
  const total = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
  if (total(sides.sender!) !== 3000 || total(sides.receiver!) !== 3000)
    throw new Error(`expected 3,000 bytes each side: ${JSON.stringify(sides)}`);
  return { sender: sides.sender!, receiver: sides.receiver! };
}

/** The SYN of router.sh, as captured before and after the router. */
export function parseRouter(stdout: string): {
  before: SegmentHeaders;
  after: SegmentHeaders;
} {
  const [before, after] = stdout.split('# after the router\n');
  if (!after) throw new Error('expected a capture on each side of the router');
  return { before: parseSegment(before!), after: parseSegment(after) };
}
