import { solve, type Listener } from './model';

// TypeScript 6 / Node 24. A program that pauses for 1.5 seconds and then
// accepts a connection every 100 ms, with a backlog of 2.
export const PAUSE: Listener = {
  backlog: 2,
  patience: 5000,
  arrivals: [0, 100, 200, 300, 400],
  accepts: [1500, 1600, 1700, 1800, 1900, 2000, 2100],
};

export function pauseExample(): string {
  return solve(PAUSE)
    .map(({ connected, accepted }, i) => {
      const took = connected! - PAUSE.arrivals[i]!;
      return `client ${i + 1}: connect took ${took} ms, accepted at ${accepted}`;
    })
    .join('\n');
}
