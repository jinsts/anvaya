/**
 * A resolver that finds addresses by asking authoritative servers from the root
 * down, and keeps what it learns for as long as the TTLs allow (RFC 1034,
 * section 5.3.3, and RFC 2308 for negative answers).
 *
 * One server stands for each zone, and a delegation names the zone below it.
 * Servers always answer. Only addresses (A) are asked for, and names are
 * written without the last dot. Times and TTLs are in seconds.
 */
export interface Entry {
  name: string;
  type: 'A' | 'CNAME' | 'NS';
  ttl: number;
  value: string;
}
export interface Zone {
  /** `.` is the root. */
  name: string;
  /** How long an answer "there is no such name or address" may be kept. */
  negative: number;
  records: Entry[];
}
export interface Reply {
  kind: 'answer' | 'referral' | 'NXDOMAIN' | 'NODATA';
  /** The records of the answer, or the NS record of a referral. */
  records: Entry[];
  /** For NXDOMAIN and NODATA: the name they are about, and for how long. */
  missing?: { name: string; ttl: number };
}
export interface Answer {
  result: string[] | 'NXDOMAIN' | 'NODATA' | 'SERVFAIL';
  /** How long the client may keep the result. */
  ttl: number;
  /** The zones whose servers were asked, in order. */
  asked: string[];
}

/** Whether `name` is `zone` or a name below it. */
export function within(name: string, zone: string): boolean {
  return zone === '.' || name === zone || name.endsWith(`.${zone}`);
}

/** What the server of `zone` says about the address of `name`. */
export function respond(zone: Zone, name: string): Reply {
  const records: Entry[] = [];
  for (;;) {
    const here = (type: Entry['type'], owner = name) =>
      zone.records.filter((r) => r.type === type && r.name === owner);
    const below = zone.records.find(
      (r) => r.type === 'NS' && r.name !== zone.name && within(name, r.name),
    );
    if (below) {
      // The rest of the answer is another server's business.
      return records.length > 0
        ? { kind: 'answer', records }
        : { kind: 'referral', records: here('NS', below.name) };
    }
    const alias = here('CNAME')[0];
    if (alias && !records.includes(alias)) {
      records.push(alias);
      if (!within(alias.value, zone.name)) return { kind: 'answer', records };
      name = alias.value;
      continue;
    }
    // The chain of aliases has come back to where it was.
    if (alias) return { kind: 'answer', records };
    const addresses = here('A');
    if (addresses.length > 0)
      return { kind: 'answer', records: [...records, ...addresses] };
    // A name exists if there is anything at it or below it.
    const exists =
      name === zone.name || zone.records.some((r) => within(r.name, name));
    return {
      kind: exists ? 'NODATA' : 'NXDOMAIN',
      records,
      missing: { name, ttl: zone.negative },
    };
  }
}

interface Kept {
  records: Entry[];
  missing?: 'NXDOMAIN' | 'NODATA';
  until: number;
}

export class Resolver {
  #cache = new Map<string, Kept>();

  /** What the cache holds at a time, as `name type` and the seconds left. */
  held(now: number): { what: string; left: number }[] {
    return [...this.#cache]
      .filter(([, kept]) => now < kept.until)
      .map(([what, kept]) => ({ what, left: kept.until - now }));
  }

  /**
   * Finds the addresses of a name. It yields the zone to ask and the name, and
   * has to be given the reply, so that a real network can stand behind it.
   */
  *resolve(
    query: string,
    now: number,
  ): Generator<{ zone: string; name: string }, Answer, Reply | undefined> {
    let name = query.toLowerCase();
    const asked: string[] = [];
    const seen = new Set<string>();
    // What this query has learned may be used for it, even with a TTL of 0.
    const learned = new Map<string, Kept>();
    let ttl = Infinity;
    const find = (what: string): Kept | undefined => {
      const kept = this.#cache.get(what);
      return learned.get(what) ?? (kept && now < kept.until ? kept : undefined);
    };
    const keep = (what: string, kept: Omit<Kept, 'until'>, ttl: number) => {
      learned.set(what, { ...kept, until: now + ttl });
      this.#cache.set(what, { ...kept, until: now + ttl });
    };
    const fail: Answer = { result: 'SERVFAIL', ttl: 0, asked };

    for (;;) {
      // 1. Is the answer in the cache?
      const direct = find(`${name} A`);
      if (direct) {
        ttl = Math.min(ttl, direct.until - now);
        const result = direct.missing ?? direct.records.map((r) => r.value);
        return { result, ttl, asked };
      }
      const alias = find(`${name} CNAME`);
      if (alias) {
        if (seen.has(name)) return fail;
        seen.add(name);
        ttl = Math.min(ttl, alias.until - now);
        name = alias.records[0]!.value;
        continue;
      }
      // 2. Which known server is closest to the name?
      let zone = name;
      while (zone !== '.' && !find(`${zone} NS`))
        zone = zone.includes('.') ? zone.slice(zone.indexOf('.') + 1) : '.';
      // 3. Ask it.
      asked.push(zone);
      const reply = yield { zone, name };
      if (!reply) return fail;
      // 4. Keep everything it said.
      const sets = new Map<string, Entry[]>();
      for (const record of reply.records) {
        const what = `${record.name} ${record.type}`;
        sets.set(what, [...(sets.get(what) ?? []), record]);
      }
      for (const [what, records] of sets)
        keep(what, { records }, Math.min(...records.map((r) => r.ttl)));
      if (reply.missing) {
        const { name: absent, ttl } = reply.missing;
        const missing = reply.kind as 'NXDOMAIN' | 'NODATA';
        keep(`${absent} A`, { records: [], missing }, ttl);
      }
    }
  }
}

/** Answers clients' queries one after another, all with the same cache. */
export function solve(
  zones: Zone[],
  queries: { at: number; name: string }[],
): Answer[] {
  if (!zones.some((zone) => zone.name === '.'))
    throw new RangeError('There is no root zone to start from');
  if (queries.some(({ at }, i) => i > 0 && at < queries[i - 1]!.at))
    throw new RangeError('The queries must be in the order of time');
  const resolver = new Resolver();
  return queries.map(({ at, name }) => {
    const steps = resolver.resolve(name, at);
    let step = steps.next();
    while (!step.done) {
      const { zone: wanted, name } = step.value;
      const zone = zones.find((z) => z.name === wanted);
      step = steps.next(zone && respond(zone, name));
    }
    return step.value;
  });
}
