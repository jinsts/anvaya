import { solve, type Evidence } from './model';

const connected = { answer: 'SYN-ACK', ms: 0.1 } as const;

/** What we saw of the five recorded failures. */
export const FAILURES: { says: string; evidence: Evidence }[] = [
  {
    says: 'status: NXDOMAIN',
    evidence: { roundTrip: 0.1, name: { answer: 'NXDOMAIN', ms: 1 } },
  },
  {
    says: 'Connection timed out',
    evidence: { roundTrip: 0.1, connect: { answer: 'none', ms: 2000 } },
  },
  {
    says: 'no alternative certificate subject name matches',
    evidence: {
      roundTrip: 0.1,
      connect: connected,
      tls: { answer: 'alert', reason: 'name', ms: 5 },
    },
  },
  {
    says: 'ECONNRESET',
    evidence: {
      roundTrip: 0.1,
      server: { answer: 'reset', acknowledged: false, idle: 2500, ms: 0.1 },
    },
  },
  {
    says: 'nothing at all',
    evidence: {
      roundTrip: 0.1,
      connect: connected,
      transfer: {
        answer: 'none',
        ms: 5000,
        timer: 0,
        receiver: 4900,
        congestion: 0,
      },
    },
  },
];
/** Nobody complains about an error here, only about the time. */
export const SLOW: Evidence = {
  roundTrip: 80,
  name: { answer: 'address', ms: 30 },
  connect: { answer: 'SYN-ACK', ms: 80 },
  tls: { answer: 'done', ms: 95 },
  server: { answer: 'data', ms: 140, acknowledged: true, idle: 0 },
  transfer: {
    answer: 'complete',
    ms: 130,
    timer: 0,
    receiver: 0,
    congestion: 100,
  },
};
export function diagnosisExample(): string {
  return [...FAILURES.map((f) => f.evidence), SLOW]
    .map(solve)
    .map((d) => `${d.phase} ${d.problem}: ${d.mechanism} (${d.component})`)
    .join('\n');
}
