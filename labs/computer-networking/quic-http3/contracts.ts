import { expect, it } from 'vitest';
import type { Delivery, Packet } from './model';

export function contracts(
  solve: (packets: Packet[], lost?: number[]) => Delivery[],
) {
  /** "1 | 0@0 abc | 4@3 de." is packet 1 with two frames; "." ends a stream. */
  const packet = (line: string): Packet => {
    const [number, ...frames] = line.split(' | ');
    return {
      number: Number(number),
      frames: frames.map((frame) => {
        const [, stream, offset, text, end] = frame.match(
          /^(\d+)@(-?\d+) ?([^.]*)(\.?)$/,
        )!;
        return {
          stream: Number(stream),
          offset: Number(offset),
          text: text!,
          end: end === '.',
        };
      }),
    };
  };
  const run = (lines: string[], lost?: number[]) =>
    solve(lines.map(packet), lost).map(
      (d) => `${d.packet}: ${d.stream} ${d.text}${d.end ? '.' : ''}`,
    );
  const refused = (...lines: string[]) =>
    expect(() => run(lines)).toThrow(RangeError);

  it('unseen case 1', () =>
    // One stream has a gap, and the other two go on.
    expect(
      run(
        [
          '1 | 0@0 ab',
          '2 | 4@0 kl',
          '3 | 8@0 xy',
          '4 | 0@2 cd',
          '5 | 4@2 mn.',
          '6 | 8@2 z.',
          '7 | 0@2 cd.',
        ],
        [4],
      ),
    ).toEqual([
      '1: 0 ab',
      '2: 4 kl',
      '3: 8 xy',
      '5: 4 mn.',
      '6: 8 z.',
      '7: 0 cd.',
    ]));
  it('unseen case 2', () =>
    // The lost packet carried two streams, so both of them wait.
    expect(
      run(
        [
          '10 | 0@0 one | 4@0 uno',
          '11 | 0@3 two | 4@3 dos',
          '12 | 8@0 eins.',
          '13 | 4@0 uno',
          '14 | 0@0 one',
        ],
        [10],
      ),
    ).toEqual(['12: 8 eins.', '13: 4 unodos', '14: 0 onetwo']));
  it('unseen case 3', () =>
    // Nothing is lost, but the packets overtake each other.
    expect(run(['3 | 0@4 ef.', '1 | 0@0 ab', '2 | 0@2 cd'])).toEqual([
      '1: 0 ab',
      '2: 0 cdef.',
    ]));
  it('unseen case 4', () =>
    // A repeat may be cut differently, and a packet may arrive twice.
    expect(
      run(['1 | 0@0 abc', '1 | 0@0 abc', '4 | 0@1 bcdef', '5 | 0@4 efg.']),
    ).toEqual(['1: 0 abc', '4: 0 def', '5: 0 g.']));
  it('unseen case 5', () =>
    // The end may come alone. It is told once, and only after all the text.
    expect(
      run(['1 | 0@0 hi', '2 | 0@2 .', '3 | 0@2 .', '4 | 4@0 .', '6 | 8@1 .']),
    ).toEqual(['1: 0 hi', '2: 0 .', '4: 4 .']));
  it('unseen case 6', () => {
    // The end of a stream is final.
    refused('1 | 0@0 abc.', '2 | 0@3 d');
    refused('1 | 0@0 abc.', '2 | 0@0 ab.');
    refused('1 | 0@5 xyz', '2 | 0@0 abc.');
    refused('1 | 0@7 .', '2 | 0@8 .');
  });
  it('unseen case 7', () => {
    // The same place cannot hold two different texts.
    refused('1 | 0@0 abc', '2 | 0@1 bx');
    refused('1 | 4@3 q', '2 | 4@3 r');
    refused('1 | 0@-1 a');
  });
  it('unseen case 8', () => {
    // A lost packet has no effect at all, not even a wrong one.
    expect(run(['1 | 0@0 a.', '2 | 0@0 b'], [2])).toEqual(['1: 0 a.']);
    expect(run(['1 | 0@0 a.', '2 | 4@9 z'], [1])).toEqual([]);
    expect(solve([])).toEqual([]);
  });
}
