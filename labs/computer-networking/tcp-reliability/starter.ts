// Implement the contract in contracts.ts before consulting model.ts.
type TimerEvent = number | { repeated: number } | 'timeout';
interface Estimate {
  srtt: number | null;
  rttvar: number | null;
  rto: number;
}

/** The estimate after each event, in milliseconds. */
export function solve(events: TimerEvent[], minimum: number): Estimate[] {
  void events;
  void minimum;
  throw new Error('Implement your attempt');
}
