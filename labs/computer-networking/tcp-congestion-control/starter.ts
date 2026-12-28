// Implement the contract in contracts.ts before consulting model.ts.
type RoundEvent = 'acked' | 'loss' | 'timeout';
interface Congestion {
  cwnd: number;
  ssthresh: number | null;
}

/** The window and the threshold after each round trip. */
export function solve(events: RoundEvent[], initial: number): Congestion[] {
  void events;
  void initial;
  throw new Error('Implement your attempt');
}
