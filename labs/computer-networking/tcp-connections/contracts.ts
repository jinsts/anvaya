import { expect, it } from 'vitest';
type Event = [
  'client' | 'server',
  'listen' | 'connect' | 'close' | 'abort' | 'receive' | 'expire',
];
type Solve = (events: Event[]) => [string, string][];

const c = (action: Event[1]): Event => ['client', action];
const s = (action: Event[1]): Event => ['server', action];
/** Listen, connect and the three segments of the handshake. */
const open = [
  s('listen'),
  c('connect'),
  s('receive'),
  c('receive'),
  s('receive'),
];

export function contracts(solve: Solve): void {
  const after = (events: Event[], count: number) => solve(events).slice(-count);
  it('unseen case 1', () => {
    // The server starts too late: the first try is refused, the second works.
    expect(
      solve([
        c('connect'),
        s('receive'),
        s('listen'),
        c('receive'),
        c('connect'),
        s('receive'),
        c('receive'),
        s('receive'),
      ]),
    ).toEqual([
      ['SYN-SENT', 'CLOSED'],
      ['SYN-SENT', 'CLOSED'],
      ['SYN-SENT', 'LISTEN'],
      ['CLOSED', 'LISTEN'],
      ['SYN-SENT', 'LISTEN'],
      ['SYN-SENT', 'SYN-RECEIVED'],
      ['ESTABLISHED', 'SYN-RECEIVED'],
      ['ESTABLISHED', 'ESTABLISHED'],
    ]);
    expect(solve([])).toEqual([]);
  });
  it('unseen case 2', () =>
    // The server closes first.
    expect(
      after(
        [
          ...open,
          s('close'),
          c('receive'),
          s('receive'),
          c('close'),
          s('receive'),
          c('receive'),
          s('expire'),
        ],
        7,
      ),
    ).toEqual([
      ['ESTABLISHED', 'FIN-WAIT-1'],
      ['CLOSE-WAIT', 'FIN-WAIT-1'],
      ['CLOSE-WAIT', 'FIN-WAIT-2'],
      ['LAST-ACK', 'FIN-WAIT-2'],
      ['LAST-ACK', 'TIME-WAIT'],
      ['CLOSED', 'TIME-WAIT'],
      ['CLOSED', 'CLOSED'],
    ]));
  it('unseen case 3', () =>
    // Both close before either FIN arrives.
    expect(
      after(
        [
          ...open,
          c('close'),
          s('close'),
          c('receive'),
          s('receive'),
          c('receive'),
          s('receive'),
        ],
        5,
      ),
    ).toEqual([
      ['FIN-WAIT-1', 'FIN-WAIT-1'],
      ['CLOSING', 'FIN-WAIT-1'],
      ['CLOSING', 'CLOSING'],
      ['TIME-WAIT', 'CLOSING'],
      ['TIME-WAIT', 'TIME-WAIT'],
    ]));
  it('unseen case 4', () =>
    // The listener closes while the SYN is on its way.
    expect(
      solve([
        s('listen'),
        c('connect'),
        s('close'),
        s('receive'),
        c('receive'),
      ]),
    ).toEqual([
      ['CLOSED', 'LISTEN'],
      ['SYN-SENT', 'LISTEN'],
      ['SYN-SENT', 'CLOSED'],
      ['SYN-SENT', 'CLOSED'],
      ['CLOSED', 'CLOSED'],
    ]));
  it('unseen case 5', () =>
    // A reset ends an open connection without TIME-WAIT, and wins over a FIN
    // that is still on its way.
    expect(
      after([...open, c('close'), s('abort'), s('receive'), c('receive')], 3),
    ).toEqual([
      ['FIN-WAIT-1', 'CLOSED'],
      ['FIN-WAIT-1', 'CLOSED'],
      ['CLOSED', 'CLOSED'],
    ]));
  it('unseen case 6', () =>
    // The client gives up before the SYN-ACK. Its answer to it is a reset,
    // and the server listens again.
    expect(
      solve([
        s('listen'),
        c('connect'),
        c('close'),
        s('receive'),
        c('receive'),
        s('receive'),
      ]),
    ).toEqual([
      ['CLOSED', 'LISTEN'],
      ['SYN-SENT', 'LISTEN'],
      ['CLOSED', 'LISTEN'],
      ['CLOSED', 'SYN-RECEIVED'],
      ['CLOSED', 'SYN-RECEIVED'],
      ['CLOSED', 'LISTEN'],
    ]));
  it('unseen case 7', () =>
    // An ended connection leaves nothing behind; the next one works.
    expect(after([...open, c('abort'), s('receive'), ...open], 2)).toEqual([
      ['ESTABLISHED', 'SYN-RECEIVED'],
      ['ESTABLISHED', 'ESTABLISHED'],
    ]));
  it('unseen case 8', () => {
    for (const events of [
      [c('receive')],
      [c('close')],
      [c('connect'), c('connect')],
      [...open, c('expire')],
      [...open, c('close'), c('close')],
    ])
      expect(() => solve(events)).toThrow(RangeError);
  });
}
