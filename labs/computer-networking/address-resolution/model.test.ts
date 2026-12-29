import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  BROADCAST,
  CLIENT,
  LESSON_EVENTS,
  LESSON_TIMEOUT,
  SERVER,
  ipv6Groups,
  multicastMac,
  solicitedNode,
  solve,
  trace,
  type Event,
  type Frame,
  type Host,
} from './model';
import { resolutionExample } from './example';

const here = (name: string) => new URL(name, import.meta.url);
const recorded = readFileSync(here('neigh.txt'), 'utf8').trim();
const section = (name: string) => {
  const lines = recorded.split('\n');
  const at = lines.indexOf(`# ${name}`);
  const rest = lines.slice(at + 1);
  const end = rest.findIndex((l) => l.startsWith('# '));
  return end < 0 ? rest : rest.slice(0, end);
};

/** A frame on the wire: source and destination MAC and what it carries. */
type Wire = [string, string, string];
const onWire = (host: Host, f: Frame): Wire => [
  host.mac,
  f.to,
  f.kind === 'data' ? 'IPv4' : `ARP ${f.kind}`,
];

describe('the recorded exchange', () => {
  it('matches both hosts as the model runs them', () => {
    // The client has two datagrams for the server, one after the other; the
    // server sees the client's broadcast request.
    const server = trace(SERVER, LESSON_TIMEOUT, [
      {
        at: 0,
        kind: 'arp',
        op: 'request',
        senderIp: CLIENT.ip,
        senderMac: CLIENT.mac,
        targetIp: SERVER.ip,
      },
    ]);
    const client = trace(CLIENT, LESSON_TIMEOUT, [
      { at: 0, kind: 'send', to: SERVER.ip },
      {
        at: 0,
        kind: 'arp',
        op: 'reply',
        senderIp: SERVER.ip,
        senderMac: SERVER.mac,
        targetIp: CLIENT.ip,
      },
      { at: 0.1, kind: 'send', to: SERVER.ip },
    ]);
    const model: Wire[] = [
      ...client[0]!.frames.map((f) => onWire(CLIENT, f)),
      ...server[0]!.frames.map((f) => onWire(SERVER, f)),
      ...client[1]!.frames.map((f) => onWire(CLIENT, f)),
      ...client[2]!.frames.map((f) => onWire(CLIENT, f)),
    ];
    const captured: Wire[] = section('capture').map((line) => {
      const m = line.match(
        /^(\S+) > (\S+), ethertype (ARP|IPv4) .*?: (Request|Reply|10\.0)/,
      )!;
      return [
        m[1]!,
        m[2]!,
        m[3] === 'ARP' ? `ARP ${m[4]!.toLowerCase()}` : 'IPv4',
      ];
    });
    expect(captured).toEqual(model);
    expect(captured[0]![1]).toBe(BROADCAST);
    expect(section('capture')[0]).toContain(
      `Request who-has ${SERVER.ip} tell ${CLIENT.ip}`,
    );
    expect(section('capture')[0]).toContain('ethertype ARP (0x0806)');
    expect(section('capture')[2]).toContain('ethertype IPv4 (0x0800)');
    expect(section('capture')[1]).toContain(
      `Reply ${SERVER.ip} is-at ${SERVER.mac}`,
    );
    // Both caches end with the other host, and the server never asked.
    expect(section('client neighbours before')).toEqual([]);
    expect(client.at(-1)!.cache.map((e) => [e.ip, e.mac])).toEqual([
      [SERVER.ip, SERVER.mac],
    ]);
    expect(section('client neighbours after')[0]).toMatch(
      new RegExp(`^${SERVER.ip} lladdr ${SERVER.mac} REACHABLE`),
    );
    expect(server[0]!.cache.map((e) => [e.ip, e.mac])).toEqual([
      [CLIENT.ip, CLIENT.mac],
    ]);
    expect(section('server neighbours after')[0]).toMatch(
      new RegExp(`^${CLIENT.ip} lladdr ${CLIENT.mac} `),
    );
  });
});

