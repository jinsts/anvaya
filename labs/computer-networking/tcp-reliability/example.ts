import { MIN_RTO, solve } from './model';

// TypeScript 6 / Node 24. Each line comes from the tested model.
export function timerExample(): string {
  const events = [80, 80, 160, 'timeout', { repeated: 5 }, 80] as const;
  const names = events.map((e) =>
    e === 'timeout'
      ? 'timer runs out'
      : typeof e === 'number'
        ? `round trip ${e} ms`
        : 'ACK of a repeat',
  );
  return solve([...events], MIN_RTO.linux)
    .map(
      ({ srtt, rttvar, rto }, i) =>
        `${names[i]}: average ${srtt}, variation ${rttvar}, timeout ${rto}`,
    )
    .join('\n');
}
