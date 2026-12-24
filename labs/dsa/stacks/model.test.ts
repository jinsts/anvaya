import { describe, expect, it } from 'vitest';
import {
  BALANCED_TEXT,
  BOUNDARY_FILL,
  BOUNDARY_OPS,
  LESSON_CAPACITY,
  LESSON_OPS,
  MISMATCH_TEXT,
  READINGS,
  boundaryRun,
  bracketTrace,
  createStack,
  matchBrackets,
  peek,
  pop,
  push,
  runStack,
  stackRun,
  type Op,
} from './model';
import { stacksExample } from './example';

describe('push and pop at one end', () => {
  it('writes each push at the old size and leaves the rest of the buffer empty', () => {
    const run = runStack(LESSON_OPS.slice(0, 3), LESSON_CAPACITY);
    expect(run.steps.map((step) => step.buffer)).toEqual([
      [12, null, null, null],
      [12, 24, null, null],
      [12, 24, 36, null],
    ]);
    expect(run.steps.map((step) => step.size)).toEqual([1, 2, 3]);
    expect(run.copies).toBe(0);
  });

  it('pops the most recent value, clears its cell, and the next push reuses it', () => {
    const run = runStack(LESSON_OPS.slice(0, 5), LESSON_CAPACITY);
    const [, , , popped, pushed] = run.steps;
    expect(popped).toMatchObject({ value: 36, size: 2 });
    expect(popped!.buffer).toEqual([12, 24, null, null]);
    expect(pushed!.buffer).toEqual([12, 24, 48, null]);
    expect(run.popped).toEqual([36]);
    expect(run.stack).toEqual([12, 24, 48]);
  });

  it('doubles a full buffer before the push, copying every value once', () => {
    const run = runStack(LESSON_OPS, LESSON_CAPACITY);
    const full = run.steps.at(-2)!;
    const grown = run.steps.at(-1)!;
    expect(full).toMatchObject({ size: 4, resized: null, copied: 0 });
    expect(full.buffer).toEqual([12, 24, 48, 60]);
    expect(grown).toMatchObject({
      size: 5,
      resized: { from: 4, to: 8 },
      copied: 4,
    });
    expect(grown.buffer).toEqual([12, 24, 48, 60, 72, null, null, null]);
  });

  it('uses the arrays lesson readings as its running values', () => {
    expect(LESSON_OPS.filter((op) => op !== 'pop').slice(0, 4)).toEqual([
      ...READINGS,
    ]);
  });

  it('peeks without removing and refuses to peek or pop an empty stack', () => {
    const one = push(createStack(2), 5).stack;
    expect(peek(one)).toBe(5);
    expect(one.size).toBe(1);
    expect(() => peek(createStack(2))).toThrow(/underflow/);
    expect(() => pop(createStack(2))).toThrow(RangeError);
    expect(() => runStack([7, 'pop', 'pop'], 2)).toThrow(/underflow/);
  });

  it('refuses a capacity that is not a positive integer', () => {
    for (const capacity of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])
      expect(() => createStack(capacity)).toThrow(RangeError);
    expect(() => runStack([], 0)).toThrow(RangeError);
  });

  it('never mutates the stack it is given', () => {
    const before = push(createStack(1), 3).stack;
    const snapshot = structuredClone(before);
    push(before, 4);
    pop(before);
    expect(before).toEqual(snapshot);
  });
});

describe('shrinking', () => {
  it('halves when a pop leaves the stack non-empty and at most a quarter full', () => {
    const grown = runStack([1, 2, 3, 4, 5], 1);
    expect(grown.capacity).toBe(8);
    const shrunk = runStack([1, 2, 3, 4, 5, 'pop', 'pop', 'pop'], 1);
    expect(shrunk.steps.map((step) => step.resized)).toEqual([
      null,
      { from: 1, to: 2 },
      { from: 2, to: 4 },
      null,
      { from: 4, to: 8 },
      null,
      null,
      { from: 8, to: 4 },
    ]);
    expect(shrunk.stack).toEqual([1, 2]);
    expect(shrunk.steps.at(-1)!.copied).toBe(2);
  });

  it('does not shrink when the pop empties the stack', () => {
    const run = runStack([1, 2, 3, 4, 5, 'pop', 'pop', 'pop', 'pop', 'pop'], 1);
    expect(run.stack).toEqual([]);
    expect(run.steps.at(-1)!.resized).toBeNull();
    expect(run.capacity).toBe(2);
  });

  it('thrashes at the boundary when it halves at half full, but not at a quarter', () => {
    expect(BOUNDARY_FILL).toEqual([12, 24, 48, 60]);
    const half = boundaryRun('half');
    const quarter = boundaryRun('quarter');
    expect(half.steps.map((step) => step.copied)).toEqual(
      BOUNDARY_OPS.map(() => 4),
    );
    expect(half.steps.map((step) => step.buffer.length)).toEqual([
      8, 4, 8, 4, 8, 4, 8, 4,
    ]);
    expect(quarter.steps.map((step) => step.copied)).toEqual([
      4, 0, 0, 0, 0, 0, 0, 0,
    ]);
    expect([half.copies, quarter.copies]).toEqual([32, 4]);
    expect(half.stack).toEqual(quarter.stack);
  });

  it('makes the half-full policy copy the whole stack on every boundary operation', () => {
    for (const n of [4, 16, 64]) {
      const fill = Array.from({ length: n }, (_, i) => i);
      const alternate: Op[] = [n, 'pop', n + 1, 'pop'];
      const half = runStack([...fill, ...alternate], n, 'half');
      expect(half.steps.slice(n).map((step) => step.copied)).toEqual([
        n,
        n,
        n,
        n,
      ]);
    }
  });

  it('leaves the buffer half full after every resize and under four cells per value, from one cell', () => {
    // Every valid push/pop sequence of 1–12 operations from a one-cell buffer.
    let resizes = 0;
    for (let length = 1; length <= 12; length++) {
      for (let mask = 0; mask < 1 << length; mask++) {
        const ops: Op[] = [];
        let size = 0;
        for (let i = 0; i < length && size >= 0; i++) {
          const isPop = ((mask >> i) & 1) === 1;
          size += isPop ? -1 : 1;
          ops.push(isPop ? 'pop' : i);
        }
        if (size < 0) continue;
        for (const step of runStack(ops, 1).steps) {
          if (step.size > 0)
            expect(step.buffer.length).toBeLessThan(4 * step.size);
          if (step.resized === null) continue;
          resizes++;
          expect(step.copied).toBe(step.resized.to / 2);
        }
      }
    }
    expect(resizes).toBeGreaterThan(1000);
  });

  it('copies at most two values per operation over every short sequence', () => {
    // Every valid push/pop sequence of 1–10 operations, starting capacities 1–8.
    let sequences = 0;
    for (let capacity = 1; capacity <= 8; capacity++) {
      for (let length = 1; length <= 10; length++) {
        for (let mask = 0; mask < 1 << length; mask++) {
          const ops: Op[] = [];
          let size = 0;
          for (let i = 0; i < length && size >= 0; i++) {
            const isPop = ((mask >> i) & 1) === 1;
            size += isPop ? -1 : 1;
            ops.push(isPop ? 'pop' : i);
          }
          // Skip sequences that pop an empty stack.
          if (size < 0) continue;
          sequences++;
          expect(runStack(ops, capacity).copies).toBeLessThanOrEqual(
            2 * length,
          );
        }
      }
    }
    expect(sequences).toBeGreaterThan(1000);
  });
});

