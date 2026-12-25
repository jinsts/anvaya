/** Reads what bottleneck.sh prints, and bottleneck.json, made from it. */

export interface Run {
  algorithm: string;
  /** Size of the router's queue, in bytes. */
  queue: number;
  /** Packets the router dropped because the queue was full. */
  dropped: number;
  /** "ms, window, round trip in ms, segments repeated, bytes acknowledged". */
  samples: string[];
}

export function parseBottleneck(stdout: string): { runs: Run[] } {
  const runs: Run[] = [];
  for (const line of stdout.split('\n')) {
    const head = line.match(/^# (\w+) (\d+)$/);
    const dropped = line.match(/^dropped (\d+)$/);
    if (head)
      runs.push({
        algorithm: head[1]!,
        queue: Number(head[2]),
        dropped: 0,
        samples: [],
      });
    else if (dropped) runs.at(-1)!.dropped += Number(dropped[1]);
    else if (/^\d+( [\d.]+){4}$/.test(line)) runs.at(-1)!.samples.push(line);
    else if (line !== '') throw new Error(`Unexpected line: ${line}`);
  }
  if (runs.length === 0 || runs.some((run) => run.samples.length === 0))
    throw new Error('A transfer without samples');
  for (const run of runs)
    samplesOf(run).reduce((before, sample) => {
      if (sample.acknowledged < before.acknowledged)
        throw new Error('Samples of two connections in one transfer');
      return sample;
    });
  return { runs };
}

export interface Sample {
  at: number;
  window: number;
  rtt: number;
  repeated: number;
  acknowledged: number;
}

export const samplesOf = (run: Run): Sample[] =>
  run.samples.map((line) => {
    const [at, window, rtt, repeated, acknowledged] = line
      .split(' ')
      .map(Number) as [number, number, number, number, number];
    return { at, window, rtt, repeated, acknowledged };
  });

/** The highest and lowest window around each fall of more than a tenth. */
export function reductions(run: Run, from = 1000): [number, number][] {
  const windows = samplesOf(run)
    .filter((sample) => sample.at >= from)
    .map((sample) => sample.window);
  const falls: [number, number][] = [];
  for (let i = 1; i < windows.length; i++) {
    const top = windows[i - 1]!;
    if (windows[i]! >= top) continue;
    while (i + 1 < windows.length && windows[i + 1]! < windows[i]!) i++;
    if (windows[i]! < 0.9 * top) falls.push([top, windows[i]!]);
  }
  return falls;
}

/** When the window fell, in ms, once for each fall. */
export const fallTimes = (run: Run, from = 1000): number[] => {
  const samples = samplesOf(run).filter((sample) => sample.at >= from);
  return samples.flatMap((sample, i) => {
    const [before, last] = [samples[i - 2]?.window, samples[i - 1]?.window];
    const falls = last !== undefined && sample.window < 0.9 * last;
    const already = before !== undefined && last! < 0.9 * before;
    return falls && !already ? [sample.at] : [];
  });
};

export const median = (values: number[]) =>
  [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]!;

/** Bits a second acknowledged after the first second. */
export function rate(run: Run): number {
  const samples = samplesOf(run).filter((sample) => sample.at >= 1000);
  const [first, last] = [samples[0]!, samples.at(-1)!];
  const bytes = last.acknowledged - first.acknowledged;
  return (bytes * 8000) / (last.at - first.at);
}
