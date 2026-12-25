import { solve } from './model';

// TypeScript 6 / Node 24. A buffer of 4,000 bytes and segments of 1,000.
export function windowExample(): string {
  return solve(4000, 1000, [
    { receive: 1000 },
    { receive: 1000 },
    { receive: 1000 },
    { receive: 1000 },
    { read: 600 },
    { read: 600 },
    { receive: 1000 },
    { read: 3800 },
  ])
    .map(({ held, window }) => `held ${held}, window ${window}`)
    .join('\n');
}
