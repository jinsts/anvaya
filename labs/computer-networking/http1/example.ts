import { parse } from './model';
import { load, type File } from './timing';

/** What a server might read from one connection. */
export const BYTES = [
  'GET /logo.png HTTP/1.1',
  'Host: shop.test',
  '',
  'POST /orders HTTP/1.1',
  'Host: shop.test',
  'Content-Length: 11',
  '',
  'item=teapotPUT /stock HTTP/1.1',
  'Host: shop.test',
  'Transfer-Encoding: chunked',
  '',
  '5',
  'cups=',
  '2',
  '12',
  '0',
  '',
  'GET /repo',
].join('\r\n');

export function httpExample(): string {
  const { requests, rest } = parse(BYTES);
  return [
    ...requests.map(
      ({ method, target, body }) =>
        `${method} ${target} ${JSON.stringify(body)}`,
    ),
    `left over: ${JSON.stringify(rest)}`,
  ].join('\n');
}

/** The files of the lesson's page, and its distance to the server. */
export const FILES: File[] = [
  { name: 'logo', work: 10 },
  { name: 'offers', work: 200 },
  { name: 'photo 1', work: 10 },
  { name: 'photo 2', work: 10 },
  { name: 'photo 3', work: 10 },
  { name: 'photo 4', work: 10 },
];
export const ROUND_TRIP = 40;
export const LOADS = {
  fresh: load(FILES, 1, ROUND_TRIP, false),
  one: load(FILES, 1, ROUND_TRIP),
  six: load(FILES, 6, ROUND_TRIP),
};
export const done = (bars: { end: number }[]) =>
  Math.max(...bars.map((bar) => bar.end));
