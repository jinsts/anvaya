import { describe, expect, it } from 'vitest';
import { addressingExample } from './example';
import {
  DESTINATIONS,
  HOST,
  SITE,
  SITE_PREFIX,
  blockSize,
  contains,
  formatAddress,
  formatCidr,
  isPrivate,
  longestPrefixFor,
  mask,
  networkOf,
  nextStep,
  parseAddress,
  parseCidr,
  solve,
  split,
  subnet,
} from './model';

const net = (text: string) => formatCidr(networkOf(parseCidr(text)));

describe('IPv4 blocks', () => {
  it('finds the network by keeping the prefix bits', () => {
    expect(net(HOST)).toBe('10.20.0.0/18');
    expect(formatAddress({ version: 4, value: mask(4, 18) })).toBe(
      '255.255.192.0',
    );
    // RFC 4632's examples, and A Systems Approach's H1 and H2.
    expect(formatAddress({ version: 4, value: mask(4, 16) })).toBe(
      '255.255.0.0',
    );
    expect(net('192.4.31.200/20')).toBe('192.4.16.0/20');
    expect(net('128.96.34.15/25')).toBe('128.96.34.0/25');
    expect(net('128.96.34.139/25')).toBe('128.96.34.128/25');
  });

  it('gives the lesson’s host its range, and leaves out two addresses', () => {
    const s = subnet(parseCidr(HOST));
    expect(formatAddress(s.broadcast!)).toBe('10.20.63.255');
    expect(formatAddress(s.first)).toBe('10.20.0.1');
    expect(formatAddress(s.last)).toBe('10.20.63.254');
    expect(s.hosts).toBe(16382n);
    expect(blockSize(s.network)).toBe(16384n);
    // An address that ends in .255 and is an ordinary host's.
    const plain = parseAddress('10.20.1.255').value;
    expect(plain > s.first.value && plain < s.last.value).toBe(true);
  });

  it('uses both addresses of a /31 and the one of a /32', () => {
    const p2p = subnet(parseCidr('10.0.0.5/31'));
    expect([p2p.first, p2p.last].map(formatAddress)).toEqual([
      '10.0.0.4',
      '10.0.0.5',
    ]);
    expect([p2p.hosts, p2p.broadcast]).toEqual([2n, null]);
    expect(subnet(parseCidr('10.0.0.5/32')).hosts).toBe(1n);
    expect(subnet(parseCidr('10.0.0.5/30')).hosts).toBe(2n);
  });

  it('sends each destination to the link or the router', () => {
    const host = parseCidr(HOST);
    expect(DESTINATIONS.map((d) => nextStep(host, parseAddress(d)))).toEqual([
      'link',
      'router',
      'link',
      'router',
    ]);
  });

  it('lets two hosts with different prefix lengths disagree', () => {
    // The pitfall: each host uses its own prefix length.
    const wide = parseCidr('10.20.40.7/16');
    const narrow = parseCidr('10.20.64.10/18');
    expect(nextStep(wide, narrow)).toBe('link');
    expect(nextStep(narrow, wide)).toBe('router');
  });

  it('splits a block into equal blocks that cover it without overlap', () => {
    const site = parseCidr(SITE);
    const parts = split(site, SITE_PREFIX);
    expect(parts.map(formatCidr)).toEqual([
      '10.20.0.0/18',
      '10.20.64.0/18',
      '10.20.128.0/18',
      '10.20.192.0/18',
    ]);
    expect(parts.reduce((sum, p) => sum + blockSize(p), 0n)).toBe(
      blockSize(site),
    );
    expect(parts.every((p) => contains(site, p))).toBe(true);
    expect(split(site, 16)).toEqual([site]);
    expect(() => split(site, 15)).toThrow(RangeError);
    expect(() => split(site, 33)).toThrow(RangeError);
    expect(() => split(parseCidr('fd00::/8'), 64)).toThrow(RangeError);
  });

  it('finds the smallest subnet with room for the hosts', () => {
    // The second prediction: 50 hosts, and the third such subnet.
    expect(longestPrefixFor(50)).toBe(26);
    const third = split(parseCidr('10.20.64.0/24'), 26)[2]!;
    const s = subnet(third);
    expect(formatCidr(third)).toBe('10.20.64.128/26');
    expect([s.first, s.last].map(formatAddress)).toEqual([
      '10.20.64.129',
      '10.20.64.190',
    ]);
    // 62 hosts fit a /26 and 63 need a /25.
    expect([62, 63, 254, 255].map(longestPrefixFor)).toEqual([26, 25, 24, 23]);
    expect([1, 2].map(longestPrefixFor)).toEqual([32, 31]);
    expect(() => longestPrefixFor(0)).toThrow(RangeError);
  });

  it('recognizes RFC 1918’s private ranges at their edges', () => {
    const p = (text: string) => isPrivate(parseAddress(text));
    expect(['10.0.0.0', '172.16.0.0', '192.168.255.255'].map(p)).toEqual([
      true,
      true,
      true,
    ]);
    // 172.16.0.0/12 ends at 172.31.255.255.
    expect(['172.31.255.255', '172.32.0.0', '172.15.255.255'].map(p)).toEqual([
      true,
      false,
      false,
    ]);
    expect(p('fd00::1')).toBe(false);
  });
});

