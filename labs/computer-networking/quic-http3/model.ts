/**
 * The receiving side of QUIC's streams (RFC 9000, sections 2.2, 4.5 and 12.3).
 * Packets are given decrypted, in the order in which they arrive. Windows,
 * acknowledgements and resets are left out.
 */
export interface StreamFrame {
  stream: number;
  /** Where in the stream the text begins. */
  offset: number;
  text: string;
  /** The stream ends after this text. */
  end?: boolean;
}
export interface Packet {
  /** Never used twice. A repeat of lost data travels under a new number. */
  number: number;
  frames: StreamFrame[];
}
export interface Delivery {
  packet: number;
  stream: number;
  text: string;
  end: boolean;
}

interface Stream {
  /** One entry for each character that has arrived. */
  held: Map<number, string>;
  /** How many characters the program has got. */
  next: number;
  size: number | null;
  ended: boolean;
}

/** What the program gets, and with which packet. `lost` never arrive. */
export function solve(packets: Packet[], lost: number[] = []): Delivery[] {
  const streams = new Map<number, Stream>();
  const seen = new Set<number>(lost);
  const deliveries: Delivery[] = [];

  for (const { number, frames } of packets) {
    if (seen.has(number)) continue;
    seen.add(number);
    for (const { stream, offset, text, end = false } of frames) {
      if (!Number.isInteger(offset) || offset < 0)
        throw new RangeError(`Offset ${offset} on stream ${stream}`);
      if (!streams.has(stream))
        streams.set(stream, {
          held: new Map(),
          next: 0,
          size: null,
          ended: false,
        });
      const s = streams.get(stream)!;

      const last = offset + text.length;
      const known = Math.max(-1, ...s.held.keys()) + 1;
      if (s.size !== null && (last > s.size || (end && last !== s.size)))
        throw new RangeError(`Stream ${stream} ended at ${s.size}`);
      if (end && known > last)
        throw new RangeError(`Stream ${stream} already has more than ${last}`);
      if (end) s.size = last;

      for (let i = 0; i < text.length; i++) {
        const old = s.held.get(offset + i);
        if (old !== undefined && old !== text[i])
          throw new RangeError(`Stream ${stream} changed at ${offset + i}`);
        s.held.set(offset + i, text[i]!);
      }

      let ready = '';
      while (s.held.has(s.next)) ready += s.held.get(s.next++);
      const ends = !s.ended && s.next === s.size;
      if (ends) s.ended = true;
      if (ready || ends)
        deliveries.push({ packet: number, stream, text: ready, end: ends });
    }
  }
  return deliveries;
}
