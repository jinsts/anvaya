import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { trackingExample } from './example';
import {
  NatRouter,
  ROUTER,
  SERVER,
  parseEndpoint,
  solve,
  tell,
  type Packet,
} from './model';
import {
  defaultTimeouts,
  packets,
  section,
  trackedConnections,
} from './recording';

const here = (name: string) => new URL(name, import.meta.url);
const recorded = readFileSync(here('nat.txt'), 'utf8');
const lan = (at: number, from: string, to = SERVER): Packet => ({
  at,
  on: 'lan',
  from,
  to,
});
const wan = (at: number, port: number, from = SERVER): Packet => ({
  at,
  on: 'wan',
  from,
  to: `${ROUTER.address}:${port}`,
});

describe('against the kernel', () => {
  it('rewrites the source outwards and the destination back', () => {
    const inside = packets(recorded, 'inside');
    const outside = packets(recorded, 'outside');
    expect(inside.map((p) => p.flags)).toEqual(['S', 'S.', 'S', 'S.']);
    expect(outside.map((p) => p.flags)).toEqual(['S', 'S.', 'S', 'S.']);
    // The recorder labels ports: E1 is 40000, E2 the port Linux chose.
    const port = (text: string) =>
      text.replace(':E1', ':40000').replace(':E2', ':40001');
    const nat = new NatRouter(ROUTER);
    inside.forEach((p, i) => {
      const other = outside[i]!;
      const request = p.flags === 'S';
      const verdict = nat.handle({
        at: i,
        on: request ? 'lan' : 'wan',
        from: port(request ? p.from : other.from),
        to: port(request ? p.to : other.to),
      });
      const sent = request ? other : p;
      expect(verdict).toMatchObject({
        forwarded: true,
        from: port(sent.from),
        to: port(sent.to),
      });
    });
  });

  it('keeps the first client’s port and gives the second another', () => {
    const saw = section(recorded, 'what the server saw');
    expect(saw).toEqual(['seen as 203.0.113.1:E1', 'seen as 203.0.113.1:E2']);
    const nat = new NatRouter(ROUTER);
    nat.handle(lan(0, '10.0.0.1:40000'));
    nat.handle(lan(1, '10.0.0.2:40000'));
    expect(nat.table().map((e) => e.port)).toEqual([40000, 40001]);
  });

  it('tracks one entry for each client, with both directions', () => {
    expect(trackedConnections(recorded)).toEqual(
      ['E1', 'E2'].map((port, i) => ({
        state: 'TIME_WAIT',
        host: `10.0.0.${i + 1}:E1`,
        remote: SERVER,
        replyFrom: SERVER,
        replyTo: `203.0.113.1:${port}`,
      })),
    );
  });

  it('drops a connection from outside, although the port is in use', () => {
    expect(section(recorded, 'a connection from outside')).toEqual([
      'curl exit 28: timed out',
      'dropped at the router: packets 1',
    ]);
    const nat = new NatRouter(ROUTER);
    nat.handle(lan(0, '10.0.0.1:40000'));
    expect(nat.handle(wan(1, 40000, '203.0.113.80:51000'))).toEqual({
      forwarded: false,
      reason: 'no entry',
    });
  });

  it('uses the default times the kernel reported', () => {
    expect(defaultTimeouts(recorded)).toEqual({
      tcp_timeout_established: 5 * 24 * 3600,
      udp_timeout: ROUTER.idle.unreplied,
      udp_timeout_stream: ROUTER.idle.replied,
    });
  });

  it('loses the update of an idle connection, and nobody is told', () => {
    expect(section(recorded, 'idle connection')).toEqual([
      'client received: subscribed',
      'entries after 1 s: 1',
      'entries after 2.7 s: 0',
      'client after 4500 ms: no error, still connected',
    ]);
    const outside = packets(recorded, 'idle connection outside');
    const update = outside.filter((p) => p.length === 'update'.length);
    // Sent twice, from the server, with the same sequence numbers.
    expect(update).toHaveLength(2);
    expect(outside.slice(-2)).toEqual(update);
    expect(update.every((p) => p.from === '203.0.113.80:5432')).toBe(true);
    expect(update[0]!.seq).toBe(update[1]!.seq);
    // The model agrees: 2 idle seconds, and a packet 3 seconds later.
    const nat = new NatRouter({
      ...ROUTER,
      idle: { unreplied: 2, replied: 2 },
    });
    const db = '203.0.113.80:5432';
    nat.handle(lan(0, '10.0.0.1:40001', db));
    expect(nat.handle(wan(0.1, 40001, db)).forwarded).toBe(true);
    expect(nat.table(1)).toHaveLength(1);
    expect(nat.table(2.7)).toHaveLength(0);
    expect(nat.handle(wan(3.1, 40001, db)).forwarded).toBe(false);
  });
});

