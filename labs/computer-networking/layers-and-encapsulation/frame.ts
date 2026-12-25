// Reads a captured Ethernet frame that holds an IPv4 packet and a TCP segment,
// and forwards it as a router would. Assumptions: no VLAN tag, no fragments;
// the capture is complete.

export type Layer = 'Ethernet' | 'IPv4' | 'TCP';

export interface Field {
  layer: Layer;
  name: string;
  /** Byte offsets in the frame: from, up to but not including to. */
  from: number;
  to: number;
  hex: string;
  value: string;
}

export const fromHex = (hex: string): Uint8Array =>
  Uint8Array.from(hex.match(/../g) ?? [], (pair) => parseInt(pair, 16));
export const toHex = (bytes: Uint8Array): string =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

const number = (bytes: Uint8Array, from: number, to: number): number =>
  bytes.slice(from, to).reduce((sum, b) => sum * 256 + b, 0);
const mac = (b: Uint8Array): string => toHex(b).match(/../g)!.join(':');

/** Every header field with its position, bytes and meaning. */
export function dissect(bytes: Uint8Array): Field[] {
  if (number(bytes, 12, 14) !== 0x0800) throw new TypeError('Not IPv4');
  const ip = 14;
  const tcp = ip + (bytes[ip]! & 15) * 4;
  if (bytes[ip + 9] !== 6) throw new TypeError('Not TCP');
  const end = tcp + (bytes[tcp + 12]! >> 4) * 4;
  const fields: Field[] = [];
  const add = (
    layer: Layer,
    name: string,
    from: number,
    length: number,
    read: (raw: Uint8Array, n: number) => string,
  ) => {
    const raw = bytes.slice(from, from + length);
    fields.push({
      layer,
      name,
      from,
      to: from + length,
      hex: toHex(raw),
      value: read(raw, number(raw, 0, length)),
    });
  };
  const plain = (_: Uint8Array, n: number) => String(n);
  add('Ethernet', 'Destination', 0, 6, mac);
  add('Ethernet', 'Source', 6, 6, mac);
  add('Ethernet', 'Type', 12, 2, () => 'IPv4');
  add('IPv4', 'Version, header length', ip, 1, (raw) => {
    return `${raw[0]! >> 4}, ${(raw[0]! & 15) * 4} bytes`;
  });
  add('IPv4', 'Service', ip + 1, 1, plain);
  add('IPv4', 'Total length', ip + 2, 2, plain);
  add('IPv4', 'Identification', ip + 4, 2, plain);
  add('IPv4', 'Flags, offset', ip + 6, 2, (_, n) =>
    n === 0x4000 ? 'don’t fragment' : String(n),
  );
  add('IPv4', 'Time to live', ip + 8, 1, plain);
  add('IPv4', 'Protocol', ip + 9, 1, () => 'TCP');
  add('IPv4', 'Header checksum', ip + 10, 2, (raw) => `0x${toHex(raw)}`);
  add('IPv4', 'Source', ip + 12, 4, (raw) => raw.join('.'));
  add('IPv4', 'Destination', ip + 16, 4, (raw) => raw.join('.'));
  add('TCP', 'Source port', tcp, 2, plain);
  add('TCP', 'Destination port', tcp + 2, 2, plain);
  add('TCP', 'Sequence number', tcp + 4, 4, plain);
  add('TCP', 'Acknowledgement', tcp + 8, 4, plain);
  add('TCP', 'Header length, flags', tcp + 12, 2, (raw) => {
    const flags = ['FIN', 'SYN', 'RST', 'PSH', 'ACK'].filter(
      (_, bit) => raw[1]! & (1 << bit),
    );
    return `${(raw[0]! >> 4) * 4} bytes, ${flags.join(' ')}`;
  });
  add('TCP', 'Window', tcp + 14, 2, plain);
  add('TCP', 'Checksum', tcp + 16, 2, (raw) => `0x${toHex(raw)}`);
  add('TCP', 'Urgent pointer', tcp + 18, 2, plain);
  if (end > tcp + 20)
    add('TCP', 'Options', tcp + 20, end - tcp - 20, (raw) => {
      return `${raw.length} bytes`;
    });
  return fields;
}

/** The IPv4 header checksum: one's complement of the one's complement sum. */
export function checksum(header: Uint8Array): number {
  let sum = 0;
  for (let i = 0; i < header.length; i += 2) sum += number(header, i, i + 2);
  while (sum > 0xffff) sum = (sum & 0xffff) + (sum >> 16);
  return ~sum & 0xffff;
}

/** The frame a router sends on: a new Ethernet header, one hop less to live. */
export function forward(
  bytes: Uint8Array,
  from: string,
  to: string,
): Uint8Array {
  const out = bytes.slice();
  if (out[22]! <= 1) throw new RangeError('Time to live has run out');
  out.set(fromHex(to.replaceAll(':', '')), 0);
  out.set(fromHex(from.replaceAll(':', '')), 6);
  out[22]!--;
  out.set([0, 0], 24);
  const sum = checksum(out.slice(14, 14 + (out[14]! & 15) * 4));
  out.set([sum >> 8, sum & 255], 24);
  return out;
}
