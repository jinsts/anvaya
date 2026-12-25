/** Reads what cuts.sh printed, and what exchange.sh prints. */

/** The sizes in one part of cuts.txt, and what the line says besides. */
export function pieces(
  text: string,
  name: 'writes' | 'segments' | 'reads' | 'datagrams',
): { bytes: number; parses: boolean }[] {
  const lines = section(text, name);
  // The first read is the message that was sent alone.
  return (name === 'reads' ? lines.slice(1) : lines).flatMap((line) => {
    const bytes = line.match(/^(?:write|client sends|read|datagram) (\d+)/);
    return bytes
      ? [{ bytes: Number(bytes[1]), parses: line.endsWith(': parses') }]
      : [];
  });
}

/** The lines of one "# name" section. */
export function section(text: string, name: string): string[] {
  const lines = text.split('\n').map((line) => line.trim());
  const start = lines.indexOf(`# ${name}`);
  if (start < 0) throw new Error(`No section ${name}`);
  const end = lines.findIndex((l, i) => i > start && l.startsWith('# '));
  return lines
    .slice(start + 1, end < 0 ? undefined : end)
    .filter((line) => line !== '');
}

export const MODES = ['two', 'nodelay', 'one'] as const;
export type Mode = (typeof MODES)[number];

export interface Exchange {
  /** For each connection, the time of every answer in ms. */
  runs: { mode: Mode; times: number[] }[];
  /** One request that was written in two parts, from its first packet. */
  packets: { us: number; from: 'client' | 'server'; bytes: number }[];
}

export function parseExchange(stdout: string): Exchange {
  const runs: Exchange['runs'] = [];
  const packets: Exchange['packets'] = [];
  for (const line of stdout.split('\n')) {
    const run = line.match(/^(two|nodelay|one)((?: \d+\.\d+)+)$/);
    const packet = line.match(/^(\d+) (client|server) (\d+)$/);
    if (run)
      runs.push({
        mode: run[1] as Mode,
        times: run[2]!.trim().split(' ').map(Number),
      });
    else if (packet)
      packets.push({
        us: Number(packet[1]),
        from: packet[2] as 'client' | 'server',
        bytes: Number(packet[3]),
      });
    else if (line !== '' && line !== '# packets')
      throw new Error(`Unexpected line: ${line}`);
  }
  for (const mode of MODES)
    if (!runs.some((run) => run.mode === mode))
      throw new Error(`No answers for ${mode}`);
  if (packets.at(-1)?.from !== 'server' || packets.at(-1)!.bytes === 0)
    throw new Error('The packets do not end with the answer');
  return { runs, packets };
}

/** Every answer's time but the first of each connection, sorted. */
export const settled = (exchange: Exchange, mode: Mode): number[] =>
  exchange.runs
    .filter((run) => run.mode === mode)
    .flatMap((run) => run.times.slice(1))
    .sort((a, b) => a - b);

export const median = (sorted: number[]): number =>
  sorted[Math.floor(sorted.length / 2)]!;
