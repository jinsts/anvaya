import { solve, type Packet } from './model';

/** Two files, "sunset" on stream 0 and "teapot" on stream 4. */
export const PACKETS: Packet[] = [
  { number: 1, frames: [{ stream: 0, offset: 0, text: 'sun' }] },
  { number: 2, frames: [{ stream: 4, offset: 0, text: 'tea' }] },
  { number: 3, frames: [{ stream: 0, offset: 3, text: 'set', end: true }] },
  { number: 4, frames: [{ stream: 4, offset: 3, text: 'pot', end: true }] },
  // Packet 2 was lost. Its text comes again in a packet with a new number.
  { number: 5, frames: [{ stream: 4, offset: 0, text: 'tea' }] },
];

/** The same text in one row, as TCP would see it. */
export const ONE_ROW: Packet[] = [0, 3, 6, 9, 3].map((offset, i) => ({
  number: i + 1,
  frames: [
    {
      stream: 0,
      offset,
      text: PACKETS[i]!.frames[0]!.text,
      end: offset === 9,
    },
  ],
}));

const show = (packets: Packet[]) =>
  solve(packets, [2])
    .map(({ packet, stream, text }) => `packet ${packet}: ${stream} "${text}"`)
    .join('\n');

export function quicExample(): string {
  return `two streams\n${show(PACKETS)}\none row\n${show(ONE_ROW)}`;
}
