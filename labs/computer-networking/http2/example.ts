import { overTcp, send, type Work } from './lanes';
import { solve, type Frame } from './model';

/** The offers are slow, and one photo is no longer wanted. */
export const FRAMES: Frame[] = [
  { from: 'client', stream: 1, type: 'HEADERS', text: '/offers' },
  { from: 'client', stream: 3, type: 'HEADERS', text: '/photo1' },
  { from: 'client', stream: 5, type: 'HEADERS', text: '/photo2' },
  { from: 'server', stream: 3, type: 'HEADERS', text: '200' },
  { from: 'server', stream: 5, type: 'HEADERS', text: '200' },
  { from: 'server', stream: 3, type: 'DATA', text: 'sun' },
  { from: 'server', stream: 5, type: 'DATA', text: 'sna' },
  { from: 'client', stream: 5, type: 'RST_STREAM' },
  { from: 'server', stream: 3, type: 'DATA', text: 'set', end: true },
  { from: 'server', stream: 5, type: 'DATA', text: 'il', end: true },
  { from: 'server', stream: 1, type: 'HEADERS', text: '200' },
  { from: 'server', stream: 1, type: 'DATA', text: 'tea -10%', end: true },
];

export function http2Example(): string {
  return solve(FRAMES)
    .map(
      ({ stream, path, status, body, state }) =>
        `${stream} ${path}: ${state}, ${status} ${JSON.stringify(body)}`,
    )
    .join('\n');
}

/** The start page of the shop, now with the packets of each answer. */
export const PAGE: Work[] = [
  { name: 'offers', ready: 8, packets: 4 },
  { name: 'photo 1', ready: 0, packets: 3 },
  { name: 'photo 2', ready: 0, packets: 3 },
  { name: 'photo 3', ready: 0, packets: 3 },
];
export const IN_ORDER = send(PAGE, 'in order');
export const IN_TURN = send(PAGE, 'in turn');

/** The three photos alone, and the loss of the second packet. */
export const PHOTOS = send(PAGE.slice(1), 'in turn');
export const LOST = 1;
export const REPAIR = 6;
export const DELIVERED = overTcp(PHOTOS, LOST, REPAIR);
