// Implement the contract in contracts.ts before consulting model.ts.
type WindowEvent = { receive: number } | { read: number };
interface Announced {
  held: number;
  window: number;
  field: number;
}

/** What the receiver holds and announces after each event. */
export function solve(
  buffer: number,
  segment: number,
  events: WindowEvent[],
): Announced[] {
  void buffer;
  void segment;
  void events;
  throw new Error('Implement your attempt');
}
