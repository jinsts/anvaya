// Implement the contract in contracts.ts before consulting model.ts.
type Router = { address: string; ports: [number, number]; idle: number };
type Packet = { at: number; on: 'lan' | 'wan'; from: string; to: string };

export function solve(
  router: Router,
  packets: Packet[],
): ({ from: string; to: string } | null)[] {
  void router;
  void packets;
  throw new Error('Implement your attempt');
}
