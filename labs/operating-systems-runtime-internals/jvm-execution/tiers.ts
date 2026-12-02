// Which tier runs a method's calls as the JVM warms up, and what they cost.
//
// Assumptions, from the java command's documentation and Oracle's HotSpot
// performance notes: bytecode starts in the interpreter; with tiered
// compilation a hot method is compiled first by the client compiler with
// profiling (tier 3), and once that profile shows it is hot enough, by the
// optimizing server compiler (tier 4); -Xint keeps everything interpreted.
// Here a method moves to tier 3 after `tier3At` calls and to tier 4 after
// `tier4At`, compilation is instant, and a deoptimization after a given call
// sends it back to the interpreter and restarts its count. The thresholds
// and costs are illustrative, not HotSpot's. Left out: loop (back-edge)
// counters, on-stack replacement, inlining and compile queues.

export type Tier = 0 | 3 | 4;

export interface Policy {
  tier3At: number;
  tier4At: number;
  /** Cost of one call at each tier, in ns. */
  cost: Record<Tier, number>;
  /** Calls after which the compiled code is thrown away. */
  deoptAfter?: number[];
  /** -Xint: never compile. */
  interpretOnly?: boolean;
}

export interface Segment {
  first: number;
  last: number;
  tier: Tier;
}

export function warmUp(
  calls: number,
  policy: Policy,
): { segments: Segment[]; cost: number } {
  const {
    tier3At,
    tier4At,
    cost,
    deoptAfter = [],
    interpretOnly = false,
  } = policy;
  if (!(Number.isInteger(calls) && calls >= 0))
    throw new RangeError('calls must be a whole number, not negative');
  if (!(
    Number.isInteger(tier3At) &&
    tier3At >= 1 &&
    Number.isInteger(tier4At) &&
    tier4At > tier3At
  ))
    throw new RangeError(
      'thresholds must be whole numbers with 1 <= tier3At < tier4At',
    );
  for (const t of [0, 3, 4] as const)
    if (!(cost[t] >= 0))
      throw new RangeError(`cost of tier ${t} must not be negative`);
  const segments: Segment[] = [];
  let count = 0;
  let total = 0;
  for (let call = 1; call <= calls; call++) {
    const tier: Tier = interpretOnly
      ? 0
      : count >= tier4At
        ? 4
        : count >= tier3At
          ? 3
          : 0;
    total += cost[tier];
    const last = segments.at(-1);
    if (last && last.tier === tier && last.last === call - 1) last.last = call;
    else segments.push({ first: call, last: call, tier });
    count++;
    if (deoptAfter.includes(call)) count = 0;
  }
  return { segments, cost: total };
}

/** Illustrative: calls 2,000, compiled at 200 and 1,500 calls. */
export const EXAMPLE: Policy = {
  tier3At: 200,
  tier4At: 1500,
  cost: { 0: 350, 3: 100, 4: 25 },
};

export function warmUpExample(): string {
  const show = (label: string, policy: Policy) => {
    const r = warmUp(2000, policy);
    const parts = r.segments.map((s) => `${s.first}-${s.last} tier ${s.tier}`);
    return `${label}: ${parts.join(', ')}; ${r.cost / 1000} µs in all`;
  };
  return [
    show('tiered', EXAMPLE),
    show('interpreter only', { ...EXAMPLE, interpretOnly: true }),
    show('deoptimized after call 1,800', { ...EXAMPLE, deoptAfter: [1800] }),
  ].join('\n');
}
