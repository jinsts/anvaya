// The lesson's animated scene: fields packed into a 16-bit word, taken out
// again, and what an unchecked field would do. The word is shown as four hex
// digits of four bits each; all words and fields come from the tested codec.
import type { Block, Deck, Frame, Scene, Tone } from '../../../src/lib/scene';
import { OPCODES, decode, encode } from './example';

export const OPERATION = { opcode: 2, register: 3, immediate: 17 } as const;
export const word = encode(OPERATION);
const hex = (n: number, digits: number) => n.toString(16).padStart(digits, '0');
const digits = [...hex(word, 4)];
const tones: Tone[] = ['violet', 'blue', 'teal', 'teal'];
const FIELD = ['opcode', 'register', 'immediate', 'immediate'];
const decks: Deck[] = [
  { id: 'opcode', x: 0, y: 0, cols: 1, label: 'Opcode', tone: 'violet' },
  { id: 'register', x: 1.8, y: 0, cols: 1, label: 'Register', tone: 'blue' },
  { id: 'immediate', x: 3.8, y: 0, cols: 2, label: 'Immediate', tone: 'teal' },
  {
    id: 'word',
    x: 1,
    y: 2.6,
    cols: 4,
    label: '16-bit word, 4 bits a cell',
    names: ['15–12', '11–8', '7–4', '3–0'],
    tone: 'amber',
  },
];
const digit = (i: number, where: 'field' | 'word', active = false): Block => ({
  id: `digit ${i}`,
  deck: where === 'word' ? 'word' : FIELD[i]!,
  col: where === 'word' ? i : i === 3 ? 1 : 0,
  label: digits[i]!,
  tone: tones[i],
  state: active ? 'active' : undefined,
});
const placed = (inWord: readonly number[], active: readonly number[] = []) =>
  digits.map((_, i) =>
    digit(i, inWord.includes(i) ? 'word' : 'field', active.includes(i)),
  );
const code = {
  pack: 'word = opcode << 12 | register << 8 | immediate',
  op: 'opcode = word >>> 12',
  reg: 'register = (word >>> 8) & 15',
  imm: 'immediate = word & 255',
};
const frame = (
  chapter: number,
  text: string,
  blocks: Block[],
  at: string[] = [],
  ask?: Frame['ask'],
): Frame => ({ chapter, text, decks, blocks, at, ask });
const { opcode, register, immediate } = decode(word);

// What the shifts alone would build if register 16 were not refused.
export const unchecked = (1 << 12) | (16 << 8) | immediate;
const bad = [...hex(unchecked, 4)];
const badBlocks = (active: number[]): Block[] =>
  bad.map((label, i) => ({
    id: `bad ${i}`,
    deck: 'word',
    col: i,
    label,
    tone: tones[i],
    state: active.includes(i) ? 'active' : undefined,
  }));

export const scene: Scene = {
  title: 'Pack fields into a word, then take them out',
  note: 'The lesson’s teaching format. Each cube is one hex digit: four bits.',
  chapters: ['Encode', 'Decode', 'A field too big'],
  listings: [{ title: 'Shifts and masks', lines: Object.entries(code) }],
  frames: [
    frame(
      0,
      `The request is ${OPCODES[opcode]}, register ${register}, immediate ${immediate}. In hex the immediate is 0x${hex(immediate, 2)}, two digits.`,
      placed([]),
    ),
    frame(
      0,
      `The opcode shifts left by 12, into the top four bits.`,
      placed([0], [0]),
      ['pack'],
    ),
    frame(
      0,
      `The register number shifts left by 8, next to it.`,
      placed([0, 1], [1]),
      ['pack'],
    ),
    frame(
      0,
      `The immediate fills the low eight bits. The instruction is one number, 0x${hex(word, 4)}.`,
      placed([0, 1, 2, 3], [2, 3]),
      ['pack'],
    ),
    frame(
      1,
      `The decoder receives only 0x${hex(word, 4)}. Shifting right by 12 leaves the opcode: ${opcode}, ${OPCODES[opcode]}.`,
      placed([1, 2, 3], [0]),
      ['op'],
    ),
    frame(
      1,
      `Shift right by 8, then mask with 15 to drop the opcode. The register is ${register}.`,
      placed([2, 3], [1]),
      ['reg'],
    ),
    frame(
      1,
      `Masking with 255 keeps the low eight bits: 0x${hex(immediate, 2)}, which is ${immediate}. The three fields are back.`,
      placed([], [2, 3]),
      ['imm'],
    ),
    frame(
      2,
      `Now ask for ${OPCODES[1]}, opcode 1, on register 16. The register field has four bits, so its largest value is 15.`,
      [],
      ['pack'],
      {
        question: 'If nothing checked the range, what would the word say?',
        options: ['Set register 0', 'Add to register 0', 'Set register 16'],
        answer: 'Set register 0',
        why: 'The fifth bit lands on the opcode’s lowest bit, which is already 1, so it vanishes.',
      },
    ),
    frame(
      2,
      `Without a check the shifts build 0x${hex(unchecked, 4)}: ${OPCODES[decode(unchecked).opcode]} register ${decode(unchecked).register}, a valid instruction nobody asked for. The model refuses 16 instead.`,
      badBlocks([0, 1]),
      ['pack'],
    ),
  ],
};
