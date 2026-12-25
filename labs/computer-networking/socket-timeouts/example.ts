import { solve } from './model';

/** A server that closes, and a client that has not noticed. */
export const LATE = [
  'server close',
  'client write 100',
  'client write 100',
  'client read',
];

export function lateExample(): string {
  const { results, packets } = solve(LATE);
  return [
    ...LATE.map((step, i) => `${step}: ${results[i]}`),
    `packets: ${packets.join(', ')}`,
  ].join('\n');
}

/** An answer of 12 pieces, one every 100 ms, as in wait.mjs and drip.mjs. */
export const DRIP = Array.from({ length: 12 }, (_, i) => (i + 1) * 100);
/** The same, but the server stalls after the third piece. */
export const STALL = DRIP.map((at, i) => (i < 3 ? at : at + 1500));
/** Both limits have the same length, so that only their kind differs. */
export const LIMIT = 1000;
