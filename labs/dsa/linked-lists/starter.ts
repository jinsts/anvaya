// Implement the contract in contracts.ts before consulting model.ts.
export type Operation =
  { op: 'insert'; at: number; value: number } | { op: 'remove'; at: number };

export function solve(
  values: readonly number[],
  operations: readonly Operation[],
): { values: number[]; hops: number; writes: number } {
  void values;
  void operations;
  throw new Error('Implement your attempt');
}
