import { describe, expect, it } from 'vitest';
import { finished } from '../http2/lanes';
import { PHOTOS } from '../http2/example';
import { PACKETS, quicExample } from './example';
import { BOTH, LOST, REPAIR, overQuic } from './lanes';
import { solve } from './model';
import { SETUPS, Server, firstByte } from './path';

describe('streams', () => {
  it('print the lesson’s example', () =>
    expect(quicExample()).toBe(
      [
        'two streams',
        'packet 1: 0 "sun"',
        'packet 3: 0 "set"',
        'packet 5: 4 "teapot"',
        'one row',
        'packet 1: 0 "sun"',
        'packet 5: 0 "teasetpot"',
      ].join('\n'),
    ));

  it('give every stream its whole text in any order of arrival', () => {
    const permute = <T>(list: T[]): T[][] =>
      list.length < 2
        ? [list]
        : list.flatMap((x, i) =>
            permute(list.filter((_, j) => j !== i)).map((rest) => [x, ...rest]),
          );
    for (const order of permute(PACKETS)) {
      const text = (stream: number) =>
        solve(order)
          .filter((d) => d.stream === stream)
          .map((d) => d.text)
          .join('');
      expect([text(0), text(4)]).toEqual(['sunset', 'teapot']);
    }
  });
});

describe('one lost packet', () => {
  it('delays only its own photo over QUIC', () => {
    const done = BOTH.map(({ packets }) =>
      ['photo 1', 'photo 2', 'photo 3'].map((name) => finished(packets, name)),
    );
    expect(done).toEqual([
      [13, 13, 13],
      [6, 13, 8],
    ]);
  });
  it('agrees with the receiver, whichever packet is lost', () => {
    // Give every photo its own stream, and let the lost piece come last.
    PHOTOS.forEach((_, lost) => {
      const count = new Map<string, number>();
      const pieces = PHOTOS.map((p, number) => {
        const offset = count.get(p.name) ?? 0;
        count.set(p.name, offset + 1);
        const stream = Number(p.name.at(-1));
        return { number, frames: [{ stream, offset, text: 'x' }] };
      });
      const usable = new Map<string, number>();
      for (const d of solve(
        [...pieces, { ...pieces[lost]!, number: 99 }],
        [lost],
      ))
        usable.set(`photo ${d.stream}`, d.packet === 99 ? lost + 50 : d.packet);
      const lanes = overQuic(PHOTOS, lost, 50);
      for (const [name, at] of usable) expect(finished(lanes, name)).toBe(at);
    });
    expect([LOST, REPAIR]).toEqual([1, 12]);
  });
});

describe('the path', () => {
  it('counts round trips to the first byte', () =>
    expect(SETUPS.map(firstByte)).toEqual([3, 2, 1]));

  it('finds a moved connection only by its ID', () => {
    const server = new Server();
    server.open('Wi-Fi', 7);
    expect(server.receiveTcp('Wi-Fi')).toBe('found');
    expect(server.receiveQuic('Wi-Fi', 7)).toBe('found');
    expect(server.receiveTcp('mobile')).toBe('not found');
    expect(server.receiveQuic('mobile', 8)).toBe('not found');
    expect(server.checked.has('mobile')).toBe(false);
    expect(server.receiveQuic('mobile', 7)).toBe('found, new address');
    server.answerToChallenge('mobile');
    expect(server.checked.has('mobile')).toBe(true);
    expect(server.receiveQuic('mobile', 7)).toBe('found');
  });
});
