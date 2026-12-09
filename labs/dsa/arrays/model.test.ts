import { describe, expect, it } from 'vitest';
import {
  createModel,
  parseValues,
  parseInteger,
  planOperation,
  type Operation,
} from './model';
import {
  addressOf,
  append,
  growthCopies,
  insertAt,
  insertWithGrowth,
  readAt,
  removeAt,
  updateAt,
} from './operations';
import { arraysExample, workedExample } from './examples';

describe('conceptual array trace', () => {
  it('inserts 30 at 2, copies on resize, shifts right in a safe order, and labels the result', () => {
    const model = createModel();
    const before = structuredClone(model);
    const trace = planOperation(model, 'insert', 2, 30);
    expect(trace.result).toEqual({ values: [12, 24, 30, 36, 48], capacity: 8 });
    expect(
      trace.frames.filter((f) => f.message.startsWith('Copy ')),
    ).toHaveLength(4);
    const shifts = trace.frames.filter((f) => f.message.startsWith('Shift '));
    expect(shifts.map((f) => f.slots)).toEqual([
      [12, 24, 36, null, 48, null, null, null],
      [12, 24, null, 36, 48, null, null, null],
    ]);
    expect(trace.frames.at(-1)?.labels).toMatchObject({
      2: 'inserted',
      3: 'shifted',
      4: 'shifted',
    });
    expect(trace.frames.at(-1)?.length).toBe(5);
    expect(model).toEqual(before);
  });
  it('removes a middle value and closes the gap left to right', () => {
    const trace = planOperation(createModel(), 'remove', 1);
    expect(trace.result).toEqual({ values: [12, 36, 48], capacity: 4 });
    expect(
      trace.frames
        .filter((f) => f.message.startsWith('Shift '))
        .map((f) => f.slots),
    ).toEqual([
      [12, 36, null, 48],
      [12, 36, 48, null],
    ]);
  });
  it('reads and updates without shifting or changing length', () => {
    const model = createModel();
    expect(planOperation(model, 'read', 2).frames.at(-1)?.message).toContain(
      'value 36',
    );
    const update = planOperation(model, 'update', 2, -8);
    expect(update.result).toEqual({ values: [12, 24, -8, 48], capacity: 4 });
    expect(update.frames).toHaveLength(2);
  });
  it('inserts into empty and at end, appends with spare capacity and removes last', () => {
    expect(
      planOperation(createModel([]), 'insert', 0, 7).result.values,
    ).toEqual([7]);
    expect(
      planOperation(createModel([1]), 'insert', 1, 2).result.values,
    ).toEqual([1, 2]);
    const append = planOperation(createModel([1]), 'append', 99, 2);
    expect(append.result).toEqual({ values: [1, 2], capacity: 4 });
    expect(append.frames).toHaveLength(2);
    expect(planOperation(createModel([1]), 'remove', 0).result.values).toEqual(
      [],
    );
  });
  it('doubles a full capacity-eight buffer and rejects growth beyond the limit', () => {
    expect(
      planOperation(
        createModel(Array.from({ length: 8 }, (_, i) => i)),
        'append',
        0,
        9,
      ).result.capacity,
    ).toBe(16);
    expect(() =>
      planOperation(createModel(Array(16).fill(1)), 'append', 0, 9),
    ).toThrow('limit');
  });
  it.each(['read', 'update', 'remove'] as Operation[])(
    'rejects %s on empty input',
    (op) => {
      expect(() => planOperation(createModel([]), op, 0)).toThrow('empty');
    },
  );
  it.each([-1, 5, 1.5, NaN, Infinity])('rejects invalid index %s', (index) => {
    expect(() => planOperation(createModel(), 'insert', index, 30)).toThrow(
      'Index',
    );
  });
  it('validates both model data and UI input strictly', () => {
    expect(() => createModel([1000])).toThrow('integers');
    expect(() => createModel(Array(17).fill(1))).toThrow('at most');
    expect(() => planOperation(createModel(), 'update', 0, Infinity)).toThrow(
      'integers',
    );
    expect(() =>
      planOperation({ values: [1], capacity: 0 }, 'read', 0),
    ).toThrow('capacity');
    expect(parseValues('')).toEqual([]);
    expect(parseValues(' 12, -3, 0 ')).toEqual([12, -3, 0]);
    for (const input of ['1,,2', '1e2', 'hello', '1.5', '9999'])
      expect(() => parseValues(input)).toThrow();
    for (const input of ['', '1.3', '2e1', 'no'])
      expect(() => parseInteger(input, 'Index')).toThrow();
    expect(parseInteger(' 2 ', 'Index')).toBe(2);
  });
});

