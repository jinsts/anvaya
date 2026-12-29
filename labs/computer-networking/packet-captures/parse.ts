// Reads the lines that `tcpdump -n` prints for TCP and for a name server.
import type { Packet } from './model.ts';

export interface Timed {
  /** ms after the first packet. */
  at: number;
  from: string;
  to: string;
  /** Empty for UDP. */
  flags: string;
  seq: number;
  length: number;
}

/** Lines of `tcpdump -tt -n`. A pure acknowledgement has no number of its own. */
export function parseTimed(text: string): Timed[] {
  const packets: Timed[] = [];
  let start: number | undefined;
  // tcpdump counts from the SYN, but prints the SYN's own number in full.
  for (const line of text.split('\n')) {
    const head = line.match(
      /^(\d+\.\d+) IP (\S+)\.(\w+) > (\S+)\.(\w+): (.*)$/,
    );
    if (!head) continue;
    const [, time, source, sourcePort, target, targetPort, rest] = head;
    start ??= Number(time);
    const flags = rest!.match(/^Flags \[([^\]]*)\]/)?.[1] ?? '';
    const seq = flags.includes('S')
      ? 0
      : Number(rest!.match(/seq (\d+)/)?.[1] ?? 0);
    packets.push({
      at: Math.round((Number(time) - start) * 1e5) / 100,
      from: `${source}:${sourcePort}`,
      to: `${target}:${targetPort}`,
      flags,
      seq,
      length: Number(
        rest!.match(/length (\d+)/)?.[1] ?? rest!.match(/\((\d+)\)$/)?.[1] ?? 0,
      ),
    });
  }
  return packets;
}
/** Lines without a time count as one after the other. */
export const parseLines = (text: string): Packet[] =>
  parseTimed(
    text
      .split('\n')
      .map(
        (line, i) =>
          `${(i / 1000).toFixed(3)} ${line.startsWith('IP ') ? '' : 'IP '}${line}`,
      )
      .join('\n'),
  );
