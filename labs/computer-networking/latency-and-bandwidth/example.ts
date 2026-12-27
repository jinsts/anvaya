import {
  PAGE,
  PAGE_BANDWIDTH,
  PAGE_RTTS,
  bdpBytes,
  fetchTiming,
  windowLimitMbps,
} from './model';

const ms = (x: number) => `${x.toFixed(1)} ms`;

// TypeScript 6 / Node 24. Each line comes from the tested model.
export function latencyExample(): string {
  const lines = PAGE_RTTS.map((rtt) => {
    const t = fetchTiming(rtt, PAGE_BANDWIDTH, PAGE);
    const budget = t.phases
      .map((p) => `${p.name} ${ms(p.end - p.start)}`)
      .join(', ');
    return `RTT ${rtt} ms: first byte ${ms(t.firstByte)}, done ${ms(t.done)}, rounds ${t.rounds.join('+')} (${budget})`;
  });
  const faster = PAGE_RTTS.map(
    (rtt) => `${ms(fetchTiming(rtt, PAGE_BANDWIDTH * 20, PAGE).done)}`,
  );
  return [
    ...lines,
    `at ${PAGE_BANDWIDTH * 20} Mbps instead: done ${faster.join(' and ')}`,
    `BDP of 100 Mbps over 150 ms: ${bdpBytes(100, 150)} bytes`,
    `a 64 KiB window over 150 ms allows ${windowLimitMbps(65536, 150).toFixed(2)} Mbps`,
  ].join('\n');
}
