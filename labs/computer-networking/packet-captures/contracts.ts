import { expect, it } from 'vitest';
import type { Connection, Packet } from './model';

const CLIENT = '192.168.7.20:51000';
const SERVER = '203.0.113.9:443';
/** "12 c P. 1 300": at 12 ms, from the client, flags, first number, bytes. */
function read(text: string, client = CLIENT, server = SERVER): Packet[] {
  return text
    .trim()
    .split('\n')
    .map((line) => {
      const [at, side, flags, seq, length] = line.trim().split(/\s+/);
      const forth = side === 'c';
      return {
        at: Number(at),
        from: forth ? client : server,
        to: forth ? server : client,
        flags: flags!,
        seq: Number(seq),
        length: Number(length),
      };
    });
}
const base: Connection = {
  client: CLIENT,
  server: SERVER,
  connect: null,
  sent: 0,
  received: 0,
  repeated: 0,
  pause: null,
  end: 'open',
};
const OPEN = `0 c S 0 0
  35 s S. 0 0
  36 c . 1 0`;

export function contracts(solve: (packets: Packet[]) => Connection[]) {
  it('unseen case 1', () => {
    // An ACK does not end a pause, and the FINs of both sides close.
    const packets = read(`${OPEN}
      40 c P. 1 300
      75 s . 1 0
      240 s P. 1 900
      241 c . 301 0
      250 s F. 901 0
      251 c F. 301 0
      290 s . 902 0`);
    expect(solve(packets)).toEqual([
      {
        ...base,
        connect: 35,
        sent: 300,
        received: 900,
        pause: { ms: 200, by: 'server' },
        end: 'closed',
      },
    ]);
  });
  it('unseen case 2', () => {
    // Two connections of one client, mixed.
    const other = '192.168.7.20:51001';
    const packets = [
      ...read(`0 c S 0 0\n30 s S. 0 0\n31 c P. 1 10\n64 s P. 1 20`),
      ...read(`10 c S 0 0\n45 s S. 0 0\n46 c P. 1 70\n47 c P. 71 70`, other),
    ].sort((a, b) => a.at - b.at);
    expect(solve(packets)).toEqual([
      {
        ...base,
        connect: 30,
        sent: 10,
        received: 20,
        pause: { ms: 33, by: 'server' },
      },
      {
        ...base,
        client: other,
        connect: 35,
        sent: 140,
        pause: { ms: 35, by: 'server' },
      },
    ]);
  });
  it('unseen case 3', () => {
    // The first SYN and a part of the answer are sent again; a hole is filled.
    const packets = read(`0 c S 0 0
      1000 c S 0 0
      1040 s S. 0 0
      1041 c P. 1 50
      1090 s . 1 500
      1091 s . 1001 500
      1092 s . 501 500
      1300 s . 1001 500
      1301 s . 1401 200`);
    expect(solve(packets)).toEqual([
      {
        ...base,
        connect: 1040,
        sent: 50,
        received: 1600,
        repeated: 2,
        pause: { ms: 1000, by: 'client' },
      },
    ]);
  });
  it('unseen case 4', () => {
    // A reset in the middle, and one more packet that was still on its way.
    const reset = read(`${OPEN}
      37 c P. 1 80
      80 s . 1 1400
      81 c R. 81 0
      82 s . 1401 1400`);
    expect(solve(reset)[0]).toMatchObject({
      received: 2800,
      pause: { ms: 43, by: 'server' },
      end: 'client reset',
    });
    const server = read(`${OPEN}\n50 c P. 1 5\n90 s R 1 0`);
    expect(solve(server)[0]).toMatchObject({ end: 'server reset' });
  });
  it('unseen case 5', () => {
    expect(solve(read('0 c S 0 0\n20 s R. 0 0'))).toEqual([
      { ...base, pause: { ms: 20, by: 'server' }, end: 'refused' },
    ]);
    const silent = read('0 c S 0 0\n1000 c S 0 0\n3000 c S 0 0');
    expect(solve(silent)).toEqual([
      { ...base, repeated: 2, pause: { ms: 2000, by: 'client' } },
    ]);
  });
  it('unseen case 6', () => {
    // The capture began too late: in the middle, or after the SYN.
    expect(solve(read('5 s P. 7001 100\n8 c . 41 0\n9 s P. 7101 60'))).toEqual([
      {
        ...base,
        client: SERVER,
        server: CLIENT,
        sent: 160,
        pause: { ms: 4, by: 'client' },
      },
    ]);
    expect(solve(read('5 s S. 0 0\n6 c P. 1 9'))).toEqual([
      { ...base, sent: 9, pause: { ms: 1, by: 'client' } },
    ]);
  });
  it('unseen case 7', () => {
    // The same ports again, after the first connection has ended.
    const packets = read(`0 c S 0 0
      10 s S. 0 0
      20 c F. 1 0
      30 s F. 1 0
      31 c . 2 0
      500 c S 0 0
      515 s S. 0 0
      516 c R 1 0`);
    const both = solve(packets);
    expect(both.map((c) => [c.connect, c.end, c.pause!.ms])).toEqual([
      [10, 'closed', 10],
      [15, 'client reset', 15],
    ]);
    expect(both[0]!.repeated + both[1]!.repeated).toBe(0);
  });
  it('unseen case 8', () => {
    expect(() => solve(read('5 c S 0 0\n4 s S. 0 0'))).toThrow(RangeError);
    expect(() => solve(read('5 c P. 1 -1'))).toThrow(RangeError);
    expect(solve([])).toEqual([]);
    expect(solve(read('5 c . 1 0'))).toEqual([base]);
  });
}
