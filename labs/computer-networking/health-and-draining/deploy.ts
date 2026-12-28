/** One backend is stopped while requests keep coming, one every 100 ms. */
export interface Plan {
  /** When the balancer stops sending new requests to it. */
  noticed: number;
  /** When the backend stops taking new requests. */
  closes: number;
  /** When the process ends, whatever is still running. */
  exits: number;
}
export interface Request {
  arrives: number;
  ends: number;
  fate: 'answered' | 'refused' | 'cut off' | 'sent elsewhere';
}
export const TAKES = 250;
/** The stop signal comes at 0. Some requests are running at that moment. */
export function stop(plan: Plan): Request[] {
  const requests: Request[] = [];
  for (let arrives = -200; arrives < 1200; arrives += 100) {
    const ends = arrives + TAKES;
    const fate =
      arrives >= plan.noticed
        ? 'sent elsewhere'
        : arrives >= plan.closes
          ? 'refused'
          : ends > plan.exits
            ? 'cut off'
            : 'answered';
    requests.push({ arrives, ends, fate });
  }
  return requests;
}
export const lost = (requests: Request[]) =>
  requests.filter((r) => r.fate === 'refused' || r.fate === 'cut off').length;

/** The process ends at once, and two checks have to fail first. */
export const AT_ONCE: Plan = { noticed: 500, closes: 0, exits: 0 };
/** It finishes what it has, but takes nothing new from the first moment. */
export const TOO_EARLY: Plan = { noticed: 500, closes: 0, exits: 800 };
/** It says no to checks, goes on working, and closes only after the balancer. */
export const DRAINED: Plan = { noticed: 500, closes: 600, exits: 900 };
