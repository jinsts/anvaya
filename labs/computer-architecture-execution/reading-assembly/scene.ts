// The lesson's animated scene: GCC's -O2 loop from the committed listing, run
// by the interpreter. Registers, flags and highlighted lines are its records.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import {
  int32Bytes,
  parseListing,
  run,
  toSigned,
  type StepRecord,
} from './x86';

export const VALUES = [3, 5, 7, 9];
const ARRAY = 0x5000n;

const decks: Deck[] = [
  {
    id: 'array',
    x: 0,
    y: 0,
    cols: VALUES.length + 1,
    label: 'values, 4 bytes a cell',
    names: ['5000', '5004', '5008', '500c', '5010'],
    tone: 'blue',
  },
  { id: 'eax', x: 1, y: 3.4, cols: 1, label: 'eax: total', tone: 'teal' },
  { id: 'flag', x: 3.4, y: 3.4, cols: 1, label: 'ZF flag', tone: 'amber' },
];

/** Build the scene from the committed listing text, as the page imports it. */
export function sumScene(listingText: string): Scene {
  const listing = parseListing(listingText);
  const { steps } = run([listing], 'sum_to', {
    args: [ARRAY, BigInt(VALUES.length)],
    memory: [{ address: ARRAY, bytes: int32Bytes(VALUES) }],
  });
  const cell = (address: bigint) => Number(address - ARRAY) / 4;
  const draw = (
    step: StepRecord,
    active: string,
  ): Pick<Frame, 'blocks' | 'tags' | 'decks' | 'at'> => {
    const at = cell(step.registers.rdi);
    const end = cell(step.registers.rdx);
    const total = Number(toSigned(step.registers.rax & 0xffffffffn, 32));
    const blocks: Block[] = VALUES.map((value, i) => ({
      id: `value ${i}`,
      deck: 'array',
      col: i,
      label: String(value),
      tone: 'blue',
      state:
        active === 'array' && i === at
          ? 'active'
          : i < at
            ? 'muted'
            : undefined,
    }));
    blocks.push({
      id: 'total',
      deck: 'eax',
      col: 0,
      label: String(total),
      tone: 'teal',
      state: active === 'array' || active === 'eax' ? 'active' : undefined,
    });
    if (step.flags.ZF !== null)
      blocks.push({
        id: 'zf',
        deck: 'flag',
        col: 0,
        label: step.flags.ZF ? '1' : '0',
        tone: 'amber',
        state: active === 'flag' ? 'active' : undefined,
      });
    return {
      decks,
      blocks,
      at: [String(step.index)],
      tags: [
        { id: 'rdi', deck: 'array', col: at, label: 'rdi' },
        ...(end > 0 && end < 5
          ? [{ id: 'rdx', deck: 'array', col: end, label: 'rdx: end' }]
          : []),
      ],
    };
  };

  const frames: Frame[] = [];
  let round = 0;
  steps.forEach((step, k) => {
    const next = steps[k + 1];
    const op = step.text;
    const zf = step.flags.ZF ? 1 : 0;
    const total = Number(step.registers.rax & 0xffffffffn);
    const add = (chapter: number, active: string, text: string) =>
      frames.push({ chapter, text, ...draw(step, active) });
    if (op === 'jle .L4')
      add(
        0,
        'flag',
        `count is ${VALUES.length}, so test left ZF 0 and jle does not jump. The loop will run.`,
      );
    else if (op.startsWith('leaq'))
      add(
        0,
        'eax',
        `Setup: total is 0 in eax, and rdx points just past the last value. rdi already points at the first.`,
      );
    else if (op.startsWith('addl')) {
      round++;
      const chapter = round === 1 ? 1 : round < VALUES.length ? 2 : 3;
      add(
        chapter,
        'array',
        `Read the value rdi points at, ${VALUES[round - 1]}, and add it to eax: ${total}.`,
      );
    } else if (op.startsWith('addq') && round === 1)
      add(
        1,
        'rdi',
        'Advance rdi by 4 bytes, one int. No index register exists; the pointer is the loop variable.',
      );
    else if (
      op.startsWith('cmpq') &&
      (round === 1 || round === VALUES.length)
    ) {
      add(
        round === 1 ? 1 : 3,
        'flag',
        zf
          ? 'cmp subtracts again. rdi has reached rdx, the difference is zero, and ZF becomes 1.'
          : 'cmp subtracts rdx from rdi. They differ, so ZF is 0.',
      );
      if (round === VALUES.length)
        frames.at(-1)!.ask = {
          question: 'jne comes next. Does it jump back to .L3?',
          options: ['Jumps', 'Falls through'],
          answer: next!.taken ? 'Jumps' : 'Falls through',
          why: 'jne jumps only while ZF is 0.',
        };
    } else if (op.startsWith('jne'))
      add(
        round === 1 ? 1 : round < VALUES.length ? 2 : 3,
        'flag',
        step.taken
          ? round === 1
            ? 'ZF is 0, so jne jumps back to .L3. This backward jump is the loop.'
            : `rdi moved on, it is still not rdx, and jne jumps back again.`
          : 'ZF is 1, so jne falls through and the loop is over.',
      );
    else if (op === 'ret')
      add(3, 'eax', `ret. The caller finds the result, ${total}, in eax.`);
  });
  const names = Object.entries(listing.labels);
  return {
    title: 'A compiled loop walks an array',
    note: 'GCC’s real -O2 code for sum_to, run by the lesson’s interpreter. Addresses are in hex; no timing is modeled.',
    chapters: ['Set up', 'First pass', 'Again', 'Leave'],
    listings: [
      {
        title: 'sum_to at -O2',
        lines: listing.instructions.flatMap((instruction, i) => [
          ...names
            .filter(([name, at]) => at === i && /^\.L\d/.test(name))
            .map(([name]) => ['', `${name}:`] as const),
          [String(i), `  ${instruction.text}`] as const,
        ]),
      },
    ],
    frames,
  };
}
