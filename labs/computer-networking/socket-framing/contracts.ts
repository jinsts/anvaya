import { expect, it } from 'vitest';
type Solve = (
  chunks: number[][],
  limit: number,
) => { messages: number[][]; rest: number[] };

export function contracts(solve: Solve): void {
  it('unseen case 1', () =>
    // One read holds two messages and the start of a third.
    expect(
      solve([[0, 0, 0, 2, 10, 11, 0, 0, 0, 1, 12, 0, 0, 0, 3, 13]], 100),
    ).toEqual({
      messages: [[10, 11], [12]],
      rest: [0, 0, 0, 3, 13],
    }));
  it('unseen case 2', () =>
    // The cuts fall inside the length and inside the message.
    expect(
      solve(
        [
          [0, 0],
          [0, 4, 20],
          [21, 22],
          [23, 0],
        ],
        100,
      ),
    ).toEqual({ messages: [[20, 21, 22, 23]], rest: [0] }));
  it('unseen case 3', () => {
    // Every byte arrives alone, or everything at once: the same messages.
    const bytes = [0, 0, 0, 1, 5, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 1, 9];
    const expected = { messages: [[5], [], [0, 0, 0, 1, 9]], rest: [] };
    expect(
      solve(
        bytes.map((byte) => [byte]),
        100,
      ),
    ).toEqual(expected);
    expect(solve([bytes], 100)).toEqual(expected);
  });
  it('unseen case 4', () => {
    // Nothing has arrived, or not yet a whole length.
    expect(solve([], 100)).toEqual({ messages: [], rest: [] });
    expect(solve([[], [0, 0, 0], []], 100)).toEqual({
      messages: [],
      rest: [0, 0, 0],
    });
  });
  it('unseen case 5', () => {
    // A length needs more than its last byte.
    const long = Array.from({ length: 515 }, (_, i) => i % 251);
    const bytes = [0, 0, 2, 3, ...long];
    expect(solve([bytes.slice(0, 300), bytes.slice(300)], 1000)).toEqual({
      messages: [long],
      rest: [],
    });
  });
  it('unseen case 6', () => {
    // As long as allowed, and one byte longer, refused before it arrives.
    expect(solve([[0, 0, 0, 3, 1, 2, 3]], 3).messages).toEqual([[1, 2, 3]]);
    expect(() => solve([[0, 0, 0, 4]], 3)).toThrow(RangeError);
  });
  it('unseen case 7', () => {
    // The largest lengths are large, not negative.
    expect(() => solve([[128, 0, 0, 0]], 1000)).toThrow(RangeError);
    expect(() => solve([[255, 255, 255, 255, 1]], 1000)).toThrow(RangeError);
  });
  it('unseen case 8', () =>
    // A refused length ends the stream, whatever came before it.
    expect(() =>
      solve(
        [
          [0, 0, 0, 1, 7],
          [0, 0],
          [1, 0, 0, 0, 0, 1, 8],
        ],
        255,
      ),
    ).toThrow(RangeError));
}
