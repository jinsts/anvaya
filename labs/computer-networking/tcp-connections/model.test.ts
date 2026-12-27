import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lifecycleExample } from './example';
import {
  ABORT,
  BOTH_CLOSE,
  LIFE,
  LOST_ACK,
  OPEN,
  REFUSED,
  connection,
  possible,
  run,
  solve,
  transitions,
  type Event,
} from './model';
import { observed, onePort, packets, section, timeWaitLeft } from './recording';

const here = (name: string) => new URL(name, import.meta.url);
const recorded = readFileSync(here('lifecycle.txt'), 'utf8');
/** The segments a run sent, in tcpdump's terms: who, what and numbers. */
const sent = (events: Event[]) =>
  run(events).flatMap(({ event: [from], sent }) =>
    sent ? [{ from, ...sent }] : [],
  );

describe('against the kernel', () => {
  it('sends the recorded packets of a whole connection, number by number', () => {
    const wire = packets(recorded, 'packets');
    expect(wire).toHaveLength(7);
    // tcpdump prints no sequence number for a segment that uses none.
    expect(
      sent(LIFE).map((s) => (s.kind === 'ACK' ? { ...s, seq: null } : s)),
    ).toEqual(wire);
  });

  it('passes through the states ss listed', () => {
    const states = solve(LIFE);
    const at = (count: number) => states[LIFE.slice(0, count).length - 1]!;
    const seen = observed(recorded, 'states');
    expect(seen.map((o) => o.label)).toEqual([
      'before',
      'connected',
      'client closed',
      'server closed',
    ]);
    // ss leaves the listening socket out of the script's list, so "before"
    // reads as none on both sides.
    expect(seen.slice(1).map((o) => [o.client, o.server])).toEqual([
      at(5),
      at(8),
      at(11),
    ]);
  });

  it('leaves the ends in different states when the SYN-ACK is lost', () => {
    const [seen] = observed(recorded, 'no answer');
    expect(solve([...OPEN.slice(0, 3), ['client', 'lose']]).at(-1)).toEqual([
      seen!.client,
      seen!.server,
    ]);
  });

  it('refuses and aborts with the recorded packets', () => {
    const kinds = (events: Event[]) =>
      sent(events).map(({ from, kind }) => ({ from, kind }));
    const wire = (name: string) =>
      packets(recorded, name).map(({ from, kind }) => ({ from, kind }));
    expect(kinds(REFUSED)).toEqual(wire('refused'));
    expect(kinds(ABORT)).toEqual(wire('aborted'));
    expect(section(recorded, 'refused')).toContain('client: ECONNREFUSED');
    expect(section(recorded, 'aborted')).toContain('server: ECONNRESET');
    for (const name of ['refused', 'aborted'])
      expect(observed(recorded, name)).toEqual([
        { label: 'after', client: 'CLOSED', server: 'CLOSED' },
      ]);
    expect(solve(REFUSED).at(-1)).toEqual(['CLOSED', 'CLOSED']);
    expect(solve(ABORT).at(-1)).toEqual(['CLOSED', 'CLOSED']);
  });

  it('holds TIME-WAIT, and the port, at the end that closed first', () => {
    // Read just after the close, so almost all of the 60 seconds are left.
    expect(timeWaitLeft(recorded)).toBe(59);
    expect(onePort(recorded, 'close')).toEqual({
      results: ['close', 'EADDRNOTAVAIL', 'EADDRNOTAVAIL'],
      client: 1,
      server: 0,
    });
    expect(onePort(recorded, 'follow')).toEqual({
      results: ['follow', 'follow', 'follow'],
      client: 0,
      server: 1,
    });
  });
});

