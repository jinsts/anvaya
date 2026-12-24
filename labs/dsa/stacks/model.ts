/**
 * A stack on a resizing array, and a bracket checker that uses a stack.
 *
 * Assumptions: the buffer is a fixed-size array whose cells cost one write
 * each. The stack's values sit in buffer[0..size − 1], bottom first, so the
 * top is buffer[size − 1]. Push writes at buffer[size]; if the buffer is full
 * it first doubles the capacity. Pop reads buffer[size − 1], clears that cell
 * so the buffer keeps no reference to the popped value, and shrinks by the
 * policy: 'quarter' halves the capacity (rounding down) when a pop leaves the
 * stack non-empty and at most a quarter full; 'half' does so when it is at
 * most half full. Every resize copies the values that remain, and `copies`
 * counts them. This is a counting model, not how a JavaScript engine stores
 * arrays.
 */

export type Op = number | 'pop';
export type ShrinkPolicy = 'quarter' | 'half';

export interface ArrayStack {
  readonly buffer: readonly (number | null)[];
  readonly size: number;
  readonly copies: number;
}

export interface Resize {
  readonly from: number;
  readonly to: number;
}

/** The running example: the arrays lesson's readings. */
export const READINGS = [12, 24, 36, 48] as const;
/** The lesson's stack: three pushes, a pop and a push, then two pushes. */
export const LESSON_OPS: readonly Op[] = [12, 24, 36, 'pop', 48, 60, 72];
export const LESSON_CAPACITY = 4;
/** Alternating at a full buffer's boundary, after it holds four values. */
export const BOUNDARY_FILL: readonly Op[] = [12, 24, 48, 60];
export const BOUNDARY_OPS: readonly Op[] = [
  72,
  'pop',
  84,
  'pop',
  96,
  'pop',
  108,
  'pop',
];
/** The worked bracket example and the prediction's string. */
export const BALANCED_TEXT = 'f(a[i], {k: [1, 2]})';
export const MISMATCH_TEXT = 'sum(x[i)]';

const SHRINK_DIVISOR: Record<ShrinkPolicy, number> = { quarter: 4, half: 2 };

function checkCapacity(capacity: number): void {
  if (!Number.isInteger(capacity) || capacity < 1)
    throw new RangeError('Capacity must be a positive integer');
}

export function createStack(capacity: number): ArrayStack {
  checkCapacity(capacity);
  return {
    buffer: Array<number | null>(capacity).fill(null),
    size: 0,
    copies: 0,
  };
}

/** Copy the live values into a new buffer of `capacity` cells. */
function resize(stack: ArrayStack, capacity: number): ArrayStack {
  const buffer = Array<number | null>(capacity).fill(null);
  for (let i = 0; i < stack.size; i++) buffer[i] = stack.buffer[i]!;
  return { buffer, size: stack.size, copies: stack.copies + stack.size };
}

export function push(
  stack: ArrayStack,
  value: number,
): { stack: ArrayStack; resized: Resize | null } {
  let next = stack;
  let resized: Resize | null = null;
  if (stack.size === stack.buffer.length) {
    resized = { from: stack.buffer.length, to: 2 * stack.buffer.length };
    next = resize(stack, resized.to);
  }
  const buffer = [...next.buffer];
  buffer[next.size] = value;
  return {
    stack: { buffer, size: next.size + 1, copies: next.copies },
    resized,
  };
}

export function peek(stack: ArrayStack): number {
  if (stack.size === 0)
    throw new RangeError('Stack underflow: the stack is empty');
  return stack.buffer[stack.size - 1]!;
}

export function pop(
  stack: ArrayStack,
  policy: ShrinkPolicy = 'quarter',
): { stack: ArrayStack; value: number; resized: Resize | null } {
  const value = peek(stack);
  const buffer = [...stack.buffer];
  buffer[stack.size - 1] = null;
  let next: ArrayStack = { buffer, size: stack.size - 1, copies: stack.copies };
  let resized: Resize | null = null;
  const capacity = buffer.length;
  if (next.size > 0 && SHRINK_DIVISOR[policy] * next.size <= capacity) {
    resized = { from: capacity, to: Math.floor(capacity / 2) };
    next = resize(next, resized.to);
  }
  return { stack: next, value, resized };
}

