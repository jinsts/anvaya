/**
 * IP addresses and prefixes as numbers (TypeScript 6 / Node 24).
 *
 * An IPv4 address is a 32-bit number and an IPv6 address a 128-bit one; a
 * prefix length says how many leading bits name the network (RFC 4632, RFC
 * 4291). Everything else is arithmetic on those bits. BigInt holds both
 * sizes exactly.
 *
 * Assumptions: an IPv4 subnet's first address names the network and its last
 * is the directed broadcast, so neither goes to a host, except in a /31
 * point-to-point link (RFC 3021) and a /32, which is one address. IPv6 has
 * no broadcast, so all of a block's addresses are counted. Addresses that a
 * cloud provider or a router reserves are not subtracted. IPv6 text with an
 * embedded IPv4 address or a zone, and masks written as 255.255.0.0, are
 * refused.
 */
export type Version = 4 | 6;
export interface Address {
  version: Version;
  value: bigint;
}
/** An address with its prefix length: a host's setting or a block. */
export interface Cidr extends Address {
  prefix: number;
}

export const bitsIn = (version: Version) => (version === 4 ? 32 : 128);

export function parseAddress(text: string): Address {
  if (text.includes(':')) return { version: 6, value: parseV6(text) };
  const parts = text.split('.');
  // A leading zero is refused: some programs read 010 as octal 8.
  if (
    parts.length !== 4 ||
    !parts.every((p) => /^(0|[1-9]\d{0,2})$/.test(p) && Number(p) <= 255)
  )
    throw new RangeError(`Not an IP address: ${text}`);
  return {
    version: 4,
    value: parts.reduce((sum, p) => sum * 256n + BigInt(p), 0n),
  };
}

function parseV6(text: string): bigint {
  const refuse = () => new RangeError(`Not an IP address: ${text}`);
  const halves = text.split('::');
  if (halves.length > 2) throw refuse();
  const groups = halves.map((half) => (half === '' ? [] : half.split(':')));
  if (!groups.flat().every((g) => /^[0-9a-f]{1,4}$/i.test(g))) throw refuse();
  const written = groups.flat().length;
  // "::" stands for one or more groups of zeros; without it, all 8 are there.
  if (halves.length === 2 ? written > 7 : written !== 8) throw refuse();
  const all = [
    ...groups[0]!,
    ...Array<string>(8 - written).fill('0'),
    ...(groups[1] ?? []),
  ];
  return all.reduce((sum, g) => sum * 65536n + BigInt(`0x${g}`), 0n);
}

/** Canonical text: dotted decimal, or RFC 5952 for IPv6. */
export function formatAddress({ version, value }: Address): string {
  if (version === 4)
    return [24n, 16n, 8n, 0n].map((s) => (value >> s) & 255n).join('.');
  const groups = Array.from({ length: 8 }, (_, i) =>
    ((value >> BigInt(112 - 16 * i)) & 0xffffn).toString(16),
  );
  // "::" replaces the longest run of zero groups, the first if two tie, and
  // never a single group.
  let best = { start: 0, length: 1 };
  for (let i = 0; i < 8; i++) {
    let length = 0;
    while (groups[i + length] === '0') length++;
    if (length > best.length) best = { start: i, length };
  }
  if (best.length === 1) return groups.join(':');
  return `${groups.slice(0, best.start).join(':')}::${groups
    .slice(best.start + best.length)
    .join(':')}`;
}

export function parseCidr(text: string): Cidr {
  const [address, length, ...rest] = text.split('/');
  if (rest.length || !/^(0|[1-9]\d{0,2})$/.test(length ?? ''))
    throw new RangeError(`Not a CIDR block: ${text}`);
  const parsed = parseAddress(address!);
  const prefix = Number(length);
  if (prefix > bitsIn(parsed.version))
    throw new RangeError(`Prefix length out of range: ${text}`);
  return { ...parsed, prefix };
}

export const formatCidr = (cidr: Cidr) =>
  `${formatAddress(cidr)}/${cidr.prefix}`;

