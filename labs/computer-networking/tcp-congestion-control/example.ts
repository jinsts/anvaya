import { solve } from './model';

// TypeScript 6 / Node 24. A new connection, one round trip per line.
export function renoExample(): string {
  const events = [
    'acked',
    'acked',
    'loss',
    'acked',
    'acked',
    'timeout',
    'acked',
    'acked',
    'acked',
    'acked',
  ] as const;
  return solve([...events])
    .map(
      ({ cwnd, ssthresh }, i) =>
        `${events[i]}: window ${cwnd}, threshold ${ssthresh ?? 'none'}`,
    )
    .join('\n');
}
