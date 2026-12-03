// Implement the contract before consulting durability.ts.
import type { Op } from './durability';
export function solve(
  files: Record<string, string>,
  ops: Op[],
  crashAfter: number,
): Record<string, string> {
  void files;
  void ops;
  void crashAfter;
  throw new Error('Implement your attempt');
}
