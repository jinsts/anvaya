import type { Pool } from './model';

export interface Packet {
  name: string;
  from: 'client' | 'server';
  leaves: number;
  arrives: number;
}
/**
 * The packets around the end of a quiet time. The last answer reached the client
 * at 0, and the next request goes out at `at`.
 */
export function crossing(pool: Pool, at: number): Packet[] {
  const { keep, closesAfter, trip } = pool;
  const packet = (
    name: string,
    from: Packet['from'],
    leaves: number,
  ): Packet => ({ name, from, leaves, arrives: leaves + trip });
  const setup = (from: number) => [
    packet('SYN', 'client', from),
    packet('SYN-ACK', 'server', from + trip),
    packet('request', 'client', from + 2 * trip),
    packet('answer', 'server', from + 3 * trip),
  ];
  const closes = closesAfter - trip;
  if (keep < closesAfter)
    return at < keep
      ? [packet('request', 'client', at), packet('answer', 'server', at + trip)]
      : [packet('FIN', 'client', keep), ...setup(at)];
  if (at + trip < closes)
    return [
      packet('request', 'client', at),
      packet('answer', 'server', at + trip),
    ];
  const fin = packet('FIN', 'server', closes);
  if (at >= fin.arrives) return [fin, ...setup(at)];
  return [
    fin,
    packet('request', 'client', at),
    packet('RST', 'server', at + trip),
  ];
}