describe('the model', () => {
  it('prints the lesson’s output', () => {
    expect(trackingExample()).toBe(
      [
        '0 s, lan: 10.0.0.1:40000 > 203.0.113.80:80 => 203.0.113.1:40000 > 203.0.113.80:80 (1 tracked)',
        '1 s, wan: 203.0.113.80:80 > 203.0.113.1:40000 => 203.0.113.80:80 > 10.0.0.1:40000 (1 tracked)',
        '2 s, lan: 10.0.0.2:40000 > 203.0.113.80:80 => 203.0.113.1:40001 > 203.0.113.80:80 (2 tracked)',
        '3 s, wan: 198.51.100.7:80 > 203.0.113.1:40000 => dropped, no entry (2 tracked)',
        '32 s, wan: 203.0.113.80:80 > 203.0.113.1:40001 => dropped, no entry (1 tracked)',
        '100 s, wan: 203.0.113.80:80 > 203.0.113.1:40000 => 203.0.113.80:80 > 10.0.0.1:40000 (1 tracked)',
      ].join('\n'),
    );
  });

  it('reproduces RFC 3022’s example translation', () => {
    // 10.0.0.10:3017 to 138.76.29.7:23 leaves from 138.76.28.4, port 1024.
    const nat = new NatRouter({
      address: '138.76.28.4',
      ports: [1024, 1024],
      idle: { unreplied: 30, replied: 120 },
    });
    expect(
      nat.handle(lan(0, '10.0.0.10:3017', '138.76.29.7:23')),
    ).toMatchObject({ from: '138.76.28.4:1024', to: '138.76.29.7:23' });
    expect(
      nat.handle({
        at: 1,
        on: 'wan',
        from: '138.76.29.7:23',
        to: '138.76.28.4:1024',
      }),
    ).toMatchObject({ from: '138.76.29.7:23', to: '10.0.0.10:3017' });
  });

  it('runs out of ports towards one server, and not towards another', () => {
    const nat = new NatRouter({ ...ROUTER, ports: [40000, 40002] });
    for (let i = 1; i <= 3; i++)
      expect(nat.handle(lan(i, `10.0.0.${i}:50000`)).forwarded).toBe(true);
    expect(nat.handle(lan(4, '10.0.0.4:50000'))).toEqual({
      forwarded: false,
      reason: 'no free port',
    });
    expect(
      nat.handle(lan(5, '10.0.0.4:50000', '203.0.113.81:80')).forwarded,
    ).toBe(true);
  });

  it('never gives two live flows to one server the same port', () => {
    // Seeded random traffic over few ports and hosts.
    let seed = 3;
    const random = (n: number) => {
      seed = (seed * 48271) % 2147483647;
      return seed % n;
    };
    const nat = new NatRouter({
      ...ROUTER,
      ports: [40000, 40005],
      idle: { unreplied: 5, replied: 9 },
    });
    let dropped = 0;
    for (let at = 0; at < 2000; at++) {
      const remote = `203.0.113.${80 + random(2)}:80`;
      const verdict =
        random(3) === 0
          ? nat.handle(wan(at, 40000 + random(6), remote))
          : nat.handle(
              lan(at, `10.0.0.${random(9)}:${40000 + random(3)}`, remote),
            );
      if (!verdict.forwarded) dropped++;
      const keys = nat.table().map((e) => `${e.port} ${e.remote}`);
      expect(new Set(keys).size).toBe(keys.length);
    }
    expect(dropped).toBeGreaterThan(0);
  });

  it('a small packet in time keeps an idle flow alive', () => {
    const run = (every: number) => {
      const nat = new NatRouter(ROUTER);
      nat.handle(lan(0, '10.0.0.1:40000'));
      nat.handle(wan(1, 40000));
      for (let at = every; at < 600; at += every)
        nat.handle(lan(at, '10.0.0.1:40000'));
      return nat.table(600).length > 0 && nat.handle(wan(600, 40000)).forwarded;
    };
    expect(run(100)).toBe(true);
    expect(run(1000)).toBe(false);
  });

  it('answers card 01 and the README’s example', () => {
    const router = {
      address: '203.0.113.1',
      ports: [40000, 40001] as const,
      idle: 30,
    };
    const from = (n: number) => `10.0.0.${n}:40000`;
    expect(
      solve(router, [
        lan(0, from(1)),
        lan(1, from(2)),
        lan(2, from(3)),
        lan(31, from(3)),
      ]).map((r) => r?.from ?? null),
    ).toEqual([
      '203.0.113.1:40000',
      '203.0.113.1:40001',
      null,
      '203.0.113.1:40000',
    ]);
    expect(
      solve({ ...router, ports: [40000, 49999] }, [
        lan(0, from(1)),
        wan(5, 40000),
        wan(40, 40000),
      ]),
    ).toEqual([
      { from: '203.0.113.1:40000', to: SERVER },
      { from: SERVER, to: from(1) },
      null,
    ]);
  });

  it('refuses malformed input and packets out of order', () => {
    for (const text of [
      '10.0.0.1',
      '10.0.0.1:0',
      '10.0.0.256:1',
      'a:1',
      '1.2.3.4:70000',
    ])
      expect(() => parseEndpoint(text), text).toThrow(RangeError);
    expect(() => new NatRouter({ ...ROUTER, ports: [5, 4] })).toThrow(
      RangeError,
    );
    expect(
      () => new NatRouter({ ...ROUTER, idle: { unreplied: 0, replied: 1 } }),
    ).toThrow(RangeError);
    const nat = new NatRouter(ROUTER);
    nat.handle(lan(5, '10.0.0.1:40000'));
    expect(() => nat.handle(lan(4, '10.0.0.1:40000'))).toThrow(RangeError);
  });

  it('shows every step of the story with the table after it', () => {
    const steps = tell();
    expect(steps.map((s) => s.verdict.forwarded)).toEqual([
      true,
      true,
      true,
      false,
      false,
      true,
    ]);
    expect(steps[5]!.table).toEqual([
      expect.objectContaining({ host: '10.0.0.1:40000', port: 40000 }),
    ]);
  });
});
