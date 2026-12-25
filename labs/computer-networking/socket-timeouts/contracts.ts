import { expect, it } from 'vitest';
import type { Outcome } from './model';

/** The expected results and packets were checked on Linux sockets. */
export function contracts(solve: (steps: string[]) => Outcome) {
  const gives = (steps: string[], outcome: Outcome) => () =>
    expect(solve(steps)).toEqual(outcome);

  it(
    'unseen case 1',
    gives(
      [
        'server write 7',
        'server shutdown',
        'client read',
        'client read',
        'client write 4',
        'client close',
        'server read',
        'server read',
      ],
      {
        results: [7, 'ok', 7, 'end', 4, 'ok', 4, 'end'],
        packets: [
          'server 7 bytes',
          'server FIN',
          'client 4 bytes',
          'client FIN',
        ],
      },
    ),
  );
  it(
    'unseen case 2',
    gives(
      [
        'client read',
        'client write 10',
        'client write 20',
        'server read',
        'server read',
      ],
      {
        results: ['waits', 10, 20, 30, 'waits'],
        packets: ['client 10 bytes', 'client 20 bytes'],
      },
    ),
  );
  it(
    'unseen case 3',
    gives(
      [
        'client close',
        'server write 3',
        'server read',
        'server write 3',
        'server shutdown',
      ],
      {
        results: ['ok', 3, 'end', 'EPIPE', 'ENOTCONN'],
        packets: ['client FIN', 'server 3 bytes', 'client RST'],
      },
    ),
  );
  it(
    'unseen case 4',
    gives(
      [
        'server write 8',
        'client write 6',
        'client close',
        'server write 1',
        'server read',
        'server read',
        'server read',
      ],
      {
        results: [8, 6, 'ok', 'ECONNRESET', 6, 'end', 'end'],
        packets: ['server 8 bytes', 'client 6 bytes', 'client RST'],
      },
    ),
  );
  it(
    'unseen case 5',
    gives(
      [
        'client write 5',
        'client shutdown',
        'server close',
        'client read',
        'client read',
      ],
      {
        results: [5, 'ok', 'ok', 'ECONNRESET', 'end'],
        packets: ['client 5 bytes', 'client FIN', 'server RST'],
      },
    ),
  );
  it(
    'unseen case 6',
    gives(
      [
        'client shutdown',
        'client write 5',
        'server read',
        'server shutdown',
        'client read',
        'server write 5',
        'client shutdown',
      ],
      {
        results: ['ok', 'EPIPE', 'end', 'ok', 'end', 'EPIPE', 'ENOTCONN'],
        packets: ['client FIN', 'server FIN'],
      },
    ),
  );
  it('unseen case 7', () => {
    expect(() => solve(['client write 0'])).toThrow(RangeError);
    expect(() => solve(['proxy read'])).toThrow(RangeError);
  });
  it('unseen case 8', () =>
    expect(() => solve(['client close', 'client read'])).toThrow(RangeError));
}
