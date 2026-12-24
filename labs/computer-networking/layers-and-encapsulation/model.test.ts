import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  CRC,
  ETHERNET_HEADER,
  ETHERNET_MTU,
  IPV4_HEADER,
  IPV6_HEADER,
  LESSON_HEADERS,
  MIN_ETHERNET_DATA,
  PREAMBLE,
  TCP_HEADER,
  TCP_WITH_TIMESTAMPS,
  UDP_HEADER,
  encapsulate,
  maxPayload,
  onTheWire,
  solve,
} from './model';
import { layersExample } from './example';
import { parseSegment, type SegmentHeaders } from './syn-bytes';

const here = (name: string) => new URL(name, import.meta.url);
const capture = readFileSync(here('capture.txt'), 'utf8').trim().split('\n');
const syn = JSON.parse(
  readFileSync(here('syn-bytes.json'), 'utf8'),
) as SegmentHeaders;
const segment = JSON.parse(
  readFileSync(here('segment-bytes.json'), 'utf8'),
) as SegmentHeaders;
const offload = JSON.parse(readFileSync(here('offload.json'), 'utf8')) as {
  sender: number[];
  receiver: number[];
};

/** Frame and payload lengths from the recorded capture's packet lines. */
const packets = capture
  .filter((line) => line.includes('ethertype'))
  .map((line) => {
    const m = line.match(/length (\d+): .* length (\d+)$/)!;
    return { line, frame: Number(m[1]), payload: Number(m[2]) };
  });

describe('the recorded capture', () => {
  it('holds the SYN, the SYN-ACK and three data segments on a 1500-byte link', () => {
    expect(packets).toHaveLength(5);
    expect(capture.at(-1)).toBe(`mtu ${ETHERNET_MTU}`);
    expect(packets[0]!.line).toContain('Flags [S], seq 0, options [mss 1460]');
    expect(packets[1]!.line).toContain('Flags [S.]');
  });

  it('matches the model frame for frame', () => {
    const write = encapsulate(3000, ETHERNET_MTU, LESSON_HEADERS);
    const data = packets.slice(2);
    expect(data.map((p) => p.payload)).toEqual([1448, 1448, 104]);
    expect(data.map((p) => p.payload)).toEqual(
      write.segments.map((s) => s.payload),
    );
    expect(data.map((p) => p.frame)).toEqual(
      write.segments.map((s) => s.frame),
    );
    // Every frame stays within the MTU plus the Ethernet header.
    for (const p of packets)
      expect(p.frame).toBeLessThanOrEqual(ETHERNET_MTU + ETHERNET_HEADER);
  });

  it('gives a SYN of 74 bytes: Ethernet, IPv4 and TCP with 20 bytes of options', () => {
    expect(packets[0]!.frame).toBe(74);
    expect(syn.bytes).toHaveLength(74);
    expect(syn.ethernet).toEqual({
      destination: '02:00:00:00:00:02',
      source: '02:00:00:00:00:01',
      type: 0x0800,
    });
    expect(syn.ipv4).toMatchObject({
      version: 4,
      headerBytes: IPV4_HEADER,
      totalLength: 60,
      protocol: 6,
      source: '10.0.0.1',
      destination: '10.0.0.2',
    });
    expect(syn.tcp.destinationPort).toBe(443);
    expect(syn.tcp.flags).toBe(0x02);
    expect(syn.tcp.headerBytes).toBe(40);
    expect(syn.tcp.options.map((o) => [o.name, o.length])).toEqual([
      ['maximum segment size', 4],
      ['selective ACK permitted', 2],
      ['timestamps', 10],
      ['no-operation', 1],
      ['window scale', 3],
    ]);
    const optionBytes = syn.tcp.options.reduce((sum, o) => sum + o.length, 0);
    expect(TCP_HEADER + optionBytes).toBe(syn.tcp.headerBytes);
    expect(ETHERNET_HEADER + syn.ipv4.totalLength).toBe(syn.bytes.length);
    // The IPv4 flags byte has don't-fragment set.
    expect(syn.bytes[ETHERNET_HEADER + 6]! & 0x40).toBe(0x40);
  });

  it('records a data segment whose 12 option bytes are the timestamps', () => {
    expect(segment.bytes).toHaveLength(66);
    expect(segment.ipv4.totalLength).toBe(ETHERNET_MTU);
    expect(segment.ipv4.headerBytes).toBe(IPV4_HEADER);
    expect(segment.tcp.headerBytes).toBe(TCP_WITH_TIMESTAMPS);
    expect(segment.tcp.flags & 0x02).toBe(0);
    expect(segment.tcp.options.map((o) => [o.name, o.length])).toEqual([
      ['no-operation', 1],
      ['no-operation', 1],
      ['timestamps', 10],
    ]);
    expect(
      segment.ipv4.totalLength -
        segment.ipv4.headerBytes -
        segment.tcp.headerBytes,
    ).toBe(maxPayload(ETHERNET_MTU, LESSON_HEADERS));
  });

  it("explains the SYN's MSS as the MTU less the IPv4 and TCP headers", () => {
    const mss = syn.tcp.options.find((o) => o.kind === 2)!.value;
    expect(mss).toBe(1460);
    expect(mss).toBe(ETHERNET_MTU - IPV4_HEADER - TCP_HEADER);
    expect(maxPayload(ETHERNET_MTU, LESSON_HEADERS)).toBe(
      mss! - (TCP_WITH_TIMESTAMPS - TCP_HEADER),
    );
  });

  it('reads the bytes back the same way from a fresh dump', () => {
    const lines: string[] = [];
    for (let at = 0; at < syn.bytes.length; at += 16) {
      const row = syn.bytes.slice(at, at + 16);
      const groups: string[] = [];
      for (let i = 0; i < row.length; i += 2)
        groups.push(
          row
            .slice(i, i + 2)
            .map((b) => b.toString(16).padStart(2, '0'))
            .join(''),
        );
      lines.push(
        `\t0x${at.toString(16).padStart(4, '0')}:  ${groups.join(' ')}`,
      );
    }
    const again = parseSegment(lines.join('\n'));
    expect(again.ipv4).toEqual(syn.ipv4);
    expect(again.tcp).toEqual(syn.tcp);
    expect(() => parseSegment('\t0x0000:  0200')).toThrow(
      "expected the frame's headers",
    );
  });
});

