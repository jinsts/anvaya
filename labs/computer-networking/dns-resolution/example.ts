import { Resolver, respond, solve, type Answer, type Zone } from './model';

/** Three zones, each with a server of its own. TTLs are in seconds. */
export const ZONES: Zone[] = [
  {
    name: '.',
    negative: 86400,
    records: [{ name: 'test', type: 'NS', ttl: 172800, value: 'ns.nic.test' }],
  },
  {
    name: 'test',
    negative: 900,
    records: [
      { name: 'shop.test', type: 'NS', ttl: 3600, value: 'ns.shop.test' },
    ],
  },
  {
    name: 'shop.test',
    negative: 60,
    records: [
      { name: 'shop.test', type: 'A', ttl: 300, value: '192.0.2.10' },
      { name: 'www.shop.test', type: 'CNAME', ttl: 600, value: 'shop.test' },
      { name: 'api.shop.test', type: 'A', ttl: 30, value: '192.0.2.20' },
    ],
  },
];
export const QUERIES = [
  { at: 0, name: 'shop.test' },
  { at: 100, name: 'shop.test' },
  { at: 120, name: 'www.shop.test' },
  { at: 130, name: 'cart.shop.test' },
  { at: 150, name: 'cart.shop.test' },
  { at: 450, name: 'shop.test' },
];

export const say = ({ result, ttl, asked }: Answer) =>
  `${Array.isArray(result) ? result.join(' ') : result}, ttl ${ttl}, ` +
  (asked.length ? `asked ${asked.join(' then ')}` : 'from the cache');

export function dnsExample(): string {
  return solve(ZONES, QUERIES)
    .map((answer, i) => {
      const { at, name } = QUERIES[i]!;
      return `${at} s ${name}: ${say(answer)}`;
    })
    .join('\n');
}

/** A resolver whose clients ask every second, while a record changes. */
export function failover(ttl: number, firstAsked: number, changed: number) {
  const zone = (value: string): Zone => ({
    name: '.',
    negative: 60,
    records: [{ name: 'shop.test', type: 'A', ttl, value }],
  });
  const resolver = new Resolver();
  for (let now = firstAsked; ; now++) {
    const steps = resolver.resolve('shop.test', now);
    let step = steps.next();
    while (!step.done) {
      const right = zone(now < changed ? 'old' : 'new');
      step = steps.next(respond(right, step.value.name));
    }
    if (step.value.result[0] === 'new') return { from: firstAsked, until: now };
  }
}
/** When three resolvers first asked, and when the address changed. */
export const FIRST_ASKED = [10, 95, 195];
export const CHANGED = 200;
export const TTLS = [300, 30];
