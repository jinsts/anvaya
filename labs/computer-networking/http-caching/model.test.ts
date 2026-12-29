import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Chain } from './chain';
import { cachingExample, mean } from './example';
import { solve, type Response } from './model';
import { lines, statuses } from './recording';

const recorded = readFileSync(
  'labs/computer-networking/http-caching/caching.txt',
  'utf8',
);
const seen = (name: string) => statuses(lines(recorded, name));
/** The words of Cache-Status for a result of the model. */
const kind = (status: string) =>
  status === 'hit' ? 'hit' : status.endsWith('=304') ? '304' : '200';

describe('the recorded cache', () => {
  it('does the same as the model', () => {
    const list = [
      ...seen('prices, which may be used for 2 s'),
      ...seen('the prices change at the origin'),
    ];
    const response = { cacheControl: 'max-age=2', etag: true };
    const requests = [0, 0.1, 2.3, 2.4, 2.6, 4.8].map((at) => ({ at }));
    const results = solve(true, response, [2.5], requests);
    expect(
      list.map((r) => ({ result: kind(r.status), version: r.version })),
    ).toEqual(results);
    expect(results.map((r) => r.result).join(' ')).toBe(
      '200 hit 304 hit hit 200',
    );
  });

  it('drops its copy if the change passes through it', () =>
    expect(seen('a change that passes through the cache').at(-1)).toEqual({
      status: 'fwd=uri-miss',
      version: 3,
    }));

  it('keeps the languages apart, and never keeps a cart', () => {
    const page = 'a page that depends on the language';
    expect(seen(page).map((r) => r.status)).toEqual([
      'fwd=uri-miss',
      'fwd=vary-miss',
      'hit',
    ]);
    const cart = seen('a cart, which must not be stored');
    expect(cart.map((r) => r.status)).toEqual(['fwd=uri-miss', 'fwd=uri-miss']);
  });

  it('gets a 304 without a body', () => {
    const answer = lines(recorded, 'asking the origin with an ETag');
    expect(answer).toMatch(/^HTTP\/1.1 304 Not Modified/);
    expect(answer).not.toContain('version');
  });
});

describe('the models', () => {
  it('print the lesson’s example', () => {
    expect(cachingExample()).toBe(
      [
        '0 s: 200, version 1',
        '30 s: hit, version 1',
        '70 s: 304, version 1',
        '110 s: hit, version 1',
        '140 s: 200, version 2',
        '200 s: 304, version 2',
      ].join('\n'),
    );
    expect([mean(0.9, 10, 100), mean(0.95, 10, 100)]).toEqual([
      expect.closeTo(20),
      expect.closeTo(15),
    ]);
  });

  it('agree with each other if there is only the CDN', () => {
    const response: Response = {
      cacheControl: 'max-age=0, s-maxage=7',
      etag: true,
    };
    const chain = new Chain(response);
    const times = [0, 3, 6, 7, 9, 13, 14, 20, 30];
    const results = solve(
      true,
      response,
      [8],
      times.map((at) => ({ at })),
    );
    times.forEach((at, i) => {
      if (at === 9) chain.publish();
      const { from, version } = chain.visit('ann', at);
      expect([from === 'cdn', version]).toEqual([
        results[i]!.result === 'hit',
        results[i]!.version,
      ]);
    });
  });
});
