// The lesson's second scene: halving a /24 until 50 hosts no longer fit. Every
// block and count comes from the tested model.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import {
  blockSize,
  formatAddress,
  formatCidr,
  longestPrefixFor,
  parseCidr,
  split,
  subnet,
} from './model';

export const BLOCK = parseCidr('10.20.64.0/24');
export const NEEDED = 50;
/** Each cube stands for this many addresses, the size of a /27. */
export const CUBE = 32;
const CUBES = Number(blockSize(BLOCK)) / CUBE;
const TONES = ['blue', 'teal', 'violet', 'amber'] as const;
export const at = (prefix: number) => split(BLOCK, prefix).map(subnet);
const start = (address: bigint) => Number(address & 255n);

function frame(
  chapter: number,
  prefix: number,
  text: string,
  look: { chosen?: number; ask?: Frame['ask'] } = {},
): Frame {
  const blocks = at(prefix);
  const each = CUBES / blocks.length;
  // Cut blocks move apart along the row.
  const gap = blocks.length > 1 ? Math.min(0.6, 2.4 / (blocks.length - 1)) : 0;
  const decks: Deck[] = blocks.map((s, i) => ({
    id: `block ${start(s.network.value)}`,
    x: i * (each + gap) - ((blocks.length - 1) * gap) / 2,
    y: 0,
    cols: each,
    names: Array.from({ length: each }, (_, k) =>
      String(start(s.network.value) + k * CUBE),
    ),
    tone: look.chosen === i ? 'green' : undefined,
  }));
  return {
    chapter,
    text,
    ask: look.ask,
    decks,
    blocks: decks.flatMap((deck, i) =>
      Array.from({ length: each }, (_, col): Block => ({
        id: `addresses ${i * each + col}`,
        deck: deck.id,
        col,
        label: String(CUBE),
        tone: TONES[i % TONES.length],
        state:
          look.chosen === undefined
            ? undefined
            : look.chosen === i
              ? 'active'
              : 'muted',
      })),
    ),
    stats: {
      prefix: `/${prefix}`,
      subnets: blocks.length,
      'hosts in each': Number(blocks[0]!.hosts),
    },
  };
}

export const best = longestPrefixFor(NEEDED);
const third = at(best)[2]!;
export const scene: Scene = {
  title: 'Room for 50 hosts',
  note: `The tested model. Each cube is ${CUBE} addresses of ${formatCidr(BLOCK)}, named by the last number of the first one. Two addresses of every subnet are not for hosts.`,
  chapters: ['Halve it', 'Too far', 'The third one'],
  frames: [
    frame(
      0,
      24,
      'The whole block: 256 addresses, 254 of them for hosts. Far more than 50.',
    ),
    frame(0, 25, 'One more prefix bit makes two halves with 126 hosts each.'),
    frame(
      0,
      26,
      'Another bit makes four quarters. Each has room for 62 hosts.',
      {
        ask: {
          question: 'Can we halve once more and still fit 50 hosts?',
          options: ['Yes', 'No'],
          answer: 'No',
          why: 'A half of 64 is 32 addresses, and two of those are not for hosts.',
        },
      },
    ),
    frame(
      1,
      27,
      'Eight subnets, with only 30 hosts each. That is one bit too many.',
    ),
    frame(
      1,
      best,
      `So a /${best} is the longest prefix that fits, and the block holds four of them.`,
    ),
    frame(
      2,
      best,
      `The third is ${formatCidr(third.network)}. Its hosts run from .${start(third.first.value)} to .${start(third.last.value)}, and ${formatAddress(third.broadcast!)} is its broadcast address.`,
      { chosen: 2 },
    ),
  ],
};
