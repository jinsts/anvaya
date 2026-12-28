// The lesson's first scene: the mask applied to one number of an address, bit
// by bit, for the host and for each destination. All from the tested model.
import type { Block, Frame, Scene } from '../../../src/lib/scene';
import {
  HOST,
  bitsIn,
  formatAddress,
  mask,
  networkOf,
  nextStep,
  parseAddress,
  parseCidr,
  type Address,
} from './model';

export const host = parseCidr(HOST);
const BITS = [128, 64, 32, 16, 8, 4, 2, 1];
/** One of an address's four numbers; 0 is the first. */
export const part = ({ version, value }: Address, index: number) =>
  Number((value >> BigInt(bitsIn(version) - 8 * (index + 1))) & 255n);
const maskPart = (index: number) =>
  part({ version: 4, value: mask(4, host.prefix) }, index);
export const network = networkOf(host);
export const masked = (text: string) =>
  networkOf({ ...parseAddress(text), prefix: host.prefix });

type Stage = 'address' | 'mask' | 'network';
function frame(
  chapter: number,
  text: string,
  /** Null for the host's own address. */
  destination: string | null,
  look: { stage?: Stage; index?: number; ask?: Frame['ask'] } = {},
): Frame {
  const { stage = 'network', index = 2, ask } = look;
  const address = destination ? parseAddress(destination) : host;
  const bits = part(address, index);
  const kept = maskPart(index);
  const on = (value: number, bit: number) => (value & bit ? '1' : '0');
  const row = (deck: Stage, value: number): Block[] =>
    BITS.map((bit, col) => {
      const inPrefix = (kept & bit) > 0;
      // A prefix bit unlike the host's own puts the address elsewhere.
      const differs =
        deck !== 'mask' && inPrefix && ((part(host, index) ^ bits) & bit) > 0;
      return {
        id: `${deck} ${bit}`,
        deck,
        col,
        label: on(value, bit),
        tone: differs ? 'rose' : inPrefix ? 'green' : 'blue',
        state: differs
          ? 'active'
          : deck === 'network' && !inPrefix
            ? 'muted'
            : undefined,
      };
    });
  const deck = (id: Stage, i: number, label: string) => ({
    id,
    x: 0.3 * i,
    y: 2.8 * i,
    cols: 8,
    names: BITS.map(String),
    label,
    tone: id === 'mask' ? ('green' as const) : ('blue' as const),
  });
  const which = ['First', 'Second', 'Third', 'Fourth'][index]!;
  return {
    chapter,
    text,
    ask,
    decks: [
      deck('address', 0, `${which} number: ${bits}`),
      deck('mask', 1, `Mask: ${kept}`),
      deck('network', 2, 'Network'),
    ],
    blocks: [
      ...row('address', bits),
      ...(stage === 'address' ? [] : row('mask', kept)),
      ...(stage === 'network' ? row('network', bits & kept) : []),
    ],
    stats: {
      address: formatAddress(address),
      'first 18 bits':
        stage === 'network'
          ? formatAddress(destination ? masked(destination) : network)
          : '?',
      ...(destination && stage === 'network'
        ? {
            sent: nextStep(host, address) === 'link' ? 'directly' : 'to router',
          }
        : {}),
    },
  };
}

export const scene: Scene = {
  title: 'Neighbour or not?',
  note: `The tested model, for the host ${HOST}. Green bits belong to the prefix, blue ones name a host. A red bit is a prefix bit that differs from the host’s own.`,
  chapters: ['Its own network', 'To 63', 'To 64', 'To 21'],
  frames: [
    frame(
      0,
      'The host is 10.20.40.7. Its third number, 40, is 32 + 8 in binary.',
      null,
      { stage: 'address' },
    ),
    frame(
      0,
      'The /18 covers the first two numbers, which is 16 bits, and two bits of this one.',
      null,
      { stage: 'mask' },
    ),
    frame(
      0,
      'Keep the bits under a 1 and clear the rest. The third number becomes 0, so the host’s network is 10.20.0.0.',
      null,
    ),
    frame(
      1,
      'Now a packet for 10.20.63.10. Four bits of 63 differ from those of 40.',
      '10.20.63.10',
      {
        stage: 'mask',
        ask: {
          question: 'Is it a neighbour?',
          options: ['Yes', 'No, the bits differ'],
          answer: 'Yes',
          why: 'All four are host bits. The two bits under the mask’s 1s are the same.',
        },
      },
    ),
    frame(
      1,
      'Under the mask it is 10.20.0.0 again, the host’s own network. The host delivers the packet itself.',
      '10.20.63.10',
    ),
    frame(
      2,
      '64 is one more than 63, but it sets a different bit, and that bit is under the mask.',
      '10.20.64.10',
      { stage: 'mask' },
    ),
    frame(
      2,
      'What is left is 10.20.64.0, another network. The packet goes to the router.',
      '10.20.64.10',
    ),
    frame(
      3,
      '10.21.40.7 ends just like the host’s own address. This is its second number, where every bit belongs to the prefix.',
      '10.21.40.7',
      {
        index: 1,
        stage: 'mask',
        ask: {
          question: 'One bit differs, the last. Where does the packet go?',
          options: ['Directly', 'To the router'],
          answer: 'To the router',
          why: 'One different prefix bit is enough.',
        },
      },
    ),
    frame(
      3,
      'Its network is 10.21.0.0, so it goes to the router. Any difference in the first 18 bits decides it.',
      '10.21.40.7',
      { index: 1 },
    ),
  ],
};
