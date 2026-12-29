/**
 * What one HTTP cache does with requests for one address, as RFC 9111 says. The
 * origin answers at once, always with the same rules, and gets new content at
 * some moments. Times are in seconds. A cache may guess how long an answer
 * without a rule is fresh; this one does not.
 */
export interface Response {
  /** Such as "max-age=60, s-maxage=600". */
  cacheControl?: string;
  /** Whether the answer has an ETag that changes with the content. */
  etag?: boolean;
  /** The names of the request fields that the answer depends on. */
  vary?: string[];
}
export interface Request {
  at: number;
  fields?: Record<string, string>;
}
export interface Result {
  /** hit: from the cache. 304: still valid. 200: from the origin. */
  result: 'hit' | '304' | '200';
  /** Which content the client gets. The first is 1. */
  version: number;
}

export function directives(text = ''): Map<string, string> {
  return new Map(
    text
      .split(',')
      .map((part) => part.trim())
      .filter((part) => part !== '')
      .map((part) => {
        const [name, value = ''] = part.split('=');
        return [name!.toLowerCase(), value.replaceAll('"', '')];
      }),
  );
}

/** For how long an answer is fresh, or nothing if it must not be stored. */
export function lifetime(response: Response, shared: boolean) {
  const rules = directives(response.cacheControl);
  if (rules.has('no-store')) return undefined;
  if (shared && rules.has('private')) return undefined;
  if (rules.has('no-cache')) return 0;
  const value =
    (shared ? rules.get('s-maxage') : undefined) ?? rules.get('max-age');
  if (value === undefined) return 0;
  if (!/^\d+$/.test(value)) throw new RangeError(`Not a time: ${value}`);
  return Number(value);
}

/** `changes` are the moments when the origin gets new content. */
export function solve(
  shared: boolean,
  response: Response,
  changes: number[],
  requests: Request[],
): Result[] {
  const fresh = lifetime(response, shared);
  const names = (response.vary ?? []).map((name) => name.toLowerCase());
  /** One stored answer for each combination of the fields in Vary. */
  const stored = new Map<string, { version: number; since: number }>();
  let clock = -Infinity;

  return requests.map(({ at, fields = {} }) => {
    if (at < clock) throw new RangeError('Time runs backwards');
    clock = at;
    const version = 1 + changes.filter((change) => change <= at).length;
    if (fresh === undefined || names.includes('*'))
      return { result: '200', version };

    const sent = new Map(
      Object.entries(fields).map(([name, value]) => [
        name.toLowerCase(),
        value,
      ]),
    );
    const key = JSON.stringify(names.map((name) => sent.get(name) ?? null));
    const old = stored.get(key);
    if (old && at - old.since < fresh)
      return { result: 'hit', version: old.version };
    stored.set(key, { version, since: at });
    const same = old?.version === version && response.etag;
    return { result: same ? '304' : '200', version };
  });
}
