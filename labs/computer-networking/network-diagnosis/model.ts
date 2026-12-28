// Finds where a request got stuck. It walks through the phases in their order
// and stops at the first one that failed. If none failed, it takes the one
// that needed the most time beyond its round trips. Left out: failures that overlap, redirects,
// proxies with two connections, and requests that are repeated.

export const PHASES = ['name', 'connect', 'tls', 'server', 'transfer'] as const;
export type PhaseName = (typeof PHASES)[number];

interface Timed {
  /** How long the phase took, or how long we waited, in ms. */
  ms: number;
}
export interface Evidence {
  /** One round trip in ms, from another connection or from ss. */
  roundTrip: number;
  /** A phase is missing if it was not needed, or was never reached. */
  name?: Timed & { answer: 'address' | 'NXDOMAIN' | 'SERVFAIL' | 'none' };
  connect?: Timed & { answer: 'SYN-ACK' | 'reset' | 'none' };
  tls?: Timed & {
    answer: 'done' | 'alert' | 'reset' | 'none';
    /** Why the certificate was refused. */
    reason?: 'name' | 'date' | 'issuer';
  };
  /** From the request to the first byte of its answer. */
  server?: Timed & {
    answer: 'data' | 'reset' | 'none';
    /** Whether the server acknowledged the request. */
    acknowledged: boolean;
    /** How long the connection had been silent before. */
    idle: number;
  };
  transfer?: Timed & {
    answer: 'complete' | 'reset' | 'none';
    /** For how long each of its three limits held the sender back, in ms. */
    timer: number;
    receiver: number;
    congestion: number;
  };
}
export type Mechanism = keyof typeof WHERE;
export interface Diagnosis {
  phase: PhaseName;
  problem: 'failed' | 'slow';
  component: string;
  mechanism: Mechanism;
}

/** Each mechanism, and the component to look at. */
export const WHERE = {
  'no such name': 'zone',
  'no answer about the name': 'name server',
  'nobody listens': 'server',
  'packets dropped': 'path',
  'wrong name in the certificate': 'certificate',
  'certificate out of date': 'certificate',
  'unknown issuer': 'certificate',
  'handshake broken off': 'server',
  'handshake is slow': 'server',
  'idle limit': 'middlebox',
  'program closed': 'program',
  'program is slow': 'program',
  'packets lost': 'path',
  'receiver does not read': 'receiver',
  'little bandwidth': 'path',
  'sender has nothing to send': 'program',
} as const;

/** A connection that was silent for this long may have been forgotten. */
export const LONG_SILENCE = 1000;
const ROUND_TRIPS = { name: 0, connect: 1, tls: 1, server: 1, transfer: 0 };
const GOOD = {
  name: 'address',
  connect: 'SYN-ACK',
  tls: 'done',
  server: 'data',
  transfer: 'complete',
};

function mechanism(e: Evidence, phase: PhaseName): Mechanism {
  switch (phase) {
    case 'name':
      return e.name!.answer === 'NXDOMAIN'
        ? 'no such name'
        : 'no answer about the name';
    case 'connect':
      return e.connect!.answer === 'reset'
        ? 'nobody listens'
        : 'packets dropped';
    case 'tls': {
      const { answer, reason } = e.tls!;
      if (answer === 'done') return 'handshake is slow';
      if (answer !== 'alert' || !reason) return 'handshake broken off';
      return reason === 'name'
        ? 'wrong name in the certificate'
        : reason === 'date'
          ? 'certificate out of date'
          : 'unknown issuer';
    }
    case 'server': {
      const { answer, acknowledged, idle } = e.server!;
      if (answer === 'reset')
        return idle >= LONG_SILENCE ? 'idle limit' : 'program closed';
      return acknowledged ? 'program is slow' : 'packets dropped';
    }
    case 'transfer': {
      const { answer, timer, receiver, congestion } = e.transfer!;
      if (answer === 'reset') return 'program closed';
      const most = Math.max(timer, receiver, congestion);
      if (most === 0) return 'sender has nothing to send';
      return timer === most
        ? 'packets lost'
        : receiver === most
          ? 'receiver does not read'
          : 'little bandwidth';
    }
  }
}

export function solve(evidence: Evidence): Diagnosis {
  const seen = PHASES.filter((phase) => evidence[phase]);
  const times = seen.map((phase) => evidence[phase]!.ms);
  if (seen.length === 0) throw new RangeError('There is no evidence');
  if (![evidence.roundTrip, ...times].every((ms) => ms >= 0))
    throw new RangeError('A time is 0 or more');
  const failed = seen.findIndex((p) => evidence[p]!.answer !== GOOD[p]);
  if (failed >= 0 && failed < seen.length - 1)
    throw new RangeError('Nothing comes after a phase that failed');

  const extra = seen.map(
    (p, i) => times[i]! - ROUND_TRIPS[p] * evidence.roundTrip,
  );
  const phase = seen[failed >= 0 ? failed : extra.indexOf(Math.max(...extra))]!;
  const found = mechanism(evidence, phase);
  return {
    phase,
    problem: failed >= 0 ? 'failed' : 'slow',
    component: WHERE[found],
    mechanism: found,
  };
}
