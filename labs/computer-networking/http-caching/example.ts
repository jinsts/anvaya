import { solve, type Request, type Response } from './model';

/** A price list that may be used for a minute. It changes at 90 s. */
export const PRICES: Response = { cacheControl: 'max-age=60', etag: true };
export const CHANGES = [90];
export const REQUESTS: Request[] = [0, 30, 70, 110, 140, 200].map((at) => ({
  at,
}));
export const RESULTS = solve(true, PRICES, CHANGES, REQUESTS);

export function cachingExample(): string {
  return RESULTS.map(
    ({ result, version }, i) =>
      `${REQUESTS[i]!.at} s: ${result}, version ${version}`,
  ).join('\n');
}

/** The mean time of an answer, if some come from the CDN and the rest from far. */
export const mean = (hits: number, near: number, far: number) =>
  hits * near + (1 - hits) * (near + far);
