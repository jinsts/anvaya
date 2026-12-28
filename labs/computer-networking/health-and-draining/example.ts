import { AT_ONCE, DRAINED, TOO_EARLY, lost, stop } from './deploy';
import { solve, type Event, type Settings } from './model';

export const SETTINGS: Settings = { fall: 3, rise: 2, slowStart: 8000 };
/** A check every 2 seconds. The backend hangs from 5 s to 15 s. */
export const CHECKS: Event[] = Array.from({ length: 14 }, (_, i) => ({
  at: i * 2000,
  check: i * 2000 < 5000 || i * 2000 >= 15000,
}));
export const SHARES = solve(SETTINGS, CHECKS);

export function healthExample(): string {
  const shares = CHECKS.map(({ at }, i) => `${at / 1000} s: ${SHARES[i]} %`);
  const lostBy = [AT_ONCE, TOO_EARLY, DRAINED].map((plan) => lost(stop(plan)));
  return `${shares.slice(2, 13).join(', ')}\nlost requests: ${lostBy.join(', ')}`;
}
