// Model of one message sent over TCP, IPv4 and Ethernet. Assumptions: every
// packet carries the same headers; the first header listed belongs to the
// link and is not counted in the MTU; TCP cuts the message itself, so IP
// never fragments. An Ethernet adaptor also adds a preamble and a 4-byte CRC,
// and pads short frames, below the point where a host captures them. Those
// are left out.

export interface Header {
  name: string;
  bytes: number;
}

export const ETHERNET: Header = { name: 'Ethernet', bytes: 14 };
export const IPV4: Header = { name: 'IPv4', bytes: 20 };
/** 20 fixed bytes and 12 of options (timestamps), as in the recording. */
export const TCP: Header = { name: 'TCP', bytes: 32 };
/** Outermost first, as the bytes are sent. */
export const HEADERS: readonly Header[] = [ETHERNET, IPV4, TCP];
export const MTU = 1500;

export interface Split {
  /** Message bytes in each packet, in order. */
  segments: number[];
  /** Bytes each header costs over all packets, in the order given. */
  overhead: number[];
  /** Everything the link carries. */
  linkBytes: number;
  /** Message bytes as a share of linkBytes. */
  efficiency: number;
}

/** Message bytes that fit in one packet. */
export function room(mtu: number, headers: readonly Header[]): number {
  if (headers.length === 0) throw new RangeError('No link header');
  const inside = headers.slice(1).reduce((sum, h) => sum + h.bytes, 0);
  if (mtu - inside < 1)
    throw new RangeError(`An MTU of ${mtu} leaves no room after the headers`);
  return mtu - inside;
}

/** Cuts a message into packets that fit the MTU; no message is one packet. */
export function split(
  message: number,
  mtu: number,
  headers: readonly Header[],
): Split {
  if (!Number.isInteger(message) || message < 0)
    throw new RangeError('A message is a whole number of bytes');
  const most = room(mtu, headers);
  const segments: number[] = [];
  let left = message;
  do {
    const size = Math.min(left, most);
    segments.push(size);
    left -= size;
  } while (left > 0);
  const overhead = headers.map((h) => h.bytes * segments.length);
  const linkBytes = message + overhead.reduce((sum, b) => sum + b, 0);
  return { segments, overhead, linkBytes, efficiency: message / linkBytes };
}

/** The lesson's worked example, displayed exactly. */
export function splitExample(): string {
  const reply = split(4300, MTU, HEADERS);
  return [
    `room in each packet: ${room(MTU, HEADERS)}`,
    `segments: ${reply.segments.join(', ')}`,
    ...HEADERS.map((h, i) => `${h.name}: ${reply.overhead[i]} bytes`),
    `on the link: ${reply.linkBytes} bytes, ${(100 * reply.efficiency).toFixed(1)}% message`,
  ].join('\n');
}
