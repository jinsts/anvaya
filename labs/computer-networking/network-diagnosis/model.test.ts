import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { diagnosisExample, FAILURES } from './example';
import { PHASES, solve } from './model';
import { lines, observed } from './recording';

const recorded = readFileSync(
  'labs/computer-networking/network-diagnosis/failures.txt',
  'utf8',
);

describe('the recorded failures', () => {
  it.each([1, 2, 3, 4, 5])('%i leads to the diagnosis of the text', (n) => {
    const found = solve({ roundTrip: 0, ...observed(recorded, n) });
    expect(found).toEqual(solve(FAILURES[n - 1]!.evidence));
    expect(lines(recorded, String(n))).toContain(
      n === 5 ? 'persist' : FAILURES[n - 1]!.says,
    );
  });

  it('are one for each phase', () =>
    expect(FAILURES.map((f) => solve(f.evidence).phase)).toEqual([...PHASES]));

  it('are confirmed by a second look', () => {
    expect(lines(recorded, '1, the right name')).toBe('10.0.0.2');
    expect(lines(recorded, '2, at the server')).toBe('0');
    expect(lines(recorded, '3, the names in the certificate')).toBe(
      'DNS:shop.test',
    );
    // The reset names the server, but the server has not sent it.
    expect(lines(recorded, '4')).toMatch(
      /10\.0\.0\.2\.80 > .*Flags \[R\], length 0$/,
    );
    expect(lines(recorded, '4, at the server')).not.toContain('[R]');
    expect(lines(recorded, '4, at the server').split('\n')).toHaveLength(2);
    expect(lines(recorded, '5, at the server')).toContain('nobody has read');
  });
});

it('prints the lesson’s example', () =>
  expect(diagnosisExample()).toBe(
    [
      'name failed: no such name (zone)',
      'connect failed: packets dropped (path)',
      'tls failed: wrong name in the certificate (certificate)',
      'server failed: idle limit (middlebox)',
      'transfer failed: receiver does not read (receiver)',
      'transfer slow: little bandwidth (path)',
    ].join('\n'),
  ));

it('answers the README’s example', () =>
  expect(
    solve({
      roundTrip: 40,
      connect: { answer: 'SYN-ACK', ms: 41 },
      server: { answer: 'data', ms: 700, acknowledged: true, idle: 0 },
    }),
  ).toEqual({
    phase: 'server',
    problem: 'slow',
    component: 'program',
    mechanism: 'program is slow',
  }));