describe('lesson helpers and worked outputs', () => {
  it('matches every output shown in the lesson', () => {
    expect(workedExample()).toEqual({
      inserted: [12, 24, 30, 36, 48],
      read: 30,
      removed: 36,
      final: [12, 24, 30, 48],
    });
  });
  it('supports update, append, insert boundaries and removal return values', () => {
    const values: number[] = [];
    append(values, 2);
    insertAt(values, 0, 1);
    insertAt(values, 2, 3);
    updateAt(values, 1, 8);
    expect(readAt(values, 1)).toBe(8);
    expect(removeAt(values, 2)).toBe(3);
    expect(values).toEqual([1, 8]);
  });
  it('rejects invalid helpers before changing the original', () => {
    const values = [1, 2];
    for (const index of [-1, 1.5, 3, NaN]) {
      expect(() => insertAt(values, index, 3)).toThrow(RangeError);
      expect(() => updateAt(values, index, 3)).toThrow(RangeError);
      expect(() => readAt(values, index)).toThrow(RangeError);
    }
    expect(values).toEqual([1, 2]);
  });
});

describe('address model', () => {
  it('computes base + index × width without visiting earlier cells', () => {
    expect([0, 1, 2, 3].map((i) => addressOf(i))).toEqual([
      1000, 1004, 1008, 1012,
    ]);
    expect(addressOf(2, 0, 8)).toBe(16);
    expect(() => addressOf(-1)).toThrow(RangeError);
    expect(() => addressOf(0.5)).toThrow(RangeError);
  });
});

describe('insertion with growth', () => {
  it('counts the lesson insertion: grow 4 → 8, copy 4, shift 2', () => {
    expect(insertWithGrowth([12, 24, 36, 48], 4, 2, 30)).toEqual({
      values: [12, 24, 30, 36, 48],
      capacity: 8,
      copies: 4,
      shifts: 2,
    });
  });
  it('agrees with the explorer trace for every length, index and capacity it can show', () => {
    // Second implementation: planOperation emits one frame per copy and per
    // shift, so counting its frames checks the closed-form counts.
    for (const capacity of [4, 8]) {
      for (let n = 0; n <= capacity; n++) {
        const values = Array.from({ length: n }, (_, i) => 10 * (i + 1));
        for (let index = 0; index <= n; index++) {
          const trace = planOperation({ values, capacity }, 'insert', index, 7);
          const count = (prefix: string) =>
            trace.frames.filter((f) => f.message.startsWith(prefix)).length;
          expect(insertWithGrowth(values, capacity, index, 7)).toEqual({
            values: trace.result.values,
            capacity: trace.result.capacity,
            copies: count('Copy '),
            shifts: count('Shift '),
          });
        }
      }
    }
  });
});

describe('growth policies over a sequence of appends', () => {
  it('doubling copies 1, 2, 4, 8 … values at appends 2, 3, 5, 9 …', () => {
    expect(growthCopies(9, 1, 'double')).toEqual([0, 1, 3, 3, 7, 7, 7, 7, 15]);
    expect(growthCopies(0, 1, 'double')).toEqual([]);
    expect(growthCopies(5, 4, 'double')).toEqual([0, 0, 0, 0, 4]);
  });
  it('growing by one copies 1 + 2 + … + (m − 1) values', () => {
    for (const m of [1, 2, 16, 100])
      expect(growthCopies(m, 1, 'plus-one').at(-1) ?? 0).toBe(
        (m * (m - 1)) / 2,
      );
  });
  it('keeps doubling below two copies per append from capacity 1, as the lesson states', () => {
    const totals = growthCopies(1025, 1, 'double');
    totals.forEach((total, k) => expect(total).toBeLessThan(2 * (k + 1)));
    // The bound is nearly tight just after a resize: m = 2^j + 1 copies 2m − 3.
    for (const m of [3, 5, 9, 17, 1025]) expect(totals[m - 1]).toBe(2 * m - 3);
  });
  it('refuses invalid sequences', () => {
    expect(() => growthCopies(-1, 1, 'double')).toThrow(RangeError);
    expect(() => growthCopies(3, 0, 'double')).toThrow(RangeError);
  });
});

describe('practice reveals', () => {
  it('card 01: index 1 into a full two-cell buffer grows to 4, copies 2, shifts 1', () => {
    expect(insertWithGrowth([1, 2], 2, 1, 9)).toEqual({
      values: [1, 9, 2],
      capacity: 4,
      copies: 2,
      shifts: 1,
    });
  });
  it('card 02: 33 appends from one cell copy 63 values doubling and 528 growing by one', () => {
    expect(growthCopies(33, 1, 'double').at(-1)).toBe(63);
    expect(growthCopies(33, 1, 'plus-one').at(-1)).toBe(528);
  });
});

describe('verified lesson output', () => {
  it('prints exactly what the lesson shows', () => {
    expect(arraysExample()).toBe(
      'inserted: [12, 24, 30, 36, 48]\nread: 30\nremoved: 36\nfinal: [12, 24, 30, 48]\ninsert 30 at 2 into capacity 4: capacity 8, copies 4, shifts 2',
    );
  });
});
