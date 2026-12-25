// Two ends of an open connection, on Linux. Each step is a call that one end
// makes, such as 'client write 5'. What it sends arrives before the next step.
export type Name = 'client' | 'server';
export interface Outcome {
  /** What each step returns: bytes, 'ok', 'end', 'waits' or an error. */
  results: (number | string)[];
  /** The segments with data, a FIN or a RST, in order. */
  packets: string[];
}

class End {
  unread = 0;
  sentFin = false;
  gotFin = false;
  closed = false;
  /** No connection any more: it was reset, or both ends have finished. */
  over = false;
  error: string | null = null;

  reset(): void {
    // An end that already got a FIN learns of the reset as a broken pipe.
    if (!this.over) this.error = this.gotFin ? 'EPIPE' : 'ECONNRESET';
    this.over = true;
  }

  takeError(): string | null {
    const error = this.error;
    this.error = null;
    return error;
  }
}

const STEP = /^(client|server) (?:(read|shutdown|close)|write ([1-9]\d*))$/;

export function solve(steps: string[]): Outcome {
  const ends = { client: new End(), server: new End() };
  const packets: string[] = [];

  function finish(name: Name, end: End, peer: End): void {
    if (end.sentFin || end.over) return;
    packets.push(`${name} FIN`);
    end.sentFin = peer.gotFin = true;
    if (end.gotFin) end.over = peer.over = true;
  }

  const results = steps.map((step) => {
    const match = STEP.exec(step);
    if (!match) throw new RangeError(`Not a step: ${step}`);
    const name = match[1] as Name;
    const other: Name = name === 'client' ? 'server' : 'client';
    const end = ends[name];
    const peer = ends[other];
    if (end.closed) throw new RangeError(`The ${name} has already closed`);

    if (match[3]) {
      if (end.over || end.sentFin) return end.takeError() ?? 'EPIPE';
      const bytes = Number(match[3]);
      packets.push(`${name} ${bytes} bytes`);
      if (peer.closed) {
        // Nobody can read these bytes any more.
        packets.push(`${other} RST`);
        end.reset();
      } else peer.unread += bytes;
      return bytes;
    }
    if (match[2] === 'read') {
      const bytes = end.unread;
      end.unread = 0;
      if (bytes > 0) return bytes;
      if (end.gotFin) return 'end';
      if (end.over) return end.takeError() ?? 'end';
      return 'waits';
    }
    if (match[2] === 'shutdown') {
      if (end.over) return 'ENOTCONN';
      finish(name, end, peer);
      return 'ok';
    }
    end.closed = true;
    if (end.unread > 0 && !end.over) {
      packets.push(`${name} RST`);
      end.over = true;
      peer.reset();
    } else finish(name, end, peer);
    return 'ok';
  });
  return { results, packets };
}
