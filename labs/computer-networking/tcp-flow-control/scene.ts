// The lesson's scene: a receive buffer fills up and drains, with the window as
// permits that the sender uses up. Every number is the tested model's.
import type { Ask, Deck, Frame, Scene } from '../../../src/lib/scene';
import { solve, type WindowEvent } from './model';

export const BUFFER = 4000;
export const SEGMENT = 1000;
/** Bytes that one cube stands for. */
export const CUBE = 500;
const COLS = BUFFER / CUBE;
export const events: WindowEvent[] = [
  { receive: SEGMENT },
  { receive: SEGMENT },
  { receive: SEGMENT },
  { receive: SEGMENT },
  { read: CUBE },
  { read: CUBE },
  { receive: SEGMENT },
  { read: 2500 },
];
const after = solve(BUFFER, SEGMENT, events);

const decks: Deck[] = [
  {
    id: 'permits',
    x: 0,
    y: 0,
    cols: COLS,
    label: 'Window: the sender may still send',
    tone: 'amber',
  },
  {
    id: 'buffer',
    x: 0,
    y: 3.2,
    cols: COLS,
    label: 'Receive buffer: arrived, not read',
    tone: 'teal',
  },
];

function frame(count: number, chapter: number, text: string, ask?: Ask): Frame {
  const { held, window } = after[count - 1] ?? { held: 0, window: BUFFER };
  const done = events.slice(0, count);
  const read = done.reduce((n, e) => n + ('read' in e ? e.read : 0), 0);
  const last = done.at(-1);
  const came = last && 'receive' in last ? last.receive / CUBE : 0;
  const before = after[count - 2]?.window ?? BUFFER;
  const cubes = held / CUBE;
  return {
    chapter,
    text,
    ask,
    decks,
    blocks: [
      ...Array.from({ length: window / CUBE }, (_, col) => ({
        id: `permit ${col}`,
        deck: 'permits',
        col,
        label: String(CUBE),
        tone: 'amber' as const,
        // Permits granted by this step.
        state: window > before ? ('active' as const) : undefined,
      })),
      // The oldest bytes are read first, and the rest move up.
      ...Array.from({ length: cubes }, (_, col) => ({
        id: `data ${read / CUBE + col}`,
        deck: 'buffer',
        col,
        label: String(read / CUBE + col + 1),
        tone: 'teal' as const,
        state: col >= cubes - came ? ('active' as const) : undefined,
      })),
    ],
    stats: { window, held },
  };
}

export const scene: Scene = {
  title: 'Permission to send',
  note: `The tested model of RFC 9293’s rules: a buffer of ${BUFFER.toLocaleString('en')} bytes, segments of ${SEGMENT.toLocaleString('en')}, and ${CUBE} bytes to a cube. The time a window needs to reach the sender is left out.`,
  chapters: ['Nobody reads', 'Small reads', 'A large read'],
  frames: [
    frame(
      0,
      0,
      'The buffer is empty, so the receiver has announced a window of 4,000 bytes. Each cube is permission for 500.',
    ),
    frame(
      1,
      0,
      'A segment of 1,000 bytes arrives. It uses up permission for 1,000 bytes and takes as much room.',
    ),
    frame(
      3,
      0,
      'Two more segments. The program has not read anything, so the window shrinks by exactly what arrives.',
    ),
    frame(
      4,
      0,
      'The buffer is full and the window is 0. The sender must stop. All it had sent found room.',
      {
        question: 'The program now reads 500 bytes. What is the next window?',
        options: ['0', '500', '4,000'],
        answer: '0',
        why: 'There is room for 500 bytes, but the receiver waits until a full segment fits.',
      },
    ),
    frame(
      5,
      1,
      '500 bytes are free, but the window stays at 0. The receiver does not offer room in crumbs.',
    ),
    frame(
      6,
      1,
      'After another 500 there is room for a whole segment. Now the window opens to 1,000.',
    ),
    frame(
      7,
      1,
      'The sender uses it at once, and everything is full again. From now on the program sets the pace.',
    ),
    frame(
      8,
      2,
      'The program reads 2,500 bytes, and the window covers all that is free, not only one segment.',
    ),
  ],
};