describe('against RFC 9293', () => {
  const all = transitions();
  const list = (kind: (cause: string) => boolean) =>
    all
      .filter((t) => kind(t.cause))
      .map((t) => `${t.from} | ${t.cause} | ${t.sends ?? '-'} | ${t.to}`)
      .sort();

  it('makes the changes of the state diagram, and no others', () => {
    // Figure 5, read by hand. Left out: LISTEN to SYN-SENT on SEND, which
    // sockets do not offer. "rcv RST" and aborts are the next test.
    const figure5 = [
      'CLOSED | listen | - | LISTEN',
      'CLOSED | connect | SYN | SYN-SENT',
      'LISTEN | close | - | CLOSED',
      'LISTEN | SYN | SYN-ACK | SYN-RECEIVED',
      'SYN-SENT | close | - | CLOSED',
      'SYN-SENT | SYN | SYN-ACK | SYN-RECEIVED',
      'SYN-SENT | SYN-ACK | ACK | ESTABLISHED',
      'SYN-RECEIVED | ACK | - | ESTABLISHED',
      'SYN-RECEIVED | close | FIN | FIN-WAIT-1',
      'ESTABLISHED | close | FIN | FIN-WAIT-1',
      'ESTABLISHED | FIN | ACK | CLOSE-WAIT',
      'FIN-WAIT-1 | ACK | - | FIN-WAIT-2',
      'FIN-WAIT-1 | FIN | ACK | CLOSING',
      'FIN-WAIT-2 | FIN | ACK | TIME-WAIT',
      'CLOSING | ACK | - | TIME-WAIT',
      'CLOSE-WAIT | close | FIN | LAST-ACK',
      'LAST-ACK | ACK | - | CLOSED',
      'TIME-WAIT | expire | - | CLOSED',
    ];
    // Note 2 below the figure: the FIN also acknowledges this side's FIN.
    const note2 = ['FIN-WAIT-1 | FIN | ACK | TIME-WAIT'];
    // Figure 7: both sides connect at once, and the SYN-ACKs cross.
    const figure7 = ['SYN-RECEIVED | SYN-ACK | - | ESTABLISHED'];
    // Section 3.10.7.4: a FIN whose ACK completes the handshake passes
    // through ESTABLISHED.
    const both = ['SYN-RECEIVED | FIN | ACK | CLOSE-WAIT'];
    expect(list((cause) => cause !== 'abort' && cause !== 'RST')).toEqual(
      [...figure5, ...note2, ...figure7, ...both].sort(),
    );
  });

  it('resets only connections that are at least half open', () => {
    const aborts = list((cause) => cause === 'abort');
    // Section 3.10.5: these five send a reset, the others just end.
    const reset = [
      'SYN-RECEIVED',
      'ESTABLISHED',
      'FIN-WAIT-1',
      'FIN-WAIT-2',
      'CLOSE-WAIT',
    ];
    const silent = ['LISTEN', 'SYN-SENT', 'CLOSING', 'LAST-ACK', 'TIME-WAIT'];
    expect(aborts).toEqual(
      [
        ...reset.map((from) => `${from} | abort | RST | CLOSED`),
        ...silent.map((from) => `${from} | abort | - | CLOSED`),
      ].sort(),
    );
    const arriving = list((cause) => cause === 'RST');
    expect(arriving.every((line) => line.includes('| - |'))).toBe(true);
    expect(arriving.filter((line) => line.endsWith('LISTEN'))).toEqual([
      'SYN-RECEIVED | RST | - | LISTEN',
    ]);
    expect(arriving.some((line) => line.startsWith('LISTEN'))).toBe(false);
  });

  it('follows the figures for an open, both closes and an old SYN', () => {
    // Figure 12 is the recorded close; Figure 13 is this one.
    expect(solve(BOTH_CLOSE).slice(-5)).toEqual([
      ['FIN-WAIT-1', 'FIN-WAIT-1'],
      ['FIN-WAIT-1', 'CLOSING'],
      ['CLOSING', 'CLOSING'],
      ['CLOSING', 'TIME-WAIT'],
      ['TIME-WAIT', 'TIME-WAIT'],
    ]);
    // Figure 7: both connect at once.
    const both: Event[] = [
      ['client', 'connect'],
      ['server', 'connect'],
      ['client', 'receive'],
      ['server', 'receive'],
      ['client', 'receive'],
      ['server', 'receive'],
    ];
    expect(solve(both).slice(-3)).toEqual([
      ['SYN-RECEIVED', 'SYN-RECEIVED'],
      ['ESTABLISHED', 'SYN-RECEIVED'],
      ['ESTABLISHED', 'ESTABLISHED'],
    ]);
    // An old SYN: nobody is connecting any more, so its SYN-ACK is reset.
    const old = run([
      ['server', 'listen'],
      ['client', 'connect'],
      ['client', 'abort'],
      ['server', 'receive'],
      ['client', 'receive'],
      ['server', 'receive'],
    ]);
    expect(old.at(-2)!.sent).toEqual({ kind: 'RST', seq: 1, ack: null });
    expect(old.at(-1)!.states).toEqual(['CLOSED', 'LISTEN']);
  });
});

