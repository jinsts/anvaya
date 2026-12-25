import { createSocket } from 'node:dgram';
import { readFileSync } from 'node:fs';
import { once } from 'node:events';
import { connect, type AddressInfo } from 'node:net';
import { describe, expect, it } from 'vitest';
import { MESSAGES, READS, framingExample } from './example';
import { FrameReader, HEADER, cut, frame, solve, writeAll } from './model';
import { MODES, median, pieces, section, settled } from './recording';
import type { Exchange } from './recording';
import { relay } from './relay';

const here = (name: string) => new URL(name, import.meta.url);
const recorded = readFileSync(here('cuts.txt'), 'utf8');
const exchange = JSON.parse(
  readFileSync(here('exchange.json'), 'utf8'),
) as Exchange;
const text = (bytes: Uint8Array) => Buffer.from(bytes).toString();
const bytes = (string: string) => new Uint8Array(Buffer.from(string));
const join = (parts: Uint8Array[]) => new Uint8Array(Buffer.concat(parts));

describe('the recorded cuts', () => {
  const sizes = (name: Parameters<typeof pieces>[1]) =>
    pieces(recorded, name).map((p) => p.bytes);
  const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);

  it('carries the same bytes in differently sized pieces', () => {
    const [writes, segments, reads] = [
      sizes('writes'),
      sizes('segments'),
      sizes('reads'),
    ];
    expect(sum(segments)).toBe(sum(writes));
    expect(sum(reads)).toBe(sum(writes));
    expect([writes.length, segments.length, reads.length]).toEqual([4, 2, 3]);
    // The first message in a segment of its own, the others in one.
    expect(segments).toEqual([writes[0], sum(writes.slice(1))]);
  });

  it('parses a message sent alone, and none of the later reads', () => {
    expect(section(recorded, 'reads')[0]).toBe('read 20: parses');
    expect(pieces(recorded, 'reads').map((p) => p.parses)).toEqual([
      false,
      false,
      false,
    ]);
  });

  it('keeps every datagram whole', () => {
    expect(sizes('datagrams')).toEqual(sizes('writes'));
    expect(pieces(recorded, 'datagrams').every((p) => p.parses)).toBe(true);
  });

  it('takes only a part of a large write', () => {
    const [first, second] = section(recorded, 'short write');
    const taken = Number(first!.match(/^offered 1000000, taken (\d+)$/)![1]);
    expect(taken).toBeGreaterThan(0);
    expect(taken).toBeLessThan(1_000_000);
    expect(second).toBe('offered 1000000, EAGAIN');
  });
});

describe('the reader', () => {
  const stream = join(MESSAGES.map((m) => frame(bytes(m))));

  it('prints the lesson’s output', () => {
    expect(framingExample()).toBe(
      [
        'read 6: [], held 6',
        'read 10: ["tea"], held 9',
        'read 4: ["no milk"], held 2',
        'read 8: ["thanks"], held 0',
      ].join('\n'),
    );
    expect(READS.length).toBe(3);
  });

  it('returns the same messages for every way to cut the stream in three', () => {
    for (let a = 0; a <= stream.length; a++)
      for (let b = a; b <= stream.length; b++) {
        const reader = new FrameReader(100);
        const parts = [
          stream.subarray(0, a),
          stream.subarray(a, b),
          stream.subarray(b),
        ];
        expect(parts.flatMap((p) => reader.push(p)).map(text)).toEqual(
          MESSAGES,
        );
        expect(() => reader.end()).not.toThrow();
      }
  });

  it('reports a stream that ends inside a message', () => {
    const reader = new FrameReader(100);
    reader.push(stream.subarray(0, stream.length - 1));
    expect(() => reader.end()).toThrow('inside a message');
  });

  it('does not change or keep the caller’s chunk', () => {
    const chunk = Uint8Array.from([0, 0, 0, 2, 7]);
    const reader = new FrameReader(100);
    reader.push(chunk);
    chunk.fill(9);
    expect(reader.push(Uint8Array.from([8]))).toEqual([
      Uint8Array.from([7, 8]),
    ]);
  });

  it('gives the answers of practice card 01', () => {
    const reader = new FrameReader(100);
    const chunks = [
      [0, 0, 0],
      [2, 79, 75, 0],
      [0, 0, 1, 33, 0, 0],
    ];
    expect(
      chunks.map((c) => {
        const messages = reader.push(Uint8Array.from(c)).map(text);
        return [messages, reader.held.length];
      }),
    ).toEqual([
      [[], 3],
      [['OK'], 1],
      [['!'], 2],
    ]);
  });
});