/** The mask: `prefix` ones, then zeros. */
export function mask(version: Version, prefix: number): bigint {
  const host = BigInt(bitsIn(version) - prefix);
  return ((1n << BigInt(prefix)) - 1n) << host;
}

/** The block an address with a prefix length belongs to: address AND mask. */
export const networkOf = (cidr: Cidr): Cidr => ({
  ...cidr,
  value: cidr.value & mask(cidr.version, cidr.prefix),
});

export const blockSize = ({ version, prefix }: Cidr) =>
  1n << BigInt(bitsIn(version) - prefix);

const last = (cidr: Cidr) => networkOf(cidr).value + blockSize(cidr) - 1n;

export interface Subnet {
  network: Cidr;
  /** The directed broadcast address; null where there is none. */
  broadcast: Address | null;
  /** Addresses a host may use, and the first and last of them. */
  hosts: bigint;
  first: Address;
  last: Address;
}

export function subnet(cidr: Cidr): Subnet {
  const { version, prefix } = cidr;
  const network = networkOf(cidr);
  const special = version === 4 && prefix <= 30;
  const at = (value: bigint): Address => ({ version, value });
  return {
    network,
    broadcast: special ? at(last(cidr)) : null,
    hosts: blockSize(cidr) - (special ? 2n : 0n),
    first: at(network.value + (special ? 1n : 0n)),
    last: at(last(cidr) - (special ? 1n : 0n)),
  };
}

/** Whether an address has the block's leading bits. */
export function contains(cidr: Cidr, address: Address): boolean {
  if (cidr.version !== address.version)
    throw new RangeError('An IPv4 and an IPv6 address cannot be compared');
  return (
    (address.value & mask(cidr.version, cidr.prefix)) === networkOf(cidr).value
  );
}

/** A host's own decision for a destination, with its own prefix length. */
export const nextStep = (host: Cidr, destination: Address) =>
  contains(host, destination) ? 'link' : 'router';

/** Every block of a longer prefix length inside this one, in order. */
export function split(cidr: Cidr, prefix: number): Cidr[] {
  if (
    !Number.isInteger(prefix) ||
    prefix < cidr.prefix ||
    prefix > bitsIn(cidr.version)
  )
    throw new RangeError('A block splits only into the same or longer prefix');
  if (prefix - cidr.prefix > 16)
    throw new RangeError('More than 65,536 blocks');
  const { version, value } = networkOf(cidr);
  const size = blockSize({ ...cidr, prefix });
  return Array.from({ length: 2 ** (prefix - cidr.prefix) }, (_, i) => ({
    version,
    value: value + BigInt(i) * size,
    prefix,
  }));
}

/** The longest IPv4 prefix length whose subnet has room for `hosts`. */
export function longestPrefixFor(hosts: number): number {
  if (!Number.isInteger(hosts) || hosts < 1 || hosts > 2 ** 32 - 2)
    throw new RangeError('A subnet needs 1 to 4,294,967,294 hosts');
  let prefix = 32;
  while (subnet({ version: 4, value: 0n, prefix }).hosts < BigInt(hosts))
    prefix--;
  return prefix;
}

/** RFC 1918's three blocks of private IPv4 addresses. */
export const PRIVATE_BLOCKS = ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16'];
export const isPrivate = (address: Address) =>
  address.version === 4 &&
  PRIVATE_BLOCKS.some((block) => contains(parseCidr(block), address));

/** The contract's form of the question: a block and one address. */
export function solve(cidr: string, address: string) {
  const block = parseCidr(cidr);
  const { network, broadcast, hosts } = subnet(block);
  return {
    network: formatCidr(network),
    broadcast: broadcast && formatAddress(broadcast),
    hosts,
    contains: contains(block, parseAddress(address)),
  };
}

/** The lesson's network, its split, and the two services in the hook. */
export const SITE = '10.20.0.0/16';
export const SITE_PREFIX = 18;
export const HOST = '10.20.40.7/18';
export const DESTINATIONS = [
  '10.20.63.10',
  '10.20.64.10',
  '10.20.0.1',
  '10.21.40.7',
];