describe('stackRun, the lab contract', () => {
  it('returns the run without its steps and leaves the input unchanged', () => {
    const ops = Object.freeze([...LESSON_OPS]);
    expect(stackRun(ops, LESSON_CAPACITY)).toEqual({
      popped: [36],
      stack: [12, 24, 48, 60, 72],
      capacity: 8,
      copies: 4,
    });
    expect(ops).toEqual(LESSON_OPS);
  });
});

describe('matching brackets with a stack', () => {
  it('traces the worked example: balanced, three deep at most', () => {
    const { steps, result } = bracketTrace(BALANCED_TEXT);
    expect(result).toEqual({ ok: true });
    expect(steps.map((step) => `${step.char}${step.action}`)).toEqual([
      '(push',
      '[push',
      ']pop',
      '{push',
      '[push',
      ']pop',
      '}pop',
      ')pop',
    ]);
    expect(steps.map((step) => step.stack.join(''))).toEqual([
      '(',
      '([',
      '(',
      '({',
      '({[',
      '({',
      '(',
      '',
    ]);
    expect(Math.max(...steps.map((step) => step.stack.length))).toBe(3);
  });

  it('stops at a closer that meets a different opener on top', () => {
    const { steps, result } = bracketTrace(MISMATCH_TEXT);
    expect(result).toEqual({ ok: false, kind: 'mismatch', index: 7 });
    expect(steps.at(-1)).toEqual({
      index: 7,
      char: ')',
      action: 'mismatch',
      stack: ['(', '['],
    });
  });

  it('reports a closer with nothing open, and the most recent unclosed opener', () => {
    expect(matchBrackets('a)(b')).toEqual({
      ok: false,
      kind: 'unopened',
      index: 1,
    });
    expect(matchBrackets('{[x]')).toEqual({
      ok: false,
      kind: 'unclosed',
      index: 0,
    });
    expect(matchBrackets('{(')).toEqual({
      ok: false,
      kind: 'unclosed',
      index: 1,
    });
    expect(matchBrackets('')).toEqual({ ok: true });
    expect(matchBrackets('no brackets')).toEqual({ ok: true });
  });

  it('agrees with deleting adjacent pairs on every bracket string up to length 6', () => {
    // An independent check: a string is balanced exactly when repeatedly
    // deleting (), [] and {} empties it.
    const alphabet = ['(', ')', '[', ']', '{', '}'];
    let strings: string[] = [''];
    for (let length = 0; length <= 6; length++) {
      for (const text of strings)
        expect(matchBrackets(text).ok).toBe(reduces(text));
      strings = strings.flatMap((text) => alphabet.map((c) => text + c));
    }
  });

  it('relies on JavaScript pop returning undefined, not throwing, when empty', () => {
    const empty: number[] = [];
    expect(empty.pop()).toBeUndefined();
    expect(empty.length).toBe(0);
  });
});

function reduces(text: string): boolean {
  let current = text;
  for (;;) {
    const next = current.replace(/\(\)|\[\]|\{\}/g, '');
    if (next === current) return current === '';
    current = next;
  }
}

describe('the lesson output', () => {
  it('prints the lesson example exactly', () => {
    expect(stacksExample()).toBe(
      [
        'push 12, push 24, push 36, pop → 36, push 48: [12, 24, 48], capacity 4',
        'push 60, push 72: [12, 24, 48, 60, 72], capacity 8, 4 copies',
        '8 alternating operations from a full buffer: halving at half full copies 32, at a quarter full 4',
        'f(a[i], {k: [1, 2]}): balanced, deepest stack 3',
        'sum(x[i)]: mismatch at index 7',
      ].join('\n'),
    );
  });
});
