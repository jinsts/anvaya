// Implement the contract in contracts.ts before consulting model.ts.
type Event = [
  'client' | 'server',
  'listen' | 'connect' | 'close' | 'abort' | 'receive' | 'expire',
];

/** The states [client, server] after each event. */
export function solve(events: Event[]): [string, string][] {
  void events;
  throw new Error('Implement your attempt');
}
