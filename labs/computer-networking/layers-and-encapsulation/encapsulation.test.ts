import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  ETHERNET,
  HEADERS,
  IPV4,
  MTU,
  TCP,
  room,
  split,
  splitExample,
} from './encapsulation';
import { checksum, dissect, forward, fromHex, toHex } from './frame';
import hops from './hops.json';

const near = fromHex(hops.frames.client0);
const far = fromHex(hops.frames.server0);
const lines = readFileSync(
  'labs/computer-networking/layers-and-encapsulation/split.txt',
  'utf8',
)
  .trim()
  .split('\n');
const sizes = (from: number) =>
  lines
    .slice(from)
    .filter((line) => line.includes('ethertype'))
    .map((line) => ({
      frame: Number(line.match(/length (\d+): /)![1]),
      data: Number(line.match(/length (\d+)$/)![1]),
    }));

describe('split', () => {
  it('matches the packets Linux made of the same reply', () => {
    const recorded = sizes(lines.indexOf('kernel cuts the segments:'));
    const model = split(4300, MTU, HEADERS);
    expect(recorded.map((r) => r.data)).toEqual(model.segments);
    const headers = HEADERS.reduce((sum, h) => sum + h.bytes, 0);
    for (const r of recorded) expect(r.frame - r.data).toBe(headers);
    expect(recorded.reduce((sum, r) => sum + r.frame, 0)).toBe(model.linkBytes);
  });
  it('was captured whole when the device was to cut it', () => {
    expect(sizes(0)[0]).toEqual({ frame: 4366, data: 4300 });
  });
  it('fits less inside a tunnel', () => {
    const tunnel = [ETHERNET, IPV4, IPV4, TCP];
    expect(room(MTU, HEADERS) - room(MTU, tunnel)).toBe(IPV4.bytes);
    expect(split(4300, MTU, tunnel).segments).toEqual([1428, 1428, 1428, 16]);
  });
  it('prints the lesson output', () =>
    expect(splitExample()).toBe(
      'room in each packet: 1448\nsegments: 1448, 1448, 1404\nEthernet: 42 bytes\nIPv4: 60 bytes\nTCP: 96 bytes\non the link: 4498 bytes, 95.6% message',
    ));
});

describe('the recorded SYN', () => {
  const fields = dissect(near);
  const value = (layer: string, name: string) =>
    fields.find((f) => f.layer === layer && f.name === name)!.value;
  it('is covered by its headers, byte for byte', () => {
    expect(near.length).toBe(74);
    expect(fields.map((f) => f.hex).join('')).toBe(toHex(near));
    let at = 0;
    for (const f of fields) {
      expect(f.from).toBe(at);
      at = f.to;
    }
    expect(at).toBe(near.length);
  });
  it('names the client, the router and shop.test', () => {
    expect(value('Ethernet', 'Destination')).toBe('02:00:00:00:01:01');
    expect(value('IPv4', 'Source')).toBe('10.0.1.2');
    expect(value('IPv4', 'Destination')).toBe('10.0.2.2');
    expect(value('IPv4', 'Total length')).toBe(String(near.length - 14));
    expect(value('IPv4', 'Time to live')).toBe('64');
    expect(value('TCP', 'Destination port')).toBe('443');
    expect(value('TCP', 'Header length, flags')).toBe('40 bytes, SYN');
  });
  it('leaves the router exactly as the model forwards it', () => {
    expect(toHex(forward(near, '02:00:00:00:02:01', '02:00:00:00:02:02'))).toBe(
      toHex(far),
    );
  });
  it('differs in four fields, none of them TCP’s', () => {
    const after = dissect(far);
    expect(
      fields
        .filter((f, i) => f.hex !== after[i]!.hex)
        .map((f) => `${f.layer} ${f.name}`),
    ).toEqual([
      'Ethernet Destination',
      'Ethernet Source',
      'IPv4 Time to live',
      'IPv4 Header checksum',
    ]);
  });
  it('has a valid IPv4 checksum on both links', () => {
    for (const frame of [near, far])
      expect(checksum(frame.slice(14, 34))).toBe(0);
  });
  it('has a TCP checksum the sender has only started', () => {
    // The sum of the addresses, protocol and length, not yet complemented or
    // extended over the segment: the device was to finish it.
    const pseudo = Uint8Array.from([...near.slice(26, 34), 0, 6, 0, 40]);
    expect(value('TCP', 'Checksum')).toBe(
      `0x${(~checksum(pseudo) & 0xffff).toString(16)}`,
    );
  });
  it('is refused when it cannot be read or forwarded', () => {
    const old = near.slice();
    old[22] = 1;
    expect(() => forward(old, '', '')).toThrow(RangeError);
    const arp = near.slice();
    arp[13] = 6;
    expect(() => dissect(arp)).toThrow('Not IPv4');
    const udp = near.slice();
    udp[23] = 17;
    expect(() => dissect(udp)).toThrow('Not TCP');
  });
});
