import { solve, type Pool, type Request } from './model';

/** The server closes after 5 s, and the client would keep it for longer. */
export const LONGER: Pool = {
  size: 1,
  keep: 60_000,
  closesAfter: 5000,
  trip: 40,
};
export const SHORTER: Pool = { ...LONGER, keep: 4000 };
/** One request opens the connection. The other follows after a quiet time. */
export const after = (quiet: number): Request[] => {
  const first = { at: 0, takes: 20 };
  return [first, { at: 4 * LONGER.trip + first.takes + quiet, takes: 20 }];
};

export function poolExample(): string {
  return [4900, 4980, 5000]
    .map((quiet) => {
      const show = (pool: Pool) => {
        const { used, result } = solve(pool, after(quiet))[1]!;
        return `${used ? 'used' : 'new'} connection, ${result}`;
      };
      return `${quiet} ms quiet: ${show(LONGER)}. With a shorter limit: ${show(SHORTER)}`;
    })
    .join('\n');
}

/** Eight requests in 80 ms, each with 50 ms of work. Connections are open. */
export const BUSY: Request[] = Array.from({ length: 8 }, (_, i) => ({
  at: 1000 + i * 10,
  takes: 30,
}));
/** What each connection does. A warm-up opens all of them first. */
export function lanes(size: number) {
  const pool: Pool = { size, keep: 60_000, closesAfter: 60_000, trip: 10 };
  const warm = Array.from({ length: size }, () => ({ at: 0, takes: 30 }));
  const results = solve(pool, [...warm, ...BUSY]).slice(size);
  const free = Array<number>(size).fill(0);
  return results.map(({ sent, done }, i) => {
    const lane = free.findIndex((f) => f <= sent);
    free[lane] = done;
    return { lane, at: BUSY[i]!.at, sent, done };
  });
}
