// The parts of one recorded HTTPS request, found by its packets alone.
import { solve, type Packet } from './model';
import type { Timed } from './parse';

export interface Phase {
  name: string;
  from: number;
  to: number;
}
export function phases(packets: Timed[]): Phase[] {
  const dns = packets.filter((p) => p.flags === '');
  const tcp: Packet[] = packets.filter((p) => p.flags !== '');
  const connection = solve(tcp)[0]!;
  const { connect, pause } = connection;
  if (dns.length < 2 || connect === null || pause?.by !== 'server')
    throw new Error('Not a request with a lookup, a connection and a wait');
  const opened = tcp[0]!.at + connect;
  const data = tcp.filter((p) => p.length > 0);
  // The wait is the longest pause: it ends with the first part of the answer.
  const first = data.findIndex(
    (p, i) => i > 0 && p.at - data[i - 1]!.at === pause.ms,
  );
  const asked = data[first - 1]!.at;
  const start = data[first]!.at;
  const fin = tcp.find((p) => p.flags.includes('F'))!.at;
  const end = data.findLast((p) => p.length > 100 && p.at <= fin)!.at;
  return [
    { name: 'name', from: dns[0]!.at, to: dns.at(-1)!.at },
    { name: 'connect', from: tcp[0]!.at, to: opened },
    { name: 'TLS', from: opened, to: asked },
    { name: 'server', from: asked, to: start },
    { name: 'transfer', from: start, to: end },
  ];
}
