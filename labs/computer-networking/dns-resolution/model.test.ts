import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  CHANGED,
  FIRST_ASKED,
  QUERIES,
  TTLS,
  ZONES,
  dnsExample,
  failover,
} from './example';
import { Resolver, respond, solve, within } from './model';
import { SERVERS, record, referrals, section } from './recording';
import { decode, encode, numberOf, type Message } from './wire';

const recorded = readFileSync(
  'labs/computer-networking/dns-resolution/dns.txt',
  'utf8',
);

describe('the recorded servers', () => {
  it('answer like the model, zone by zone', () => {
    referrals(recorded).forEach(({ zone, records }, i) => {
      const reply = respond(ZONES[i]!, 'shop.test');
      expect(ZONES[i]!.name).toBe(zone);
      expect(records[0]).toEqual(reply.records[0]);
      expect(reply.kind).toBe(zone === 'shop.test' ? 'answer' : 'referral');
    });
    // A referral also brings the address of the server that it names.
    const [root, test] = referrals(recorded);
    expect(root!.records[1]!.value).toBe(SERVERS.test);
    expect(test!.records[1]!.value).toBe(SERVERS['shop.test']);
  });

  it('are asked once, and then the cache answers', () => {
    const lines = section(recorded, 'the resolver, asked twice for shop.test');
    const [first, second] = solve(ZONES, QUERIES);
    expect(record(lines[0]!).ttl).toBe(first!.ttl);
    expect(lines[1]).toBe(`asked: ${first!.asked.join(' ')}`);
    expect(second!.asked).toEqual([]);
    expect(lines[2]).toMatch(/less than 300/);
    expect(lines[3]).toBe('asked: nobody');
  });

  it('are not heard until the old answers have expired', () => {
    const change = section(recorded, 'the address of api.shop.test changes');
    expect(change.slice(2)).toEqual([
      'right after the change: 192.0.2.20',
      '10.0.0.3 says: 192.0.2.99',
      'after its 5 seconds: 192.0.2.99',
      'asked: shop.test',
    ]);
    expect(section(recorded, 'a name that comes too late')).toEqual([
      'NXDOMAIN',
      'right after it was added: NXDOMAIN',
      'after the 5 seconds of the zone: 192.0.2.30',
    ]);
  });

  it('need two packets, a second try, or TCP', () => {
    const packets = section(recorded, 'the packets of one question');
    expect(packets.filter((l) => l.startsWith('IP')).length).toBe(2);
    expect(packets.join()).toMatch(/shop\.test\. \(27\)/);
    expect(packets.join()).toMatch(/192\.0\.2\.10 \(52\)/);
    expect(section(recorded, 'a question gets lost')).toEqual([
      ';; communications error to 10.0.0.3#53: timed out',
      'shop.test. 300 IN A 192.0.2.10',
    ]);
    expect(section(recorded, 'an answer that is too large')).toEqual([
      'addresses: 40',
      'pool.shop.test UDP',
      'pool.shop.test TCP',
    ]);
  });
});

describe('the resolver', () => {
  it('prints the lesson’s example', () =>
    expect(dnsExample()).toBe(
      [
        '0 s shop.test: 192.0.2.10, ttl 300, asked . then test then shop.test',
        '100 s shop.test: 192.0.2.10, ttl 200, from the cache',
        '120 s www.shop.test: 192.0.2.10, ttl 300, asked shop.test',
        '130 s cart.shop.test: NXDOMAIN, ttl 60, asked shop.test',
        '150 s cart.shop.test: NXDOMAIN, ttl 40, from the cache',
        '450 s shop.test: 192.0.2.10, ttl 300, asked shop.test',
      ].join('\n'),
    ));

  it('holds nothing past its time', () => {
    const resolver = new Resolver();
    const steps = resolver.resolve('shop.test', 0);
    let step = steps.next();
    while (!step.done) {
      const { zone, name } = step.value;
      step = steps.next(
        respond(
          ZONES.find((z) => z.name === zone)!,
          name,
        ),
      );
    }
    const names = (now: number) => resolver.held(now).map((h) => h.what);
    expect(names(299)).toEqual(['test NS', 'shop.test NS', 'shop.test A']);
    expect(names(300)).toEqual(['test NS', 'shop.test NS']);
    expect(names(3600)).toEqual(['test NS']);
  });

  it('keeps an old address for at most one TTL after a change', () => {
    for (const ttl of [0, 1, 30, 300])
      for (let first = 0; first < 200; first += 7) {
        const { until } = failover(ttl, first, 200);
        expect(until).toBeGreaterThanOrEqual(200);
        expect(until).toBeLessThan(200 + Math.max(ttl, 1));
      }
    const seen = TTLS.map((ttl) =>
      FIRST_ASKED.map((first) => failover(ttl, first, CHANGED).until),
    );
    expect(seen).toEqual([
      [310, 395, 495],
      [220, 215, 225],
    ]);
  });

  it('compares whole labels', () => {
    expect(within('a.shop.test', 'shop.test')).toBe(true);
    expect(within('workshop.test', 'shop.test')).toBe(false);
    expect(within('test', '.')).toBe(true);
  });
});

it('reads back the messages it writes', () => {
  const message: Message = {
    id: 40_000,
    response: true,
    authoritative: true,
    truncated: false,
    recursionDesired: true,
    recursionAvailable: false,
    code: 3,
    question: { name: 'cart.shop.test', type: numberOf('A') },
    answer: [
      { name: 'www.shop.test', type: 'CNAME', ttl: 600, value: 'shop.test' },
      { name: 'shop.test', type: 'A', ttl: 300, value: '192.0.2.255' },
    ],
    authority: [{ name: 'shop.test', type: 'SOA', ttl: 60, value: '60' }],
    additional: [{ name: '.', type: 'NS', ttl: 5, value: 'ns.nic.test' }],
  };
  expect(decode(encode(message))).toEqual(message);
  // A question for shop.test has as many bytes as tcpdump counted.
  const question = { name: 'shop.test', type: numberOf('A') };
  expect(encode({ id: 1, question }).length).toBe(27);
});
