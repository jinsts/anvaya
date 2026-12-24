// The lesson's animated scene: one 32-bit value stored in both byte orders,
// then read back with the wrong one. Bytes and values come from the model.
import type { Block, Deck, Frame, Scene, Tone } from '../../../src/lib/scene';
import { bytesInOrder } from './example';

export const VALUE = 0x12345678;
const hex = (byte: number) => byte.toString(16).padStart(2, '0');
/** The value's bytes, most significant first, each with its own colour. */
const significant = bytesInOrder(VALUE, 4, 'big');
const tones: Tone[] = ['violet', 'blue', 'teal', 'amber'];
const decks = (memory: string): Deck[] => [
  {
    id: 'register',
    x: 0,
    y: 0,
    cols: 4,
    label: 'Register',
    names: ['high', '', '', 'low'],
    tone: 'blue',
  },
  {
    id: 'memory',
    x: 0,
    y: 2.4,
    cols: 4,
    label: memory,
    names: ['+0', '+1', '+2', '+3'],
    tone: 'teal',
  },
];
const byte = (
  i: number,
  deck: string,
  col: number,
  extra: Partial<Block> = {},
): Block => ({
  id: `${deck} ${i}`,
  deck,
  col,
  label: hex(significant[i]!),
  tone: tones[i],
  ...extra,
});
const register = significant.map((_, i) => byte(i, 'register', i));
const LABEL = { little: 'Memory, little-endian', big: 'Memory, big-endian' };
/** Where each byte of the value, most significant first, is stored. */
const places = (order: 'little' | 'big') => {
  const stored = bytesInOrder(VALUE, 4, order);
  return significant.map((b) => stored.indexOf(b));
};

const store = (order: 'little' | 'big', chapter: number): Frame[] => {
  const at = places(order);
  const sequence = [0, 1, 2, 3].map((address) => at.indexOf(address));
  const shown = (count: number) =>
    sequence.slice(0, count).map((i, k) =>
      byte(i, 'memory', at[i]!, {
        id: `${order} ${i}`,
        state: k === count - 1 ? 'active' : undefined,
      }),
    );
  const frame = (count: number, text: string): Frame => ({
    chapter,
    decks: decks(LABEL[order]),
    blocks: [...register, ...shown(count)],
    links: count
      ? [
          {
            id: 'store',
            from: `register ${sequence[count - 1]}`,
            to: `${order} ${sequence[count - 1]}`,
          },
        ]
      : [],
    text,
  });
  return order === 'little'
    ? [
        {
          ...frame(
            0,
            `A register holds 0x${VALUE.toString(16)}: four bytes, from high to low. Memory has one address per byte.`,
          ),
          ask: {
            question: 'Little-endian: which byte goes to the lowest address?',
            options: significant.map(hex),
            answer: hex(bytesInOrder(VALUE, 4, 'little')[0]!),
            why: 'The little end, the least significant byte, comes first.',
          },
        },
        ...[1, 2, 3, 4].map((n) =>
          frame(
            n,
            n === 1
              ? `Little-endian puts the least significant byte, ${hex(significant[sequence[0]!]!)}, at offset 0.`
              : n < 4
                ? `The next byte up, ${hex(significant[sequence[n - 1]!]!)}, goes to offset ${n - 1}.`
                : `The most significant byte goes last. Read by address, memory shows ${bytesInOrder(VALUE, 4, order).map(hex).join(' ')}.`,
          ),
        ),
      ]
    : [
        frame(
          1,
          `Big-endian starts from the other end: the most significant byte, ${hex(significant[0]!)}, goes to offset 0.`,
        ),
        frame(
          4,
          `The rest follow in the order you would write them: ${bytesInOrder(VALUE, 4, order).map(hex).join(' ')}. Network protocols use this order.`,
        ),
      ];
};

// A little-endian read of big-endian bytes: offset 0 becomes the low byte.
const big = places('big');
export const misread = big.reduce(
  (value, address, i) => value + significant[i]! * 2 ** (8 * address),
  0,
);
const misreadFrame = (read: number, text: string): Frame => ({
  chapter: 2,
  decks: decks('File bytes, big-endian'),
  blocks: [
    ...significant.map((_, i) =>
      byte(i, 'memory', big[i]!, { id: `big ${i}` }),
    ),
    ...big
      .map((address, i) => ({ address, i }))
      .filter(({ address }) => address < read)
      .map(({ address, i }) =>
        byte(i, 'register', 3 - address, {
          id: `read ${i}`,
          state: address === read - 1 ? 'active' : undefined,
        }),
      ),
  ],
  text,
});

export const scene: Scene = {
  title: 'Four bytes, two orders',
  note: 'Offsets are from the value’s first address. Each byte keeps its colour, so you can follow it.',
  chapters: ['Little-endian', 'Big-endian', 'The wrong order'],
  frames: [
    ...store('little', 0),
    ...store('big', 1),
    {
      ...misreadFrame(
        0,
        'A file holds the value in big-endian order. A little-endian program reads it without converting.',
      ),
    },
    misreadFrame(
      1,
      `It takes offset 0 as its least significant byte, so ${hex(significant[0]!)} lands at the low end.`,
    ),
    {
      ...misreadFrame(
        4,
        `The other three follow, reversed. The program now holds 0x${misread.toString(16)}, which is ${misread.toLocaleString('en-US')}, not ${VALUE.toLocaleString('en-US')}.`,
      ),
    },
  ],
};
