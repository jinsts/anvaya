import { expect, it } from 'vitest';
// solve(cidr, address) reads a block such as '10.20.40.7/18', whose address
// need not be the block's first, and returns
//   network    the block in CIDR notation, starting at its first address
//   broadcast  its last address for IPv4 prefixes of 0 to 30, otherwise null
//   hosts      how many addresses hosts may use, as a bigint: all but the
//              network and broadcast addresses for IPv4 prefixes of 0 to 30,
//              and every address for /31, /32 and IPv6
//   contains   whether `address` is in the block
// IPv4 is written in dotted decimal without leading zeros. IPv6 input is
// eight groups of 1 to 4 hexadecimal digits, with "::" once at most for one
// or more groups of zeros; output follows RFC 5952: lowercase, no leading
// zeros, and "::" for the longest run of two or more zero groups, the first
// if two tie. Refuse with a RangeError: anything else, a prefix length that
// is missing, has a leading zero or is longer than the address, and a block
// and address of different versions.
type Answer = {
  network: string;
  broadcast: string | null;
  hosts: bigint;
  contains: boolean;
};
export function contracts(solve: (cidr: string, address: string) => Answer) {
  it('unseen case 1', () =>
    expect(solve('192.168.7.130/25', '192.168.7.127')).toEqual({
      network: '192.168.7.128/25',
      broadcast: '192.168.7.255',
      hosts: 126n,
      contains: false,
    }));
  it('unseen case 2', () =>
    // The boundary falls inside the second octet.
    expect(solve('172.29.3.4/12', '172.31.255.254')).toEqual({
      network: '172.16.0.0/12',
      broadcast: '172.31.255.255',
      hosts: 1048574n,
      contains: true,
    }));
  it('unseen case 3', () =>
    expect(solve('198.51.100.9/31', '198.51.100.8')).toEqual({
      network: '198.51.100.8/31',
      broadcast: null,
      hosts: 2n,
      contains: true,
    }));
  it('unseen case 4', () =>
    expect(solve('203.0.113.5/32', '203.0.113.4')).toEqual({
      network: '203.0.113.5/32',
      broadcast: null,
      hosts: 1n,
      contains: false,
    }));
  it('unseen case 5', () =>
    // The first bit is set, which 32-bit signed arithmetic gets wrong.
    expect(solve('240.1.2.3/1', '127.255.255.255')).toEqual({
      network: '128.0.0.0/1',
      broadcast: '255.255.255.255',
      hosts: 2147483646n,
      contains: false,
    }));
  it('unseen case 6', () =>
    expect(
      solve('2001:DB8:0:CD30:123:4567:89AB:CDEF/60', '2001:db8:0:cd3f::1'),
    ).toEqual({
      network: '2001:db8:0:cd30::/60',
      broadcast: null,
      hosts: 2n ** 68n,
      contains: true,
    }));
  it('unseen case 7', () => {
    // Two runs of zero groups tie; a single zero group is not shortened.
    expect(solve('fd00:0:0:1:0:0:1:1/128', 'fd00::1:0:0:1:1')).toEqual({
      network: 'fd00::1:0:0:1:1/128',
      broadcast: null,
      hosts: 1n,
      contains: true,
    });
    expect(solve('fd00:1:0:1:1:1:1:1/128', '::').network).toBe(
      'fd00:1:0:1:1:1:1:1/128',
    );
  });
  it('unseen case 8', () => {
    const bad: [string, string][] = [
      ['10.0.0.0/33', '10.0.0.1'],
      ['10.0.0.0', '10.0.0.1'],
      ['10.0.0.0/08', '10.0.0.1'],
      ['10.0.0/8', '10.0.0.1'],
      ['10.0.0.0/8', '10.0.0.256'],
      ['10.0.0.0/8', '10.0.0.01'],
      ['fd00::/129', 'fd00::1'],
      ['fd00::1::/64', 'fd00::1'],
      ['fd00::/64', 'fd00:1:2:3:4:5:6'],
      ['fd00::/64', '10.0.0.1'],
    ];
    for (const [cidr, address] of bad)
      expect(() => solve(cidr, address)).toThrow(RangeError);
  });
}
