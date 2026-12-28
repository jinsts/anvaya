/**
 * What share of its normal traffic a balancer gives to one backend. Checks ask
 * the backend from outside, and the balancer also watches the answers that pass
 * through it. Times are in ms.
 */
export interface Settings {
  /** So many failed checks in a row take the backend out. */
  fall: number;
  /** So many good checks in a row bring it back. */
  rise: number;
  /** So many bad answers in a row take it out for some time. */
  eject?: { errors: number; for: number };
  /** After a return, the share grows from 0 to 100 percent in this time. */
  slowStart?: number;
}
export type Event =
  | { at: number; check: boolean }
  | { at: number; answer: boolean }
  /** Nothing happens. We only want to know the share. */
  | { at: number; look: true };

/** The share in percent after every event. The backend is in at first. */
export function solve(settings: Settings, events: Event[]): number[] {
  const { fall, rise, eject, slowStart = 0 } = settings;
  if (fall < 1 || rise < 1) throw new RangeError('fall and rise start at 1');

  let healthy = true;
  /** Checks in a row that speak against the present state. */
  let against = 0;
  let badAnswers = 0;
  let ejectedUntil = -Infinity;
  /** Since when it has been in again. */
  let since = -Infinity;
  let clock = -Infinity;

  return events.map((event) => {
    const { at } = event;
    if (at < clock) throw new RangeError('Time runs backwards');
    clock = at;

    if ('check' in event) {
      against = event.check === healthy ? 0 : against + 1;
      if (against === (healthy ? fall : rise)) {
        healthy = !healthy;
        against = 0;
        badAnswers = 0;
        if (healthy) since = at;
      }
    } else if ('answer' in event && healthy && at >= ejectedUntil) {
      badAnswers = event.answer ? 0 : badAnswers + 1;
      if (eject && badAnswers === eject.errors) {
        ejectedUntil = at + eject.for;
        badAnswers = 0;
      }
    }

    if (!healthy || at < ejectedUntil) return 0;
    const back = Math.max(since, ejectedUntil);
    if (at - back >= slowStart) return 100;
    return Math.floor((100 * (at - back)) / slowStart);
  });
}