export interface Step {
  readonly op: Op;
  /** The value pushed or popped. */
  readonly value: number;
  readonly buffer: readonly (number | null)[];
  readonly size: number;
  readonly resized: Resize | null;
  /** Copies made by this step's resize, zero without one. */
  readonly copied: number;
  /** Copies made so far, this step included. */
  readonly copies: number;
}

export interface Run {
  readonly popped: number[];
  /** The values left, bottom to top. */
  readonly stack: number[];
  readonly capacity: number;
  readonly copies: number;
  readonly steps: Step[];
}

/** Apply `ops` in order to an empty stack, recording every step. */
export function runStack(
  ops: readonly Op[],
  capacity: number,
  policy: ShrinkPolicy = 'quarter',
  start: ArrayStack = createStack(capacity),
): Run {
  checkCapacity(capacity);
  let stack = start;
  const popped: number[] = [];
  const steps: Step[] = [];
  for (const op of ops) {
    const before = stack.copies;
    let value: number;
    let resized: Resize | null;
    if (op === 'pop') {
      ({ stack, value, resized } = pop(stack, policy));
      popped.push(value);
    } else {
      ({ stack, resized } = push(stack, op));
      value = op;
    }
    steps.push({
      op,
      value,
      buffer: stack.buffer,
      size: stack.size,
      resized,
      copied: stack.copies - before,
      copies: stack.copies,
    });
  }
  return {
    popped,
    stack: stack.buffer.slice(0, stack.size) as number[],
    capacity: stack.buffer.length,
    copies: stack.copies,
    steps,
  };
}

/** The lab's contract: the run without its steps, quarter-shrink policy. */
export function stackRun(
  ops: readonly Op[],
  capacity: number,
): { popped: number[]; stack: number[]; capacity: number; copies: number } {
  const { popped, stack, capacity: final, copies } = runStack(ops, capacity);
  return { popped, stack, capacity: final, copies };
}

/** The boundary alternation, starting from a full buffer of four values. */
export function boundaryRun(policy: ShrinkPolicy): Run {
  const filled = runStack(BOUNDARY_FILL, BOUNDARY_FILL.length, policy);
  const start: ArrayStack = {
    buffer: filled.steps.at(-1)!.buffer,
    size: filled.stack.length,
    copies: 0,
  };
  return runStack(BOUNDARY_OPS, filled.capacity, policy, start);
}

const OPENER: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
const OPENERS = new Set(Object.values(OPENER));

export type BracketResult =
  | { readonly ok: true }
  | {
      readonly ok: false;
      readonly kind: 'mismatch' | 'unopened' | 'unclosed';
      readonly index: number;
    };

export interface BracketStep {
  readonly index: number;
  readonly char: string;
  readonly action: 'push' | 'pop' | 'mismatch' | 'unopened';
  /** The open brackets after this step, bottom to top. */
  readonly stack: string[];
}

/**
 * Check brackets with a stack of the open ones. A closer must match the
 * opener on top; one that meets a different opener is a mismatch, one that
 * meets an empty stack is unopened. Openers left at the end are unclosed, and
 * the index reported is the top one: the most recent bracket still open.
 * Characters other than ()[]{} are skipped.
 */
export function bracketTrace(text: string): {
  steps: BracketStep[];
  result: BracketResult;
} {
  // A JavaScript array used only through push and pop is a stack.
  const open: { char: string; index: number }[] = [];
  const steps: BracketStep[] = [];
  const snapshot = () => open.map((entry) => entry.char);
  for (let index = 0; index < text.length; index++) {
    const char = text[index]!;
    if (OPENERS.has(char)) {
      open.push({ char, index });
      steps.push({ index, char, action: 'push', stack: snapshot() });
    } else if (char in OPENER) {
      const top = open.at(-1);
      if (top === undefined) {
        steps.push({ index, char, action: 'unopened', stack: snapshot() });
        return { steps, result: { ok: false, kind: 'unopened', index } };
      }
      if (top.char !== OPENER[char]) {
        steps.push({ index, char, action: 'mismatch', stack: snapshot() });
        return { steps, result: { ok: false, kind: 'mismatch', index } };
      }
      open.pop();
      steps.push({ index, char, action: 'pop', stack: snapshot() });
    }
  }
  const top = open.at(-1);
  return {
    steps,
    result:
      top === undefined
        ? { ok: true }
        : { ok: false, kind: 'unclosed', index: top.index },
  };
}

export function matchBrackets(text: string): BracketResult {
  return bracketTrace(text).result;
}
