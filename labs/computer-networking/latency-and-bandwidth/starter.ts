// Implement the contract in contracts.ts before consulting model.ts.
type Request = {
  setup: string[];
  serverMs: number;
  bytes: number;
  warm?: boolean;
  window?: number;
};

export function solve(
  rtt: number,
  bandwidth: number,
  request: Request,
): { firstByte: number; done: number } {
  void rtt;
  void bandwidth;
  void request;
  throw new Error('Implement your attempt');
}