describe('IPv6 text and blocks', () => {
  const canonical = (text: string) => formatAddress(parseAddress(text));

  it('shortens addresses as RFC 5952 says, on its own examples', () => {
    expect(canonical('2001:0db8::0001')).toBe('2001:db8::1');
    expect(canonical('2001:db8:0:0:0:0:2:1')).toBe('2001:db8::2:1');
    expect(canonical('2001:db8::1:1:1:1:1')).toBe('2001:db8:0:1:1:1:1:1');
    expect(canonical('2001:0:0:1:0:0:0:1')).toBe('2001:0:0:1::1');
    expect(canonical('2001:db8:0:0:1:0:0:1')).toBe('2001:db8::1:0:0:1');
    expect(['0:0:0:0:0:0:0:0', '::1', '1::'].map(canonical)).toEqual([
      '::',
      '::1',
      '1::',
    ]);
  });

  it('finds an IPv6 block, on RFC 4291’s own example', () => {
    expect(net('2001:0DB8:0:CD30:123:4567:89AB:CDEF/60')).toBe(
      '2001:db8:0:cd30::/60',
    );
    const s = subnet(parseCidr('2001:db8:0:40::7/64'));
    expect(s.broadcast).toBeNull();
    expect(s.hosts).toBe(2n ** 64n);
    // A /56 holds 256 subnets of /64.
    expect(split(parseCidr('2001:db8::/56'), 64)).toHaveLength(256);
  });
});

describe('refusals and references', () => {
  it('refuses malformed text and mixed versions', () => {
    for (const text of ['10.0.0', '10.0.0.0.0', '10.0.0.x', '010.0.0.1', ''])
      expect(() => parseAddress(text)).toThrow(RangeError);
    for (const text of [
      ':::',
      '1:2:3:4:5:6:7:8:9',
      '12345::',
      '::ffff:1.2.3.4',
      '1::2%eth0',
      '1:2:3:4::5:6:7:8',
    ])
      expect(() => parseAddress(text)).toThrow(RangeError);
    for (const text of [
      '10.0.0.0/',
      '10.0.0.0/-1',
      '10.0.0.0/8/8',
      '10.0.0.0/255.0.0.0',
    ])
      expect(() => parseCidr(text)).toThrow(RangeError);
    expect(() => solve('10.0.0.0/8', '::1')).toThrow(RangeError);
  });

  it('agrees with a reference that compares bits as text', () => {
    // Seeded, so a failure repeats.
    let seed = 7;
    const random = (n: number) => {
      seed = (seed * 48271) % 2147483647;
      return seed % n;
    };
    const bits = (text: string) =>
      text
        .split('.')
        .map((o) => Number(o).toString(2).padStart(8, '0'))
        .join('');
    for (let i = 0; i < 500; i++) {
      const a = Array.from({ length: 4 }, () => random(256));
      const b = a.map((o) => (random(3) ? o : random(256)));
      const prefix = random(33);
      const same =
        bits(a.join('.')).slice(0, prefix) ===
        bits(b.join('.')).slice(0, prefix);
      expect(solve(`${a.join('.')}/${prefix}`, b.join('.')).contains).toBe(
        same,
      );
    }
  });

  it('answers card 01 as the lesson says', () => {
    expect(solve('172.16.37.200/20', '172.16.48.1')).toEqual({
      network: '172.16.32.0/20',
      broadcast: '172.16.47.255',
      hosts: 4094n,
      contains: false,
    });
  });

  it('answers the README’s example', () => {
    expect(solve('10.0.0.1/24', '10.0.0.2')).toEqual({
      network: '10.0.0.0/24',
      broadcast: '10.0.0.255',
      hosts: 254n,
      contains: true,
    });
  });

  it('backs the concept check and the count of /64s in a /56', () => {
    const host = parseCidr('192.168.5.100/26');
    expect(nextStep(host, parseAddress('192.168.5.70'))).toBe('link');
    expect(nextStep(host, parseAddress('192.168.5.130'))).toBe('router');
    expect(split(parseCidr('2001:db8::/56'), 64)).toHaveLength(256);
  });

  it('prints the lesson’s output', () => {
    expect(addressingExample()).toBe(
      [
        '10.20.40.7/18: network 10.20.0.0/18, broadcast 10.20.63.255, hosts 10.20.0.1 to 10.20.63.254 (16382)',
        'to 10.20.63.10: link',
        'to 10.20.64.10: router',
        'to 10.20.0.1: link',
        'to 10.21.40.7: router',
        '10.20.0.0/16 in /18s: 10.20.0.0/18, 10.20.64.0/18, 10.20.128.0/18, 10.20.192.0/18',
        '50 hosts need a /26',
        '2001:DB8:0:0040:0:0:0:0007/64: network 2001:db8:0:40::/64',
      ].join('\n'),
    );
  });
});
