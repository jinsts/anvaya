// Implement the contract in contracts.ts before consulting model.ts.
export function solve(
  payloadBytes: number,
  mtu: number,
  headers: { link: number; network: number; transport: number },
): { segments: number[]; overhead: number; efficiency: number } {
  void payloadBytes;
  void mtu;
  void headers;
  throw new Error('Implement your attempt');
}
