// Implement the contract in contracts.ts before consulting model.ts.
interface Listener {
  backlog: number;
  patience: number;
  arrivals: number[];
  accepts: number[];
}
interface Outcome {
  connected: number | null;
  accepted: number | null;
}

/** What happens to each client, in the order of `arrivals`. */
export function solve(listener: Listener): Outcome[] {
  void listener;
  throw new Error('Implement your attempt');
}
