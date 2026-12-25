// The lesson's animated scene: two 4-bit additions, column by column, that
// differ only in which flag they raise. Values come from the tested adder.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { addPatterns, rippleAdd, signedValue } from './example';

const WIDTH = 4;
export const SUMS = [
  [7, 1],
  [15, 1],
] as const;
const text = (n: number) => String(n).replace('-', '−');
const weights = ['8', '4', '2', '1'];
const decks: Deck[] = [
  {
    id: 'carry',
    x: 0,
    y: 0,
    cols: WIDTH + 1,
    label: 'Carry',
    names: ['out', ...weights],
    tone: 'amber',
  },
  {
    id: 'left',
    x: 1,
    y: 2.2,
    cols: WIDTH,
    label: 'First operand',
    tone: 'blue',
  },
  {
    id: 'right',
    x: 1,
    y: 4.4,
    cols: WIDTH,
    label: 'Second operand',
    tone: 'blue',
  },
  { id: 'sum', x: 1, y: 6.6, cols: WIDTH, label: 'Kept sum', tone: 'teal' },
];
const verdict = (carry: boolean, overflow: boolean) =>
  carry && overflow
    ? 'Both'
    : carry
      ? 'Carry only'
      : overflow
        ? 'Signed overflow only'
        : 'Neither';

function frames(left: number, right: number, chapter: number): Frame[] {
  const columns = rippleAdd(left, right, WIDTH);
  const result = addPatterns(left, right, WIDTH);
  const bits = (value: number) => value.toString(2).padStart(WIDTH, '0');
  const at = (position: number) => WIDTH - 1 - position;
  const draw = (done: number, current: number): Block[] => [
    ...(['left', 'right'] as const).flatMap((side) =>
      columns.map((c): Block => ({
        id: `${side} ${c.position}`,
        deck: side,
        col: at(c.position),
        label: String(c[side]),
        tone: 'blue',
        state:
          c.position === current
            ? 'active'
            : c.position < done
              ? 'muted'
              : undefined,
      })),
    ),
    ...columns.slice(0, done).flatMap((c): Block[] => [
      {
        id: `sum ${c.position}`,
        deck: 'sum',
        col: at(c.position),
        label: String(c.sum),
        tone: 'teal',
        state: c.position === current ? 'active' : undefined,
      },
      ...(c.carryOut
        ? [
            {
              id: `carry ${c.position}`,
              deck: 'carry',
              col: at(c.position),
              label: '1',
              tone: 'amber' as const,
              state: c.position === current ? ('active' as const) : undefined,
            },
          ]
        : []),
    ]),
  ];
  const unknown = { unsigned: '?', signed: '?', carry: '?', overflow: '?' };
  const step = (c: (typeof columns)[number]): Frame => ({
    chapter,
    decks,
    stats: unknown,
    blocks: draw(c.position + 1, c.position),
    text: `The ${2 ** c.position}s column: ${c.left} + ${c.right}${c.carryIn ? ' + carry 1' : ''} is ${c.left + c.right + c.carryIn}. Keep ${c.sum}${c.carryOut ? ' and carry 1 to the left' : ' and carry nothing'}.`,
  });
  const steps = columns.map(step);
  steps.at(-1)!.ask = {
    question: 'Which condition does this 4-bit sum raise?',
    options: ['Carry only', 'Signed overflow only', 'Both', 'Neither'],
    answer: verdict(result.carry, result.signedOverflow),
    why: result.carry
      ? 'A 1 left the top column, so the unsigned sum needed a fifth bit. The signed sum fits.'
      : 'Nothing left the top column, but two non-negative operands gave a negative reading.',
  };
  return [
    {
      chapter,
      decks,
      blocks: draw(0, -1),
      stats: unknown,
      text: `Add ${bits(left)} and ${bits(right)}, right to left. Unsigned, that is ${left} + ${right}; signed, ${text(signedValue(left, WIDTH))} + ${signedValue(right, WIDTH)}.`,
    },
    ...steps,
    {
      chapter,
      decks,
      blocks: draw(WIDTH, -1),
      stats: {
        unsigned: result.unsigned,
        signed: text(result.signed),
        carry: result.carry ? 1 : 0,
        overflow: result.signedOverflow ? 1 : 0,
      },
      text: `The kept bits are ${bits(result.unsigned)}: ${result.unsigned} unsigned, ${text(result.signed)} signed. ${
        result.carry
          ? `The unsigned reading is wrong and the signed one, ${text(signedValue(left, WIDTH))} + ${signedValue(right, WIDTH)} = ${text(result.signed)}, is right.`
          : `The unsigned reading is right and the signed one is wrong.`
      }`,
    },
  ];
}

export const scene: Scene = {
  title: 'One adder, two readings',
  note: 'Four bits, so every column fits. A processor’s adder gives the same bits, but works on the columns in parallel.',
  chapters: SUMS.map(([a, b]) => `${a} + ${b}`),
  frames: SUMS.flatMap(([a, b], i) => frames(a, b, i)),
};