describe('address resolution', () => {
  const steps = trace(CLIENT, LESSON_TIMEOUT, LESSON_EVENTS);

  it('traces the worked example', () => {
    expect(
      steps.map((s) => [
        s.learned,
        s.frames.map((f) => f.kind),
        s.cache.map((e) => e.mac.slice(-2)),
        s.waiting.length,
      ]),
    ).toEqual([
      [null, ['request'], [], 1],
      [null, [], [], 1],
      ['added', ['data', 'data'], ['02'], 0],
      [null, ['data'], ['02'], 0],
      ['ignored', [], ['02'], 0],
      ['updated', [], ['22'], 0],
      [null, ['request'], [], 1],
    ]);
    expect(steps.at(-1)!.expired).toEqual([SERVER.ip]);
  });

  it('adds a sender only when the packet is for this host', () => {
    const r = solve(CLIENT, 60, [
      {
        at: 0,
        kind: 'arp',
        op: 'request',
        senderIp: '10.0.0.9',
        senderMac: '02:00:00:00:00:09',
        targetIp: '10.0.0.8',
      },
      {
        at: 1,
        kind: 'arp',
        op: 'request',
        senderIp: '10.0.0.9',
        senderMac: '02:00:00:00:00:09',
        targetIp: CLIENT.ip,
      },
      {
        at: 2,
        kind: 'arp',
        op: 'reply',
        senderIp: '10.0.0.7',
        senderMac: '02:00:00:00:00:07',
        targetIp: CLIENT.ip,
      },
    ]);
    expect(r.frames).toEqual([
      [],
      [{ kind: 'reply', to: '02:00:00:00:00:09', targetIp: '10.0.0.9' }],
      [],
    ]);
    // A reply nobody asked for is still added: RFC 826 does not check.
    expect(r.cache.map((e) => e.ip)).toEqual(['10.0.0.7', '10.0.0.9']);
  });

  it('forgets an entry at the timeout, not before', () => {
    const initial = [{ ip: SERVER.ip, mac: SERVER.mac, seen: 0 }];
    const send = (at: number): Event[] => [{ at, kind: 'send', to: SERVER.ip }];
    expect(solve(CLIENT, 60, send(59), initial).frames[0]![0]!.kind).toBe(
      'data',
    );
    expect(solve(CLIENT, 60, send(60), initial).frames[0]![0]!.kind).toBe(
      'request',
    );
  });

  it('gives card 01 its answer', () => {
    const r = solve(
      { ip: '192.168.1.10', mac: '02:00:00:00:01:10' },
      30,
      [
        { at: 20, kind: 'send', to: '192.168.1.1' },
        { at: 25, kind: 'send', to: '192.168.1.20' },
        { at: 40, kind: 'send', to: '192.168.1.1' },
      ],
      [
        { ip: '192.168.1.1', mac: '02:00:00:00:01:01', seen: 0 },
        { ip: '192.168.1.20', mac: '02:00:00:00:01:20', seen: 20 },
      ],
    );
    expect(r.frames.map((f) => f.map((x) => x.kind))).toEqual([
      ['data'],
      ['data'],
      ['request'],
    ]);
    expect(r.cache).toEqual([
      { ip: '192.168.1.20', mac: '02:00:00:00:01:20', seen: 20 },
    ]);
  });

  it('agrees with a log-based reference on random events', () => {
    let seed = 3;
    const next = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
    const ips = ['10.0.0.2', '10.0.0.3', '10.0.0.4', '10.0.0.5'];
    const macs = [
      '02:00:00:00:00:a1',
      '02:00:00:00:00:a2',
      '02:00:00:00:00:a3',
    ];
    for (let t = 0; t < 300; t++) {
      const timeout = 1 + Math.floor(next() * 6);
      let at = 0;
      const events: Event[] = [];
      for (let i = 0; i < 25; i++) {
        at += Math.floor(next() * 3);
        const ip = ips[Math.floor(next() * 4)]!;
        if (next() < 0.4) events.push({ at, kind: 'send', to: ip });
        else
          events.push({
            at,
            kind: 'arp',
            op: next() < 0.5 ? 'request' : 'reply',
            senderIp: ip,
            senderMac: macs[Math.floor(next() * 3)]!,
            targetIp: next() < 0.6 ? CLIENT.ip : ips[Math.floor(next() * 4)]!,
          });
      }
      // Reference: an address is known at time t if some ARP packet from it
      // was accepted less than `timeout` ago, and every accepted packet in
      // between kept it alive; accepted means for this host, or from an
      // address that was known at that moment.
      const known = new Map<string, { mac: string; seen: number }>();
      const wanted: string[][] = [];
      const queue = new Map<string, number>();
      for (const e of events) {
        for (const [ip, k] of [...known])
          if (e.at - k.seen >= timeout) known.delete(ip);
        const kinds: string[] = [];
        if (e.kind === 'send') {
          if (known.has(e.to)) kinds.push('data');
          else {
            if (!queue.get(e.to)) kinds.push('request');
            queue.set(e.to, (queue.get(e.to) ?? 0) + 1);
          }
        } else {
          const accept = known.has(e.senderIp) || e.targetIp === CLIENT.ip;
          if (accept) known.set(e.senderIp, { mac: e.senderMac, seen: e.at });
          if (e.targetIp === CLIENT.ip && e.op === 'request')
            kinds.push('reply');
          if (accept && queue.get(e.senderIp)) {
            for (let i = 0; i < queue.get(e.senderIp)!; i++) kinds.push('data');
            queue.delete(e.senderIp);
          }
        }
        wanted.push(kinds);
      }
      expect(
        solve(CLIENT, timeout, events).frames.map((f) => f.map((x) => x.kind)),
      ).toEqual(wanted);
    }
  });

  it('maps IPv6 addresses to solicited-node groups and MAC addresses', () => {
    // RFC 4291's own example.
    expect(solicitedNode('4037::01:800:200E:8C6C')).toBe('ff02::1:ff0e:8c6c');
    expect(multicastMac('ff02::1:ff0e:8c6c')).toBe('33:33:ff:0e:8c:6c');
    expect(solicitedNode('fd00::2')).toBe('ff02::1:ff00:2');
    expect(multicastMac(solicitedNode('fd00::2'))).toBe('33:33:ff:00:00:02');
    // Addresses that differ above the low 24 bits share a group.
    expect(solicitedNode('2001:db8::12:3456')).toBe(
      solicitedNode('fe80::aa12:3456'),
    );
    expect(ipv6Groups('::1')).toEqual([0, 0, 0, 0, 0, 0, 0, 1]);
    expect(() => ipv6Groups('1::2::3')).toThrow(RangeError);
    expect(() => ipv6Groups('1:2:3')).toThrow(RangeError);
    expect(() => multicastMac('fd00::2')).toThrow('not a multicast address');
  });

  it('prints the example the lesson shows', () => {
    expect(resolutionExample()).toBe(
      [
        '0s packet for 10.0.0.2: sends broadcast who-has 10.0.0.2; cache empty',
        '0s packet for 10.0.0.2: sends nothing; cache empty',
        '0s ARP reply from 10.0.0.2 (02:00:00:00:00:02) for 10.0.0.1: sends data to 02:00:00:00:00:02, data to 02:00:00:00:00:02; cache 10.0.0.2=02',
        '1s packet for 10.0.0.2: sends data to 02:00:00:00:00:02; cache 10.0.0.2=02',
        '2s ARP request from 10.0.0.3 (02:00:00:00:00:03) for 10.0.0.4: sends nothing; cache 10.0.0.2=02',
        '3s ARP request from 10.0.0.2 (02:00:00:00:00:22) for 10.0.0.2: sends nothing; cache 10.0.0.2=22',
        '70s packet for 10.0.0.2: sends broadcast who-has 10.0.0.2; cache empty',
        'IPv6 fd00::2: ask ff02::1:ff00:2 at 33:33:ff:00:00:02',
      ].join('\n'),
    );
  });
});

describe('refusals', () => {
  it('refuses bad addresses, times and timeouts', () => {
    const send: Event = { at: 0, kind: 'send', to: SERVER.ip };
    expect(() => solve(CLIENT, 0, [send])).toThrow(RangeError);
    expect(() => solve({ ...CLIENT, ip: '10.0.0.256' }, 60, [send])).toThrow(
      'not an IPv4 address',
    );
    expect(() => solve({ ...CLIENT, mac: BROADCAST }, 60, [send])).toThrow(
      RangeError,
    );
    expect(() => solve(CLIENT, 60, [{ ...send, at: 2 }, send])).toThrow(
      'must not decrease',
    );
    expect(() => solve(CLIENT, 60, [{ ...send, to: CLIENT.ip }])).toThrow(
      'its own address',
    );
    expect(solve(CLIENT, 60, [])).toEqual({ frames: [], cache: [] });
  });
});
