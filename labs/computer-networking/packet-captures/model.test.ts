import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bothEnds, type Kind } from './ends';
import { captureExample, CONNECTION } from './example';
import { solve } from './model';
import { parseLines, parseTimed } from './parse';
import { lines, named } from './recording';
import request from './request.json';
import { phases } from './request';

const recorded = readFileSync(
  'labs/computer-networking/packet-captures/capture.txt',
  'utf8',
);
const part = (name: string) => parseLines(lines(recorded, name));

describe('the recorded capture', () => {
  it('shows one request from its SYN to its end', () => {
    const [connection, ...others] = solve(part('port 80'));
    expect(others).toEqual([]);
    expect(connection).toMatchObject({
      server: '10.0.0.2:80',
      sent: 79,
      received: 224,
      repeated: 0,
      end: 'closed',
    });
    expect(part('port 80')).toHaveLength(10);
  });

  it('is the same at the client in both cases of a loss', () => {
    const at = (name: string) =>
      named(lines(recorded, `${name}, at the client`));
    expect(at('an order is lost')).toBe(at('an answer is lost'));
    expect(at('an order is lost').split('\n')[2]).toBe(
      'server > client: [.], ack 101',
    );
  });

  it('is cut down by filters', () => {
    const ports = (name: string) => part(name).map((p) => p.to.split(':')[1]);
    expect(ports('new connections')).toEqual([
      '80',
      '443',
      '81',
      '9001',
      '9002',
    ]);
    const resets = part('resets').map((p) => p.from.split(':')[1]);
    expect(resets).toEqual(['81']);
  });

  it('hides everything but the name if the connection is encrypted', () => {
    expect(lines(recorded, 'readable on port 80')).toBe(
      'GET /prices\nshop.test',
    );
    expect(lines(recorded, 'readable on port 443')).toBe('shop.test');
  });

  it.each<[Kind, string]>([
    ['order', 'an order is lost'],
    ['answer', 'an answer is lost'],
  ])('shows at both ends what happens if the %s is lost', (kind, name) => {
    const model = bothEnds(kind);
    const seen = (end: 'client' | 'server') =>
      part(`${name}, at the ${end}`).map((p) =>
        p.length > 0 ? 'order' : 'answer',
      );
    expect(seen('client')).toEqual(model.client.map((s) => s.kind));
    expect(seen('server')).toEqual(model.server.map((s) => s.kind));
  });
});

describe('the recorded request', () => {
  it('has the phases that the text names', () => {
    const list = phases(request.packets);
    const ms = Object.fromEntries(list.map((p) => [p.name, p.to - p.from]));
    expect(ms.name).toBeGreaterThanOrEqual(30);
    expect(ms.connect).toBeLessThan(1);
    expect(ms.TLS).toBeLessThan(ms.server!);
    // The program works for 120 ms.
    expect(ms.server).toBeGreaterThanOrEqual(119);
    expect(ms.server).toBeLessThan(140);
    // 100,000 bytes at 10 Mbit/s need 80 ms.
    expect(ms.transfer).toBeGreaterThan(75);
    expect(ms.transfer).toBeLessThan(95);
    list.forEach((p, i) =>
      expect(p.from).toBeGreaterThanOrEqual(list[i - 1]?.to ?? 0),
    );
  });

  it('gets an ACK long before the answer', () => {
    const { from, to } = phases(request.packets).find(
      (p) => p.name === 'server',
    )!;
    const acks = request.packets.filter(
      (p) => p.at > from && p.at < to && p.length === 0,
    );
    expect(acks.map((p) => p.from)).toEqual(['10.0.0.2:443']);
    expect(acks[0]!.at - from).toBeGreaterThan(35);
    expect(acks[0]!.at - from).toBeLessThan(50);
  });

  it('prints the lesson’s example', () => {
    expect(CONNECTION.received).toBeGreaterThan(100_000);
    expect(captureExample()).toBe(
      [
        'connected after 0.08 ms',
        '1786 bytes sent, 102796 received, 0 packets repeated',
        'longest pause 123 ms, ended by the server',
        'closed',
      ].join('\n'),
    );
  });
});

it('answers the README’s example', () => {
  const packets = parseTimed(
    `0.000 IP 10.0.0.1.4 > 10.0.0.2.80: Flags [S], seq 9, length 0
     0.020 IP 10.0.0.2.80 > 10.0.0.1.4: Flags [S.], seq 9, ack 10, length 0
     0.021 IP 10.0.0.1.4 > 10.0.0.2.80: Flags [P.], seq 1:101, ack 1, length 100
     0.230 IP 10.0.0.1.4 > 10.0.0.2.80: Flags [P.], seq 1:101, ack 1, length 100`
      .split('\n')
      .map((line) => line.trim())
      .join('\n'),
  );
  expect(solve(packets)[0]).toMatchObject({
    connect: 20,
    sent: 100,
    repeated: 1,
    pause: { ms: 209, by: 'client' },
    end: 'open',
  });
});
