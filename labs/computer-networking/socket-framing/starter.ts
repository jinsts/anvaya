// Implement the contract in contracts.ts before consulting model.ts.
interface Result {
  messages: number[][];
  rest: number[];
}

/** The complete messages in the chunks of a stream, and the bytes left over. */
export function solve(chunks: number[][], limit: number): Result {
  void chunks;
  void limit;
  throw new Error('Implement your attempt');
}