describe('the model', () => {
  it('prints the lesson’s output', () => {
    expect(lifecycleExample()).toBe(
      [
        'server: listen => CLOSED / LISTEN',
        'client: connect, sends SYN => SYN-SENT / LISTEN',
        'server: gets SYN, sends SYN-ACK => SYN-SENT / SYN-RECEIVED',
        'client: gets SYN-ACK, sends ACK => ESTABLISHED / SYN-RECEIVED',
        'server: gets ACK => ESTABLISHED / ESTABLISHED',
        'client: close, sends FIN => FIN-WAIT-1 / ESTABLISHED',
        'server: gets FIN, sends ACK => FIN-WAIT-1 / CLOSE-WAIT',
        'client: gets ACK => FIN-WAIT-2 / CLOSE-WAIT',
        'server: close, sends FIN => FIN-WAIT-2 / LAST-ACK',
        'client: gets FIN, sends ACK => TIME-WAIT / LAST-ACK',
        'server: gets ACK => TIME-WAIT / CLOSED',
      ].join('\n'),
    );
  });

  it('answers a repeated FIN only while TIME-WAIT lasts', () => {
    const waiting = run(LOST_ACK);
    expect(waiting.at(-2)!.sent!.kind).toBe('ACK');
    expect(waiting.at(-1)!.states).toEqual(['TIME-WAIT', 'CLOSED']);
    // Without it, the repeated FIN meets no connection and is reset.
    const gone = run([
      ...LOST_ACK.slice(0, -3),
      ['client', 'expire'],
      ['server', 'resend'],
      ['client', 'receive'],
      ['server', 'receive'],
    ]);
    expect(gone.at(-2)!.sent!.kind).toBe('RST');
  });

  it('recovers from the loss of any one segment of the connection', () => {
    // Lose each of the seven in turn; the end that sent it, or whose answer
    // is missing, repeats its own last SYN, SYN-ACK or FIN.
    const receives = LIFE.flatMap(([, action], i) =>
      action === 'receive' ? [i] : [],
    );
    expect(receives).toHaveLength(7);
    for (const lost of receives) {
      const events: Event[] = LIFE.slice(0, lost);
      events.push([LIFE[lost]![0], 'lose']);
      // Deliver what is in flight, repeat what is due, and close when free to.
      for (let i = 0; i < 40; i++) {
        const states = solve(events).at(-1)!;
        // Take turns, so that both ends' timers fire.
        const sides = ['client', 'server'] as const;
        const next = (i % 2 ? sides : sides.toReversed())
          .flatMap((side) =>
            possible(events, side).map((action): Event => [side, action]),
          )
          .sort((a, b) => rank(a, states) - rank(b, states))[0];
        if (!next || rank(next, states) === 9) break;
        events.push(next);
      }
      expect(solve(events).at(-1), `lost ${lost}`).toEqual([
        'TIME-WAIT',
        'CLOSED',
      ]);
    }
    function rank([side, action]: Event, [client, server]: string[]) {
      if (action === 'receive') return 0;
      if (action === 'resend') return 1;
      const may =
        side === 'client' ? client === 'ESTABLISHED' : server === 'CLOSE-WAIT';
      return action === 'close' && may ? 2 : 9;
    }
  });

  it('answers the lesson’s cards and its port arithmetic', () => {
    // Card 01: the server aborts instead of closing.
    expect(
      solve([
        ...OPEN,
        ['client', 'close'],
        ['server', 'receive'],
        ['server', 'abort'],
        ['client', 'receive'],
        ['client', 'receive'],
      ])
        .slice(-5)
        .map(([client]) => client),
    ).toEqual([
      'FIN-WAIT-1',
      'FIN-WAIT-1',
      'FIN-WAIT-1',
      'FIN-WAIT-2',
      'CLOSED',
    ]);
    // Card 02: the client has forgotten the connection when the FIN comes.
    const { client, server } = connection();
    Object.assign(server, { state: 'CLOSE-WAIT', next: 1, expected: 2 });
    server.act('close');
    client.act('receive');
    expect(server.arriving.map((s) => s.kind)).toEqual(['RST']);
    server.act('receive');
    expect([client.state, server.state]).toEqual(['CLOSED', 'CLOSED']);
    // Linux's default port range, each held for 60 seconds.
    const ports = 60999 - 32768 + 1;
    expect(ports).toBe(28232);
    expect(Math.floor(ports / 60)).toBe(470);
    // What the explorer offers.
    expect(possible(OPEN, 'client')).toEqual(['close', 'abort']);
    expect(possible(LIFE, 'client')).toEqual(['abort', 'expire']);
  });

  it('refuses what a state does not allow, and unknown events', () => {
    for (const events of [
      [['client', 'receive']],
      [['client', 'lose']],
      [['client', 'close']],
      [['server', 'abort']],
      [['client', 'expire']],
      [['client', 'resend']],
      [
        ['server', 'listen'],
        ['server', 'listen'],
      ],
      [['router', 'listen']],
      [['client', 'dance']],
    ] as Event[][])
      expect(() => run(events), JSON.stringify(events)).toThrow(RangeError);
  });
});
