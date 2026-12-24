// The lesson's animated scene: one real call patched by the linker. Bytes and
// addresses are parsed from the recorded object file and executable; the
// patch is the tested formula's, which a lab test compares with the linker's.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { parseLinked, parseObjectCall, pc32 } from './relocation';

const byte = (n: number) => n.toString(16).padStart(2, '0');
const hex = (n: number) =>
  n < 0 ? `−0x${(-n).toString(16)}` : `0x${n.toString(16)}`;
/** A typical load address for a position-independent executable on Linux. */
export const LOAD_BASE = 0x555555554000;

export function relocationScene(objectText: string, linkedText: string): Scene {
  const object = parseObjectCall(objectText);
  const linked = parseLinked(linkedText, 'scale_sum');
  const { offset, symbol, addend } = object.relocation;
  const target = linked.symbols[symbol]!;
  const base = linked.symbols.scale_sum!;
  const place = base + offset;
  const patch = pc32(target, addend, place);
  const moved = pc32(target + LOAD_BASE, addend, place + LOAD_BASE);
  const value = target + addend - place;
  const next = linked.at + linked.bytes.length;

  const files: Deck[] = [
    {
      id: 'object',
      x: 0,
      y: 0,
      cols: 5,
      label: 'scale.o: bytes of the call',
      names: object.bytes.map((_, i) => `+${object.at + i}`),
      tone: 'blue',
    },
  ];
  const image = (name: string, shift: number): Deck[] => [
    {
      id: 'target',
      x: 0,
      y: 2.8,
      cols: 1,
      label: name,
      names: [(target + shift).toString(16).slice(-4)],
      tone: 'violet',
    },
    {
      id: 'image',
      x: 2.4,
      y: 2.8,
      cols: 5,
      names: linked.bytes.map((_, i) =>
        (linked.at + i + shift).toString(16).slice(-4),
      ),
      tone: 'teal',
    },
  ];
  const call = (
    deck: string,
    bytes: readonly number[],
    active: boolean,
    set: string,
  ): Block[] =>
    bytes.map((value, i) => ({
      id: i ? `${set} ${i}` : 'call opcode',
      deck,
      col: i,
      label: byte(value),
      tone: i ? 'amber' : 'blue',
      state: i ? (active ? 'active' : 'muted') : undefined,
    }));
  const sumTo: Block = {
    id: 'sum_to',
    deck: 'target',
    col: 0,
    label: 'sum_to',
    tone: 'violet',
  };
  const tagP = { id: 'P', deck: 'image', col: 1, label: 'P' };
  const linkedDecks = [...files, ...image('Executable', 0)];
  const frames: Frame[] = [
    {
      chapter: 0,
      decks: files,
      blocks: call('object', object.bytes, false, 'hole'),
      text: `The assembler wrote ${byte(object.bytes[0]!)}, the opcode for call, and four zero bytes. It cannot fill them: ${symbol} is in another file.`,
    },
    {
      chapter: 0,
      decks: files,
      blocks: call('object', object.bytes, true, 'hole'),
      text: `So it left a relocation record: at offset ${offset}, store the distance to ${symbol}, with addend ${String(addend).replace('-', '−')}.`,
    },
    {
      chapter: 1,
      decks: linkedDecks,
      blocks: [...call('image', object.bytes, false, 'hole'), sumTo],
      text: `The linker finds ${symbol} in sum.o and lays out both functions: ${symbol} at ${hex(target)}, the call at ${hex(linked.at)}.`,
    },
    {
      chapter: 2,
      decks: linkedDecks,
      blocks: [...call('image', object.bytes, true, 'hole'), sumTo],
      tags: [tagP],
      text: `Now both addresses are known: S is ${hex(target)}, and P, the first byte to patch, is ${hex(place)}.`,
      ask: {
        question: 'What will the four bytes hold?',
        options: [
          'The address of sum_to',
          'A negative distance',
          'A positive distance',
        ],
        answer: value < 0 ? 'A negative distance' : 'A positive distance',
        why: 'The call stores how far to jump, and sum_to sits at a lower address than the call.',
      },
    },
    {
      chapter: 2,
      decks: linkedDecks,
      blocks: [...call('image', linked.bytes, true, 'patch'), sumTo],
      tags: [tagP],
      text: `S + A − P is ${hex(value)}. As 32-bit little-endian bytes that is ${patch.map(byte).join(' ')}.`,
    },
    {
      chapter: 3,
      decks: linkedDecks,
      blocks: [...call('image', linked.bytes, false, 'patch'), sumTo],
      links: [{ id: 'jump', from: 'call opcode', to: 'sum_to' }],
      text: `When the call runs, the processor adds the distance to the next instruction’s address: ${hex(next)} and ${hex(value)} give ${hex(next + value)}, ${symbol}.`,
    },
    {
      chapter: 3,
      decks: [...files, ...image('Loaded process', LOAD_BASE)],
      blocks: [
        ...call('image', [linked.bytes[0]!, ...moved], false, 'patch'),
        sumTo,
      ],
      links: [{ id: 'jump', from: 'call opcode', to: 'sum_to' }],
      text: `Load everything ${hex(LOAD_BASE)} higher and both ends move together. The distance, and so the bytes, stay the same.`,
    },
  ];
  return {
    title: 'The linker fills in one call',
    note: 'Bytes and addresses recorded from GCC and the GNU linker. The load address is an example, and cells show only an address’s last four digits.',
    chapters: ['Object file', 'Layout', 'Patch', 'Run'],
    frames,
  };
}
