/**
 * Layers and encapsulation: how much of each frame is headers, and how a
 * message is cut to fit a link's MTU.
 *
 * Assumptions: the MTU limits the network-layer packet (IP header, transport
 * header and payload), as on Ethernet, whose frames carry up to 1500 bytes of
 * data. Each segment repeats the network and transport headers and travels
 * in its own frame with its own link header. Frame sizes count what a capture
 * shows: the 14-byte Ethernet header and the packet. The adaptor also sends
 * an 8-byte preamble and a 4-byte CRC, and pads a frame's data to 46 bytes;
 * `onTheWire` adds those. IP fragmentation is not modelled: TCP cuts its byte
 * stream into segments that already fit.
 */

export interface Headers {
  /** Link header, such as Ethernet's 14 bytes. */
  readonly link: number;
  /** Network header: 20 for IPv4 without options, 40 for IPv6. */
  readonly network: number;
  /** Transport header: 20 for TCP without options, 8 for UDP. */
  readonly transport: number;
}

export const ETHERNET_HEADER = 14;
export const ETHERNET_MTU = 1500;
export const IPV4_HEADER = 20;
export const IPV6_HEADER = 40;
export const TCP_HEADER = 20;
/** TCP with a 12-byte timestamp option, as on every data segment in the capture. */
export const TCP_WITH_TIMESTAMPS = 32;
export const UDP_HEADER = 8;
export const PREAMBLE = 8;
export const CRC = 4;
export const MIN_ETHERNET_DATA = 46;
/** The lesson's example tunnel: stands for whatever a real one adds. */
export const TUNNEL_HEADERS = 80;

/** The headers on the lesson's data segments: Ethernet, IPv4, TCP with timestamps. */
export const LESSON_HEADERS: Headers = {
  link: ETHERNET_HEADER,
  network: IPV4_HEADER,
  transport: TCP_WITH_TIMESTAMPS,
};

export interface Segment {
  readonly payload: number;
  /** Network header + transport header + payload: what the MTU limits. */
  readonly packet: number;
  /** Link header + packet: the length a capture shows. */
  readonly frame: number;
}

export interface Encapsulation {
  /** The most payload one segment can carry. */
  readonly maxPayload: number;
  readonly segments: Segment[];
  /** Header bytes per layer, summed over all segments. */
  readonly overhead: { link: number; network: number; transport: number };
  readonly frameBytes: number;
  /** Payload as a share of the frame bytes, 0 when there is no payload. */
  readonly efficiency: number;
}

function check(value: unknown, what: string, min: number): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min)
    throw new RangeError(`${what} must be an integer of at least ${min}`);
  return value;
}

/** The largest payload a packet of `mtu` bytes leaves room for. */
export function maxPayload(mtu: number, headers: Headers): number {
  check(mtu, 'The MTU', 1);
  check(headers.network, 'The network header', 0);
  check(headers.transport, 'The transport header', 0);
  const room = mtu - headers.network - headers.transport;
  if (room < 1)
    throw new RangeError(
      `An MTU of ${mtu} leaves no room for payload after ${headers.network + headers.transport} bytes of headers`,
    );
  return room;
}

/**
 * Cut `payload` bytes into segments of at most maxPayload bytes each, in
 * order; no payload still sends one segment, as a SYN or a bare ACK does.
 */
export function encapsulate(
  payload: number,
  mtu: number,
  headers: Headers,
): Encapsulation {
  check(payload, 'The payload', 0);
  check(headers.link, 'The link header', 0);
  const most = maxPayload(mtu, headers);
  const sizes: number[] = [];
  for (let left = payload; left > 0; left -= most)
    sizes.push(Math.min(most, left));
  if (sizes.length === 0) sizes.push(0);
  const segments = sizes.map((p) => {
    const packet = headers.network + headers.transport + p;
    return { payload: p, packet, frame: headers.link + packet };
  });
  const n = segments.length;
  const frameBytes = segments.reduce((sum, s) => sum + s.frame, 0);
  return {
    maxPayload: most,
    segments,
    overhead: {
      link: n * headers.link,
      network: n * headers.network,
      transport: n * headers.transport,
    },
    frameBytes,
    efficiency: payload / frameBytes,
  };
}

/** Bytes an Ethernet adaptor sends for one frame: preamble, padding and CRC. */
export function onTheWire(segment: Segment): number {
  const data = Math.max(segment.packet, MIN_ETHERNET_DATA);
  return PREAMBLE + ETHERNET_HEADER + data + CRC;
}

/** The lab contract. */
export function solve(
  payloadBytes: number,
  mtu: number,
  headers: Headers,
): { segments: number[]; overhead: number; efficiency: number } {
  const e = encapsulate(payloadBytes, mtu, headers);
  return {
    segments: e.segments.map((s) => s.payload),
    overhead: e.overhead.link + e.overhead.network + e.overhead.transport,
    efficiency: e.efficiency,
  };
}
