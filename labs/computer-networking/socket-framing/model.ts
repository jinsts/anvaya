// Messages in a stream of bytes. Each is sent as a frame: its length in 4 bytes,
// the most significant first, and then that many bytes. The reader gets the
// stream in chunks that say nothing about where a message starts or ends.
export const HEADER = 4;

export function frame(message: Uint8Array): Uint8Array {
  const bytes = new Uint8Array(HEADER + message.length);
  new DataView(bytes.buffer).setUint32(0, message.length);
  bytes.set(message, HEADER);
  return bytes;
}

export class FrameReader {
  /** The longest message it accepts, so that a length cannot demand memory. */
  readonly limit: number;
  #held = new Uint8Array(0);

  constructor(limit: number) {
    this.limit = limit;
  }

  /** The bytes of a message that is not complete yet. */
  get held(): Uint8Array {
    return this.#held;
  }

  /** Takes the bytes of one read, and returns the messages they complete. */
  push(chunk: Uint8Array): Uint8Array[] {
    let bytes = new Uint8Array(this.#held.length + chunk.length);
    bytes.set(this.#held);
    bytes.set(chunk, this.#held.length);
    const messages: Uint8Array[] = [];
    while (bytes.length >= HEADER) {
      const length = new DataView(bytes.buffer, bytes.byteOffset).getUint32(0);
      if (length > this.limit)
        throw new RangeError(`A message of ${length} bytes is over the limit`);
      if (bytes.length < HEADER + length) break;
      messages.push(bytes.slice(HEADER, HEADER + length));
      bytes = bytes.subarray(HEADER + length);
    }
    this.#held = bytes.slice();
    return messages;
  }

  /** The stream has ended. Bytes that are left over are a message cut short. */
  end(): void {
    if (this.#held.length > 0)
      throw new RangeError(`The stream ended inside a message`);
  }
}

/**
 * Offers the bytes that are left until a socket has taken them all. `write`
 * returns how many it took, and waits while it can take none.
 */
export function writeAll(
  write: (bytes: Uint8Array) => number,
  bytes: Uint8Array,
): void {
  for (let sent = 0; sent < bytes.length;) sent += write(bytes.subarray(sent));
}

/** The complete messages in `chunks`, and the bytes left over. */
export function solve(
  chunks: number[][],
  limit: number,
): { messages: number[][]; rest: number[] } {
  const reader = new FrameReader(limit);
  const messages = chunks.flatMap((c) => reader.push(Uint8Array.from(c)));
  return { messages: messages.map((m) => [...m]), rest: [...reader.held] };
}

/** The same bytes in pieces of the given sizes, and one of whatever is left. */
export function cut(bytes: Uint8Array, sizes: number[]): Uint8Array[] {
  const pieces: Uint8Array[] = [];
  let from = 0;
  for (const size of [...sizes, bytes.length]) {
    if (from < bytes.length) pieces.push(bytes.slice(from, from + size));
    from += size;
  }
  return pieces;
}
