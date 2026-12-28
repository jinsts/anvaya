// A second scene: one turn of score's loop on the operand stack. It runs
// the recorded javap listing, so the instructions shown are javac's.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';

export interface Instruction {
  at: number;
  op: string;
  arg: string;
  comment: string;
}
/** The instructions of score in a `javap -c` listing of Hot. */
export function parse(javap: string): Instruction[] {
  const method = javap.slice(javap.indexOf('static long score'));
  return [
    ...method
      .slice(0, method.indexOf('lreturn') + 7)
      .matchAll(/^ +(\d+): (\w+)(?: +([^\n/]*?))?(?: +\/\/ (.*))?$/gm),
  ].map(([, at, op, arg = '', comment = '']) => ({
    at: Number(at),
    op: op!,
    arg,
    comment,
  }));
}

export interface State {
  /** The instruction that ran. */
  ran: number;
  locals: Record<number, bigint>;
  stack: bigint[];
}

/** Runs score(x), one state after each instruction; 64-bit arithmetic wraps. */
export function run(
  code: Instruction[],
  x: bigint,
): { states: State[]; result: bigint } {
  const locals: Record<number, bigint> = { 0: x };
  const stack: bigint[] = [];
  const states: State[] = [];
  let pc = 0;
  for (;;) {
    const i = code.find((c) => c.at === pc)!;
    const slot = Number(/\d+$/.exec(i.op)?.[0] ?? i.arg.split(',')[0]);
    let jump: number | null = null;
    const pop = () => stack.pop()!;
    const op = i.op.replace(/_\d+$/, '');
    if (op === 'lreturn') return { states, result: pop() };
    if (op === 'lload' || op === 'iload') stack.push(locals[slot]!);
    else if (op === 'lstore' || op === 'istore') locals[slot] = pop();
    else if (op === 'iconst' || op === 'bipush') stack.push(BigInt(slot));
    else if (op === 'ldc2_w')
      stack.push(BigInt(/long (\d+)l/.exec(i.comment)![1]!));
    else if (op === 'iinc')
      locals[slot] = locals[slot]! + BigInt(i.arg.split(',')[1]!.trim());
    else if (op === 'goto') jump = Number(i.arg);
    else if (op === 'if_icmpge') {
      const [b, a] = [pop(), pop()];
      if (a >= b) jump = Number(i.arg);
    } else if (op !== 'i2l') {
      const [b, a] = [pop(), pop()];
      if (op === 'lmul') stack.push(BigInt.asIntN(64, a * b));
      else if (op === 'ladd') stack.push(BigInt.asIntN(64, a + b));
      else if (op === 'lushr')
        stack.push(BigInt.asIntN(64, BigInt.asUintN(64, a) >> (b & 63n)));
      else throw new RangeError(`Unknown instruction ${i.op}`);
    }
    states.push({ ran: pc, locals: { ...locals }, stack: [...stack] });
    pc = jump ?? code[code.indexOf(i) + 1]!.at;
  }
}

const X = 4n;
const FROM = 12;
const TO = 30;
/** The states around one turn of the loop, the one before it included. */
export function firstTurn(code: Instruction[]): State[] {
  const { states } = run(code, X);
  const start = states.findIndex((s) => s.ran === FROM);
  return states.slice(start - 1, start + 13);
}
const LOCALS = [
  { slot: 0, name: 'x' },
  { slot: 2, name: 'h' },
  { slot: 4, name: 'i' },
];

/** The state after the instruction at `last`; `also` ran in this step too. */
function frame(
  turn: State[],
  last: number | null,
  text: string,
  options: { also?: number[]; chapter?: number; ask?: Frame['ask'] } = {},
): Frame {
  const state = last === null ? turn[0]! : turn.find((s) => s.ran === last)!;
  const before = turn[Math.max(0, turn.indexOf(state) - 1)]!;
  const decks: Deck[] = [
    {
      id: 'locals',
      x: 0,
      y: 0,
      cols: LOCALS.length,
      label: 'Local variables',
      names: LOCALS.map((l) => l.name),
      tone: 'blue',
    },
    {
      id: 'stack',
      x: 5,
      y: 0,
      cols: 1,
      label: 'Stack',
      tone: 'amber',
    },
  ];
  const ran = last === null ? [] : [...(options.also ?? []), last];
  return {
    chapter: options.chapter ?? 0,
    text,
    ask: options.ask,
    at: ran.map((at) => `at ${at}`),
    decks,
    blocks: [
      ...LOCALS.map(({ slot, name }, col): Block => ({
        id: `local ${name}`,
        deck: 'locals',
        col,
        label: String(state.locals[slot]),
        tone: 'blue',
        state:
          state.locals[slot] !== before.locals[slot] ? 'active' : undefined,
      })),
      ...state.stack.map((value, z): Block => ({
        id: `stack ${z}`,
        deck: 'stack',
        col: 0,
        z,
        label: String(value),
        tone: 'amber',
        state: z === state.stack.length - 1 ? 'active' : undefined,
      })),
    ],
    stats: {
      'on the stack': state.stack.length,
      h: String(state.locals[2]),
      i: String(state.locals[4]),
    },
  };
}

export function stackScene(javap: string): Scene {
  const code = parse(javap);
  const turn = firstTurn(code);
  const body = code.filter((c) => c.at >= FROM && c.at <= TO);
  return {
    title: 'One turn of the loop, on a stack',
    note: 'The listing above, run by a small interpreter in this lab, with x = 4. A long takes two slots in the JVM; here each value is one cube.',
    chapters: ['h * 31 + (h >>> 7)', '+ i, and store'],
    listings: [
      {
        title: 'The loop body',
        lines: body.map((c) => [
          `at ${c.at}`,
          `${String(c.at).padStart(2)}: ${c.op} ${c.op === 'ldc2_w' ? c.comment.replace('long ', '') : c.arg}`.trimEnd(),
        ]),
      },
    ],
    frames: [
      frame(
        turn,
        null,
        'The first turn begins: h is 4, i is 0. Bytecode has no registers. Every value goes through the stack.',
      ),
      frame(
        turn,
        13,
        'h is copied onto the stack, and 31 is put on top of it.',
        {
          also: [12],
          ask: {
            question: 'lmul names no operands. What does it multiply?',
            options: ['h and i', 'The top two values'],
            answer: 'The top two values',
            why: 'It takes both off and leaves the result in their place.',
          },
        },
      ),
      frame(turn, 16, 'lmul takes both away and pushes 124.'),
      frame(
        turn,
        18,
        'For the shift: h again, and 7. The 124 waits underneath.',
        {
          also: [17],
        },
      ),
      frame(
        turn,
        20,
        'lushr takes the top two. 4 shifted right by 7 bits is 0.',
      ),
      frame(turn, 21, 'ladd adds the two values that are left: 124.'),
      frame(turn, 24, 'i is pushed, and i2l widens it from int to long.', {
        also: [22],
        chapter: 1,
      }),
      frame(turn, 25, 'The last addition.', { chapter: 1 }),
      frame(
        turn,
        26,
        'lstore_2 takes the result off and writes it to h. The stack is empty again.',
        {
          chapter: 1,
        },
      ),
      frame(
        turn,
        30,
        'i goes up by one, and goto jumps back to the test. The interpreter decodes all of this again on every turn.',
        { also: [27], chapter: 1 },
      ),
    ],
  };
}