describe('the pitfalls', () => {
  it('damages a character that is cut, but not a whole message', () => {
    const word = bytes('café');
    expect(word.length).toBe(5);
    const halves = cut(word, [4]);
    expect(halves.map(text).join('')).toBe('caf\uFFFD\uFFFD');
    const reader = new FrameReader(100);
    const whole = cut(frame(word), [HEADER + 4]).flatMap((c) => reader.push(c));
    expect(whole.map(text)).toEqual(['café']);
  });

  it('misreads the next length after an unfinished write', () => {
    // 5 of the first frame's 7 bytes were taken, and the rest was forgotten.
    const damaged = join([
      frame(bytes('tea')).subarray(0, 5),
      frame(bytes('no milk')),
    ]);
    const reader = new FrameReader(500_000);
    expect(reader.push(damaged)).toEqual([Uint8Array.from([116, 0, 0])]);
    const length = new DataView(reader.held.slice().buffer).getUint32(0);
    expect(length).toBe(487_023);
    expect(() => new FrameReader(100).push(damaged)).toThrow(RangeError);
  });

  it('sends everything when a socket takes a little at a time', () => {
    const taken: number[] = [];
    let calls = 0;
    writeAll((offered) => {
      const n = Math.min(offered.length, (calls++ % 3) + 1);
      taken.push(...offered.subarray(0, n));
      return n;
    }, bytes('no milk'));
    expect(text(Uint8Array.from(taken))).toBe('no milk');
    expect(calls).toBe(4);
  });
});

describe('the exchanges', () => {
  it('waits for a delayed ACK only with two writes and Nagle', () => {
    const [two, nodelay, one] = MODES.map((mode) => settled(exchange, mode));
    // The first request of a connection is the exception.
    for (const run of exchange.runs) expect(run.times[0]).toBeLessThan(10);
    // Every answer waited, and no other one did.
    expect(two!.length).toBe(60);
    expect(two![0]).toBeGreaterThanOrEqual(39);
    expect(median(two!)).toBeLessThan(50);
    expect(nodelay!.at(-1)).toBeLessThan(39);
    expect(one!.at(-1)).toBeLessThan(39);
    expect(median(nodelay!)).toBeLessThan(1);
    expect(median(one!)).toBeLessThan(1);
  });

  it('sends the message only after the ACK of the length', () => {
    const [length, ack, message] = exchange.packets;
    expect(length).toEqual({ us: 0, from: 'client', bytes: HEADER });
    expect(ack).toMatchObject({ from: 'server', bytes: 0 });
    expect(ack!.us).toBeGreaterThan(39_000);
    expect(message).toMatchObject({ from: 'client', bytes: 111 });
    expect(message!.us - ack!.us).toBeLessThan(1000);
    expect(exchange.packets.at(-1)).toMatchObject({
      from: 'server',
      bytes: HEADER + 111,
    });
  });
});

describe('the relay on this machine', () => {
  const messages = ['', 'tea', 'x'.repeat(3000), 'café'];
  const stream = join(messages.map((m) => frame(bytes(m))));

  /** Sends the chunks, and ends once `answer` bytes have come back. */
  async function talk(chunks: Uint8Array[], answer: number, then?: Uint8Array) {
    const server = relay(5000).listen(0, '127.0.0.1');
    await once(server, 'listening');
    const { port } = server.address() as AddressInfo;
    const socket = connect({ port, host: '127.0.0.1', noDelay: true });
    const got: Uint8Array[] = [];
    socket.on('data', (chunk: Buffer) => {
      got.push(chunk);
      if (got.reduce((n, c) => n + c.length, 0) < answer) return;
      if (then) socket.write(then);
      else socket.end();
    });
    socket.on('error', () => {});
    const closed = once(socket, 'close');
    for (const chunk of chunks) {
      socket.write(chunk);
      // Gives the relay time to read this chunk by itself.
      await new Promise((done) => setTimeout(done, 2));
    }
    await closed;
    server.close();
    return got;
  }

  it('echoes the same messages however the stream is cut', async () => {
    const answers = await Promise.all(
      [[], [1, 2, 3, 5, 700], [2, 4, 7, 3004, 6]].map((sizes) =>
        talk(cut(stream, sizes), stream.length),
      ),
    );
    for (const got of answers) {
      const reader = new FrameReader(5000);
      expect(got.flatMap((c) => reader.push(c)).map(text)).toEqual(messages);
    }
  });

  it('closes the connection after a length over its limit', async () => {
    // Sent only after the first answer: together, they could be one read.
    const tea = frame(bytes('tea'));
    const got = await talk([tea], tea.length, Uint8Array.from([0, 0, 19, 137]));
    expect(text(join(got)).slice(HEADER)).toBe('tea');
  });

  it('gets one datagram for each send', async () => {
    const socket = createSocket('udp4').bind(0, '127.0.0.1');
    await once(socket, 'listening');
    const got: string[] = [];
    const all = new Promise<void>((done) =>
      socket.on('message', (m) => got.push(m.toString()) === 3 && done()),
    );
    for (const m of MESSAGES)
      socket.send(m, socket.address().port, '127.0.0.1');
    await all;
    socket.close();
    expect(got.sort()).toEqual([...MESSAGES].sort());
  });
});

it('agrees with solve for the lesson’s stream', () => {
  const stream = join(MESSAGES.map((m) => frame(bytes(m))));
  const chunks = cut(stream, READS).map((c) => [...c]);
  expect(
    solve(chunks, 100).messages.map((m) => text(Uint8Array.from(m))),
  ).toEqual(MESSAGES);
});
