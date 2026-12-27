// Reads the recorded connection (rounds.txt): the client is 10.0.0.1, the
// server 10.0.0.2:8080.

export interface Packet {
  readonly from: 'client' | 'server';
  readonly flags: string;
  readonly length: number;
  /** What the packet carries, in words. */
  readonly what: string;
  /** The client flight it belongs to, counted from the last answer. */
  readonly flight: number | null;
}

/** The capture's packets, up to the client's FIN. */
export function packets(capture: string): Packet[] {
  const out: Packet[] = [];
  let flights = 0;
  let sending = false;
  for (const line of capture.split('\n')) {
    const m = line.match(
      /^IP (\S+)\.\w+ > \S+: Flags \[([^\]]+)\].* length (\d+)(?:: HTTP: (.*))?$/,
    );
    if (!m) continue;
    const from = m[1] === '10.0.0.1' ? 'client' : 'server';
    const flags = m[2]!;
    const length = Number(m[3]);
    if (flags.includes('F')) break;
    let flight: number | null = null;
    if (from === 'client') {
      if (!sending) flights++;
      sending = true;
      flight = flights;
    } else if (flags.includes('S') || length > 0) {
      sending = false;
      if (length > 0) flights = 0;
    }
    const what = flags.includes('S')
      ? flags.includes('.')
        ? 'SYN-ACK'
        : 'SYN'
      : length === 0
        ? 'ACK'
        : `${m[4] ?? 'data'}, ${length} bytes`;
    out.push({ from, flags, length, what, flight });
  }
  return out;
}

/** Client flights before each response's first data segment. */
export function flightsBeforeResponses(capture: string): number[] {
  const out: number[] = [];
  let last = 0;
  for (const p of packets(capture)) {
    if (p.from === 'client') last = p.flight!;
    else if (p.length > 0 && last > 0) {
      out.push(last);
      last = 0;
    }
  }
  return out;
}
