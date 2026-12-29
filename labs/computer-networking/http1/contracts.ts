import { expect, it } from 'vitest';
import type { Parsed } from './model';

/** Node's own parser was given the same bytes, except in case 8. */
export function contracts(solve: (bytes: string) => Parsed) {
  const bytes = (...lines: string[]) => lines.join('\r\n');
  const short = (text: string) => {
    const { requests, rest } = solve(text);
    return [...requests.map((r) => `${r.method} ${r.target} ${r.body}`), rest];
  };

  it('unseen case 1', () => {
    // Two requests in one piece, and the first bytes of a third.
    const text = bytes(
      'PUT /tea HTTP/1.1',
      'Host: a.test',
      'Content-Length: 4',
      '',
      'mintDELETE /cups/3 HTTP/1.1',
      'Host: a.test',
      '',
      'G',
    );
    expect(short(text)).toEqual(['PUT /tea mint', 'DELETE /cups/3 ', 'G']);
  });
  it('unseen case 2', () => {
    // Sizes are hexadecimal, with extensions behind them and a field at the end.
    const text = bytes(
      'POST /log HTTP/1.1',
      'Host: a.test',
      'Transfer-Encoding: chunked',
      '',
      'B;sum=9',
      'hello world',
      '01 ;x="y"',
      '!',
      '0',
      'Checksum: 77',
      '',
      '',
    );
    expect(short(text)).toEqual(['POST /log hello world!', '']);
  });
  it('unseen case 3', () => {
    // A body may contain anything, also what looks like a request.
    const inner = bytes('GET /admin HTTP/1.1', 'Host: a.test', '', '');
    const text = bytes(
      'POST /notes HTTP/1.1',
      'Host: a.test',
      `Content-Length: ${inner.length}`,
      '',
      inner,
    );
    expect(short(text)).toEqual([`POST /notes ${inner}`, '']);
  });
  it('unseen case 4', () => {
    // As long as something is missing, the whole request stays in the rest.
    const sized = bytes(
      'POST /n HTTP/1.1',
      'Host: a.test',
      'Content-Length: 6',
      '',
      '12345',
    );
    expect(solve(sized)).toEqual({ requests: [], rest: sized });
    expect(short(sized + '6')).toEqual(['POST /n 123456', '']);
    const chunked = bytes(
      'POST /n HTTP/1.1',
      'Host: a.test',
      'Transfer-Encoding: chunked',
      '',
      '2',
      'ab',
      '0',
      '',
    );
    expect(solve(chunked)).toEqual({ requests: [], rest: chunked });
    expect(short(`${chunked}\r\n`)).toEqual(['POST /n ab', '']);
  });
  it('unseen case 5', () =>
    // Names in any case, values with colons and spaces, and a name twice.
    expect(
      solve(
        bytes(
          'GET /x?y=1 HTTP/1.1',
          'HOST:a.test:8080',
          'Accept:   text/html ',
          'X-Empty:',
          'accept: a:b',
          '',
          '',
        ),
      ).requests[0],
    ).toEqual({
      method: 'GET',
      target: '/x?y=1',
      headers: [
        ['host', 'a.test:8080'],
        ['accept', 'text/html'],
        ['x-empty', ''],
        ['accept', 'a:b'],
      ],
      body: '',
      keep: true,
    }));
  it('unseen case 6', () => {
    // After the last request, nothing is read as a request any more.
    const last = bytes(
      'GET /bye HTTP/1.1',
      'Host: a.test',
      'Connection: x-debug, Close',
      '',
      '',
    );
    const { requests, rest } = solve(`${last}GET /more HTTP/1.1\r\n`);
    expect(requests.map((r) => [r.target, r.keep])).toEqual([['/bye', false]]);
    expect(rest).toBe('GET /more HTTP/1.1\r\n');
  });
  it('unseen case 7', () => {
    // If two readers could disagree about the end, the request is refused.
    const post =
      (fields: string[], body = '0\r\n\r\n') =>
      () =>
        solve(bytes('POST /a HTTP/1.1', 'Host: a.test', ...fields, '', body));
    const chunked = 'Transfer-Encoding: chunked';
    expect(post([chunked, 'Content-Length: 5'])).toThrow(SyntaxError);
    expect(post(['Content-Length: 5', 'Content-Length: 3'])).toThrow(
      SyntaxError,
    );
    expect(post(['Transfer-Encoding: gzip'])).toThrow(SyntaxError);
    expect(post(['Content-Length: +5'])).toThrow(SyntaxError);
    expect(post([chunked], '0x1\r\na\r\n0\r\n\r\n')).toThrow(SyntaxError);
    expect(post([chunked], '1\r\nab\r\n0\r\n\r\n')).toThrow(SyntaxError);
    expect(post([chunked])().requests).toHaveLength(1);
  });
  it('unseen case 8', () => {
    // Malformed heads.
    const head =
      (...lines: string[]) =>
      () =>
        solve(bytes(...lines, '', ''));
    expect(head('GET /a HTTP/1.1', 'Host : a.test')).toThrow(SyntaxError);
    expect(head('GET /a HTTP/1.1', 'Accept: */*')).toThrow(SyntaxError);
    expect(head('GET /a HTTP/1.1', 'Host: a', 'host: b')).toThrow(SyntaxError);
    expect(head('GET /a', 'Host: a.test')).toThrow(SyntaxError);
    expect(head('GET /a b HTTP/1.1', 'Host: a.test')).toThrow(SyntaxError);
    expect(head('GET /a HTTP/1.1', 'Host: a.test', 'nothing')).toThrow(
      SyntaxError,
    );
    expect(solve('')).toEqual({ requests: [], rest: '' });
  });
}
