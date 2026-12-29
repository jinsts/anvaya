import { expect, it } from 'vitest';
import type { Diagnosis, Evidence } from './model';

const roundTrip = 25;
const connect = { answer: 'SYN-ACK', ms: 26 } as const;
const tls = { answer: 'done', ms: 31 } as const;
const name = { answer: 'address', ms: 4 } as const;
const quick = {
  answer: 'data',
  ms: 40,
  acknowledged: true,
  idle: 0,
} as const;
const none = { timer: 0, receiver: 0, congestion: 0 };

export function contracts(solve: (evidence: Evidence) => Diagnosis) {
  const short = (evidence: Omit<Evidence, 'roundTrip'>) => {
    const d = solve({ roundTrip, ...evidence });
    return `${d.phase} ${d.problem}, ${d.component}: ${d.mechanism}`;
  };
  it('unseen case 1', () => {
    expect(short({ name: { answer: 'NXDOMAIN', ms: 60 } })).toBe(
      'name failed, zone: no such name',
    );
    for (const answer of ['SERVFAIL', 'none'] as const)
      expect(short({ name: { answer, ms: 5000 } })).toBe(
        'name failed, name server: no answer about the name',
      );
  });
  it('unseen case 2', () => {
    expect(short({ name, connect: { answer: 'none', ms: 30_000 } })).toBe(
      'connect failed, path: packets dropped',
    );
    expect(short({ name, connect: { answer: 'reset', ms: 25 } })).toBe(
      'connect failed, server: nobody listens',
    );
  });
  it('unseen case 3', () => {
    const refused = (reason?: 'name' | 'date' | 'issuer') =>
      short({ name, connect, tls: { answer: 'alert', reason, ms: 30 } });
    expect(refused('name')).toBe(
      'tls failed, certificate: wrong name in the certificate',
    );
    expect(refused('date')).toBe(
      'tls failed, certificate: certificate out of date',
    );
    expect(refused('issuer')).toBe('tls failed, certificate: unknown issuer');
    for (const answer of ['alert', 'reset', 'none'] as const)
      expect(short({ connect, tls: { answer, ms: 900 } })).toBe(
        'tls failed, server: handshake broken off',
      );
  });
  it('unseen case 4', () => {
    // A silent connection that was forgotten, and one that was cut off at work.
    const reset = (idle: number, acknowledged = false) =>
      short({ server: { answer: 'reset', ms: 25, acknowledged, idle } });
    expect(reset(350_000)).toBe('server failed, middlebox: idle limit');
    expect(reset(1000, true)).toBe('server failed, middlebox: idle limit');
    expect(reset(999)).toBe('server failed, program: program closed');
    expect(reset(0, true)).toBe('server failed, program: program closed');
  });
  it('unseen case 5', () => {
    const silent = (acknowledged: boolean) =>
      short({
        connect,
        tls,
        server: { answer: 'none', ms: 10_000, acknowledged, idle: 7000 },
      });
    expect(silent(true)).toBe('server failed, program: program is slow');
    expect(silent(false)).toBe('server failed, path: packets dropped');
  });
  it('unseen case 6', () => {
    const stuck = (limits: Partial<typeof none>, answer = 'none' as const) =>
      short({
        server: quick,
        transfer: { ...none, ...limits, answer, ms: 8000 },
      });
    expect(stuck({ receiver: 7000, congestion: 500 })).toBe(
      'transfer failed, receiver: receiver does not read',
    );
    expect(stuck({ timer: 4000, receiver: 3000 })).toBe(
      'transfer failed, path: packets lost',
    );
    expect(stuck({ congestion: 10, receiver: 9 })).toBe(
      'transfer failed, path: little bandwidth',
    );
    expect(stuck({})).toBe(
      'transfer failed, program: sender has nothing to send',
    );
    expect(
      short({
        server: quick,
        transfer: { ...none, timer: 90, answer: 'reset', ms: 100 },
      }),
    ).toBe('transfer failed, program: program closed');
  });
  it('unseen case 7', () => {
    // Nothing failed. The longest phase is not always the slowest one.
    const all = {
      name: { answer: 'address', ms: 90 },
      connect: { answer: 'SYN-ACK', ms: 101 },
      tls: { answer: 'done', ms: 160 },
      server: { ...quick, ms: 180 },
      transfer: { ...none, answer: 'complete', ms: 20 },
    } as const;
    const slow = (changes: object) => {
      const d = solve({ roundTrip: 100, ...all, ...changes });
      return `${d.phase} ${d.problem}: ${d.mechanism}`;
    };
    expect(slow({})).toBe('name slow: no answer about the name');
    expect(slow({ name: undefined })).toBe('server slow: program is slow');
    expect(slow({ connect: { answer: 'SYN-ACK', ms: 1100 } })).toBe(
      'connect slow: packets dropped',
    );
    // Equally much: the earlier one.
    expect(slow({ tls: { answer: 'done', ms: 190 } })).toBe(
      'name slow: no answer about the name',
    );
    expect(slow({ tls: { answer: 'done', ms: 191 } })).toBe(
      'tls slow: handshake is slow',
    );
  });
  it('unseen case 8', () => {
    expect(() => short({})).toThrow(RangeError);
    expect(() => short({ connect: { answer: 'SYN-ACK', ms: -1 } })).toThrow(
      RangeError,
    );
    expect(() =>
      short({ name: { answer: 'NXDOMAIN', ms: 3 }, connect }),
    ).toThrow(RangeError);
  });
}