describe('the offload measurement', () => {
  it('saw segments larger than fit the MTU on both sides of the veth', () => {
    const most = maxPayload(ETHERNET_MTU, LESSON_HEADERS);
    for (const side of [offload.sender, offload.receiver]) {
      expect(side.reduce((a, b) => a + b, 0)).toBe(3000);
      expect(Math.max(...side)).toBeGreaterThan(most);
    }
  });
});

describe('encapsulation', () => {
  it('cuts a message into full segments and a remainder', () => {
    const e = encapsulate(3000, ETHERNET_MTU, LESSON_HEADERS);
    expect(e.maxPayload).toBe(1448);
    expect(e.segments).toEqual([
      { payload: 1448, packet: 1500, frame: 1514 },
      { payload: 1448, packet: 1500, frame: 1514 },
      { payload: 104, packet: 156, frame: 170 },
    ]);
    expect(e.overhead).toEqual({ link: 42, network: 60, transport: 96 });
    expect(e.frameBytes).toBe(3198);
    expect(e.efficiency).toBeCloseTo(3000 / 3198, 12);
  });

  it('fits exactly, then needs a second segment for one byte more', () => {
    expect(solve(1448, 1500, LESSON_HEADERS).segments).toEqual([1448]);
    expect(solve(1449, 1500, LESSON_HEADERS).segments).toEqual([1448, 1]);
    expect(solve(2896, 1500, LESSON_HEADERS).segments).toEqual([1448, 1448]);
  });

  it("gives card 01's answer and card 02's two totals", () => {
    const v6 = { link: 14, network: 40, transport: 20 };
    expect(solve(4000, 1500, v6)).toEqual({
      segments: [1440, 1440, 1120],
      overhead: 222,
      efficiency: 4000 / 4222,
    });
    // 100 messages of 10 bytes, each in its own segment, or as one stream.
    const one = encapsulate(10, ETHERNET_MTU, LESSON_HEADERS).frameBytes;
    expect(100 * one).toBe(7600);
    expect(encapsulate(1000, ETHERNET_MTU, LESSON_HEADERS).frameBytes).toBe(
      1066,
    );
  });

  it('sends one empty segment for no payload, with efficiency 0', () => {
    const e = encapsulate(0, ETHERNET_MTU, LESSON_HEADERS);
    expect(e.segments).toEqual([{ payload: 0, packet: 52, frame: 66 }]);
    expect(e.efficiency).toBe(0);
  });

  it('loses payload room to bigger headers: IPv6, options, tunnels', () => {
    const plain = { link: 14, network: IPV4_HEADER, transport: TCP_HEADER };
    expect(maxPayload(1500, plain)).toBe(1460);
    expect(maxPayload(1500, { ...plain, network: IPV6_HEADER })).toBe(1440);
    expect(maxPayload(1500, { ...LESSON_HEADERS, network: IPV6_HEADER })).toBe(
      1428,
    );
    expect(maxPayload(1500, { ...plain, transport: UDP_HEADER })).toBe(1472);
    expect(maxPayload(1420, plain)).toBe(1380);
  });

  it('makes small messages mostly headers', () => {
    const tiny = encapsulate(10, ETHERNET_MTU, LESSON_HEADERS);
    expect(tiny.segments[0]!.frame).toBe(76);
    expect(tiny.efficiency).toBeCloseTo(10 / 76, 12);
    // Efficiency only rises with the payload, up to a full segment.
    let last = 0;
    for (let p = 1; p <= 1448; p++) {
      const e = encapsulate(p, ETHERNET_MTU, LESSON_HEADERS).efficiency;
      expect(e).toBeGreaterThan(last);
      last = e;
    }
    expect(last).toBeCloseTo(1448 / 1514, 12);
  });

  it('gives the efficiency table the lesson shows', () => {
    const rows = [1, 10, 100, 1000, 1448, 1449, 3000, 65536].map((n) => {
      const e = encapsulate(n, ETHERNET_MTU, LESSON_HEADERS);
      return [
        n,
        e.segments.length,
        e.frameBytes,
        (e.efficiency * 100).toFixed(1),
      ];
    });
    expect(rows).toEqual([
      [1, 1, 67, '1.5'],
      [10, 1, 76, '13.2'],
      [100, 1, 166, '60.2'],
      [1000, 1, 1066, '93.8'],
      [1448, 1, 1514, '95.6'],
      [1449, 2, 1581, '91.7'],
      [3000, 3, 3198, '93.8'],
      [65536, 46, 68572, '95.6'],
    ]);
  });

  it('adds the preamble, CRC and padding on the wire', () => {
    const full = encapsulate(1448, ETHERNET_MTU, LESSON_HEADERS).segments[0]!;
    expect(onTheWire(full)).toBe(1514 + PREAMBLE + CRC);
    // A bare IPv4 + TCP packet of 40 bytes is padded to 46.
    const bare = encapsulate(0, 1500, { link: 14, network: 20, transport: 20 });
    expect(bare.segments[0]!.packet).toBe(40);
    expect(onTheWire(bare.segments[0]!)).toBe(
      PREAMBLE + ETHERNET_HEADER + MIN_ETHERNET_DATA + CRC,
    );
  });

  it('keeps payload and segment count consistent on random inputs', () => {
    let seed = 5;
    const next = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
    for (let t = 0; t < 500; t++) {
      const headers = {
        link: Math.floor(next() * 20),
        network: [20, 40][Math.floor(next() * 2)]!,
        transport: [8, 20, 32][Math.floor(next() * 3)]!,
      };
      const mtu =
        headers.network + headers.transport + 1 + Math.floor(next() * 9000);
      const payload = Math.floor(next() * 20000);
      const e = encapsulate(payload, mtu, headers);
      const sum = e.segments.reduce((s, x) => s + x.payload, 0);
      expect(sum).toBe(payload);
      expect(e.segments.length).toBe(
        Math.max(1, Math.ceil(payload / e.maxPayload)),
      );
      for (const s of e.segments.slice(0, -1))
        expect(s.payload).toBe(e.maxPayload);
      for (const s of e.segments) expect(s.packet).toBeLessThanOrEqual(mtu);
    }
  });

  it('prints the example the lesson shows', () => {
    expect(layersExample()).toBe(
      [
        '3,000 bytes, MTU 1500, Ethernet + IPv4 + TCP with timestamps: up to 1448 per segment',
        'segments 1448 + 1448 + 104; frames 1514, 1514, 170',
        'headers 42 link + 60 network + 96 transport = 198 bytes; efficiency 93.8%',
        "without timestamps: up to 1460 (the SYN's MSS); over IPv6, with timestamps: 1428",
        'a 10-byte message: frame 76, efficiency 13.2%',
        'a full frame on the wire, with preamble and CRC: 1526 bytes',
      ].join('\n'),
    );
  });
});

describe('refusals', () => {
  it('refuses an MTU that leaves no room, and bad sizes', () => {
    expect(() =>
      solve(10, 40, { link: 14, network: 20, transport: 20 }),
    ).toThrow('leaves no room');
    expect(() => solve(10, 52, LESSON_HEADERS)).toThrow(RangeError);
    expect(() => solve(-1, 1500, LESSON_HEADERS)).toThrow(RangeError);
    expect(() => solve(1.5, 1500, LESSON_HEADERS)).toThrow(RangeError);
    expect(() => solve(10, 0, LESSON_HEADERS)).toThrow(RangeError);
    expect(() => solve(10, 1500, { ...LESSON_HEADERS, link: -1 })).toThrow(
      RangeError,
    );
  });
});
