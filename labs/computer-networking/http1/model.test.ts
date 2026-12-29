import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FILES, LOADS, ROUND_TRIP, done, httpExample } from './example';
import { parse } from './model';
import { section } from './recording';
import { Shop, load, send } from './timing';

const recorded = readFileSync(
  'labs/computer-networking/http1/http.txt',
  'utf8',
);

describe('the recorded messages', () => {
  it('include a request that the parser reads', () => {
    const lines = section(recorded, 'one request')
      .filter((line) => line.startsWith('>'))
      .map((line) => line.slice(2));
    const { requests, rest } = parse(`${lines.join('\r\n')}\r\n`);
    expect(rest).toBe('');
    expect(requests[0]).toMatchObject({ method: 'GET', target: '/logo' });
    expect(requests[0]!.headers[0]).toEqual(['host', 'shop.test']);
  });

  it('include a body in chunks', () => {
    // A request with the same fields and body as the recorded answer.
    const answer = section(recorded, 'a body in chunks')
      .map((line) => line.replace('\\r\\n', '\r\n'))
      .join('');
    const body = answer.slice(answer.indexOf('\r\n') + 2);
    const text = `POST /x HTTP/1.1\r\nHost: shop.test\r\n${body}`;
    expect(parse(text).requests[0]!.body).toBe('cups=12');
  });

  it('show one connection for one command, and three for three', () => {
    const connections = (name: string) =>
      section(recorded, name).map((line) => line.split(':')[0]);
    expect(new Set(connections('one command for three files')).size).toBe(1);
    expect(new Set(connections('three commands')).size).toBe(3);
  });

  it('come back in the order of the requests', () => {
    const log = section(recorded, 'a fast request behind a slow one');
    expect(log.slice(2)).toEqual(['ready: /fast', 'ready: /slow']);
    const answers = section(recorded, 'the answers to both');
    expect(answers.filter((l) => !l.startsWith('HTTP'))).toEqual([
      'slow',
      'fast',
    ]);
  });

  it('are refused if the length is ambiguous', () => {
    expect(section(recorded, 'two lengths for one body')).toEqual([
      'HTTP/1.1 400 Bad Request\\r\\n',
    ]);
  });
});

describe('an order whose answer is lost', () => {
  const orders = (method: 'POST' | 'PUT') =>
    section(recorded, `one command to ${method} an order`).at(-1);

  it('is stored twice with POST and once with PUT', () => {
    const shop = new Shop();
    expect(send(shop, 'POST', undefined, 'answer')).toBeNull();
    expect(send(shop, 'POST')).toBe(201);
    expect(orders('POST')).toBe(`orders: ${shop.orders.join(' ')}`);
    expect(send(shop, 'PUT', 7, 'answer')).toBeNull();
    expect(send(shop, 'PUT', 7)).toBe(204);
    expect(orders('PUT')).toBe(`orders: ${shop.orders.join(' ')}`);
  });

  it('looks to the client like a request that never arrived', () => {
    const shop = new Shop();
    expect(send(shop, 'POST', undefined, 'request')).toBeNull();
    expect(shop.orders).toEqual([]);
  });

  it('was refused in early data and accepted later', () => {
    expect(section(recorded, 'in early data')).toEqual([
      expect.stringMatching(/^Server accepted \d+ bytes of TLS early data$/),
      '200',
      '425',
    ]);
    expect(section(recorded, 'without early data')).toEqual(['200']);
  });
});

describe('a page with six files', () => {
  it('prints the lesson’s example', () =>
    expect(httpExample()).toBe(
      [
        'GET /logo.png ""',
        'POST /orders "item=teapot"',
        'PUT /stock "cups=12"',
        'left over: "GET /repo"',
      ].join('\n'),
    ));

  it('waits for the slow file only on the same connection', () => {
    expect(done(LOADS.fresh)).toBe(730);
    expect(done(LOADS.one)).toBe(530);
    expect(done(LOADS.six)).toBe(280);
    expect(LOADS.one.map((b) => b.end)).toEqual([90, 330, 380, 430, 480, 530]);
    expect(LOADS.six.filter((b) => b.end === 90)).toHaveLength(5);
    // A round trip for each handshake that is saved.
    expect(done(LOADS.fresh) - done(LOADS.one)).toBe(5 * ROUND_TRIP);
  });

  it('never uses a connection for two files at once', () => {
    for (let n = 1; n <= 7; n++) {
      const bars = load(FILES, n, ROUND_TRIP);
      for (const [i, a] of bars.entries())
        for (const b of bars.slice(i + 1))
          if (a.connection === b.connection)
            expect(b.start).toBeGreaterThanOrEqual(a.end);
    }
  });
});
