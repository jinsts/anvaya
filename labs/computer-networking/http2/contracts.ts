import { expect, it } from 'vitest';
import type { Answer, Frame } from './model';

/** Node's HTTP/2 client was given the same kinds of frames. */
export function contracts(solve: (frames: Frame[]) => Answer[]) {
  /** "c3 HEADERS /a", "s3 DATA text", with " |end" for the end of a stream. */
  const frame = (line: string): Frame => {
    const end = line.endsWith(' |end');
    const [who, type, ...text] = line.replace(/ \|end$/, '').split(' ');
    return {
      from: who![0] === 'c' ? 'client' : 'server',
      stream: Number(who!.slice(1)),
      type: type as Frame['type'],
      text: text.join(' '),
      end,
    };
  };
  const run = (...lines: string[]) =>
    solve(lines.map(frame)).map((a) =>
      [a.stream, a.path, a.status, a.body, a.state].join(' '),
    );
  const refused = (...lines: string[]) =>
    expect(() => run(...lines)).toThrow(RangeError);

  it('unseen case 1', () =>
    // Two answers in turns, and the second one is ready first.
    expect(
      run(
        'c1 HEADERS /news',
        'c3 HEADERS /map',
        's1 HEADERS 200',
        's3 HEADERS 200',
        's1 DATA ab',
        's3 DATA 12',
        's1 DATA cd',
        's3 DATA 34 |end',
        's1 DATA ef |end',
      ),
    ).toEqual(['1 /news 200 abcdef complete', '3 /map 200 1234 complete']));
  it('unseen case 2', () =>
    // The server gives up one stream. The others go on.
    expect(
      run(
        'c1 HEADERS /big',
        'c3 HEADERS /ok',
        's1 HEADERS 200',
        's1 DATA half',
        's3 HEADERS 200',
        's1 RST_STREAM',
        's3 DATA fine |end',
      ),
    ).toEqual(['1 /big 200 half reset', '3 /ok 200 fine complete']));
  it('unseen case 3', () =>
    // After a cancellation, frames may still arrive that were on the way.
    expect(
      run(
        'c1 HEADERS /film',
        's1 HEADERS 200',
        's1 DATA one',
        'c1 RST_STREAM',
        's1 DATA two',
        'c3 HEADERS /menu',
        's1 DATA three |end',
        's1 RST_STREAM',
        's3 HEADERS 404 |end',
      ),
    ).toEqual(['1 /film 200 one cancelled', '3 /menu 404  complete']));
  it('unseen case 4', () => {
    // Nothing may follow the end of a stream, whoever ended it.
    const ended = ['c1 HEADERS /a', 's1 HEADERS 200', 's1 DATA x |end'];
    refused(...ended, 's1 DATA y');
    refused(...ended, 's1 RST_STREAM');
    refused('c1 HEADERS /a', 's1 RST_STREAM', 's1 HEADERS 200');
    // A cancellation that comes too late changes nothing.
    expect(run(...ended, 'c1 RST_STREAM')).toEqual(['1 /a 200 x complete']);
  });
  it('unseen case 5', () => {
    // Stream numbers of a client are odd and go up. They may skip some.
    refused('c2 HEADERS /a');
    refused('c5 HEADERS /a', 'c3 HEADERS /b');
    refused('c3 HEADERS /a', 'c3 HEADERS /b');
    expect(run('c3 HEADERS /a', 'c9 HEADERS /b')).toEqual([
      '3 /a   open',
      '9 /b   open',
    ]);
  });
  it('unseen case 6', () => {
    // Frames for a stream that nobody has opened.
    refused('s1 HEADERS 200');
    refused('c1 HEADERS /a', 's3 DATA x');
    refused('c1 HEADERS /a', 'c3 RST_STREAM');
  });
  it('unseen case 7', () => {
    // Fields may follow a body, but they are not a second answer.
    expect(
      run(
        'c1 HEADERS /sum',
        's1 HEADERS 200',
        's1 DATA 42',
        's1 HEADERS checksum |end',
      ),
    ).toEqual(['1 /sum 200 42 complete']);
    refused('c1 HEADERS /sum', 's1 HEADERS 200', 's1 HEADERS 404');
  });
  it('unseen case 8', () => {
    // A body needs a status first. An empty piece may end the stream.
    refused('c1 HEADERS /a', 's1 DATA x');
    refused('c1 HEADERS /a', 'c1 DATA x');
    expect(
      run('c1 HEADERS /a', 's1 HEADERS 200', 's1 DATA ', 's1 DATA  |end'),
    ).toEqual(['1 /a 200  complete']);
    expect(solve([])).toEqual([]);
  });
}
