import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  IN_ORDER,
  IN_TURN,
  PAGE,
  PHOTOS,
  REPAIR,
  http2Example,
} from './example';
import { finished, overTcp, send } from './lanes';
import { solve, type Frame } from './model';
import { frames, section } from './recording';

const recorded = readFileSync(
  'labs/computer-networking/http2/http2.txt',
  'utf8',
);

describe('the recorded connection', () => {
  it('was agreed on in the TLS handshake', () =>
    expect(section(recorded, 'what both sides agree on')).toEqual([
      'ALPN: curl offers h2,http/1.1',
      'ALPN: server accepted h2',
      'using HTTP/2',
      expect.stringContaining('[1] OPENED stream'),
    ]));

  it('is one for HTTP/2 and three for HTTP/1.1', () => {
    expect(section(recorded, 'three files at once with HTTP/1.1')).toEqual([
      'connections: 3',
    ]);
    const lines = section(recorded, 'three files at once with HTTP/2');
    expect(new Set(lines.map((l) => l.split(',')[0])).size).toBe(1);
    expect(lines.map((l) => l.match(/stream (\d+)/)![1])).toEqual([
      '1',
      '3',
      '5',
    ]);
  });

  it('has frames that the model puts together', () => {
    const list = frames(recorded);
    const requests = [1, 3, 5, 7].map((stream): Frame => ({
      from: 'client',
      stream,
      type: 'HEADERS',
      text: `/${stream}`,
    }));
    const answers = solve([
      ...requests,
      ...list.map(({ stream, type, length, end }): Frame => ({
        from: 'server',
        stream,
        type,
        text: type === 'HEADERS' ? '200' : 'x'.repeat(length),
        end,
      })),
    ]);
    expect(answers.map((a) => [a.body.length, a.state])).toEqual([
      [1200, 'complete'],
      [3600, 'complete'],
      [3600, 'complete'],
      [3600, 'complete'],
    ]);
    // The slow answer was asked for first and came last.
    expect(list.at(-1)!.stream).toBe(1);
  });

  it('repeats header fields in a few bytes', () => {
    const lengths = frames(recorded)
      .filter((f) => f.type === 'HEADERS')
      .map((f) => f.length);
    expect(lengths[0]).toBeGreaterThan(20);
    expect(Math.max(...lengths.slice(1))).toBeLessThan(10);
  });
});

describe('the models', () => {
  it('print the lesson’s example', () =>
    expect(http2Example()).toBe(
      [
        '1 /offers: complete, 200 "tea -10%"',
        '3 /photo1: complete, 200 "sunset"',
        '5 /photo2: cancelled, 200 "sna"',
      ].join('\n'),
    ));

  it('send the same packets in either order, one in each slot', () => {
    for (const packets of [IN_ORDER, IN_TURN]) {
      expect(new Set(packets.map((p) => p.slot)).size).toBe(packets.length);
      for (const work of PAGE) {
        const own = packets.filter((p) => p.name === work.name);
        expect(own).toHaveLength(work.packets);
        expect(own[0]!.slot).toBeGreaterThanOrEqual(work.ready);
      }
    }
    expect(IN_ORDER.at(-1)!.slot).toBe(20);
    expect(IN_TURN.at(-1)!.slot).toBe(12);
  });

  it('hold everything behind a lost packet', () => {
    const none = overTcp(PHOTOS, null, REPAIR);
    expect(none.every((p) => p.usable === p.slot)).toBe(true);
    PHOTOS.forEach((_, lost) => {
      const usable = overTcp(PHOTOS, lost, REPAIR).map((p) => p.usable);
      expect(usable).toEqual([...usable].sort((a, b) => a - b));
      expect(usable[lost]).toBe(PHOTOS[lost]!.slot + REPAIR);
    });
    const hit = overTcp(PHOTOS, 1, REPAIR);
    expect(finished(hit, 'photo 1')).toBe(7);
    expect(finished(none, 'photo 1')).toBe(6);
  });

  it('refuse nothing that is merely slow', () =>
    expect(send([{ name: 'a', ready: 3, packets: 1 }], 'in turn')).toEqual([
      { name: 'a', slot: 3 },
    ]));
});
