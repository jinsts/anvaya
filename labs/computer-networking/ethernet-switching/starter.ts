// Implement the contract in contracts.ts before consulting model.ts.
type Frame = { at: number; port: number; source: string; destination: string };
type Entry = { address: string; port: number; seen: number };

export function solve(
  ports: number,
  frames: Frame[],
  ageing: number,
): { out: number[][]; table: Entry[] } {
  void ports;
  void frames;
  void ageing;
  throw new Error('Implement your attempt');
}
