import {
  DESTINATIONS,
  HOST,
  SITE,
  SITE_PREFIX,
  formatAddress,
  formatCidr,
  longestPrefixFor,
  nextStep,
  parseAddress,
  parseCidr,
  split,
  subnet,
} from './model';

// TypeScript 6 / Node 24. Each line comes from the tested model.
export function addressingExample(): string {
  const host = parseCidr(HOST);
  const s = subnet(host);
  return [
    `${HOST}: network ${formatCidr(s.network)}, broadcast ${formatAddress(s.broadcast!)}, hosts ${formatAddress(s.first)} to ${formatAddress(s.last)} (${s.hosts})`,
    ...DESTINATIONS.map((d) => `to ${d}: ${nextStep(host, parseAddress(d))}`),
    `${SITE} in /${SITE_PREFIX}s: ${split(parseCidr(SITE), SITE_PREFIX).map(formatCidr).join(', ')}`,
    `50 hosts need a /${longestPrefixFor(50)}`,
    `2001:DB8:0:0040:0:0:0:0007/64: network ${formatCidr(subnet(parseCidr('2001:DB8:0:0040:0:0:0:0007/64')).network)}`,
  ].join('\n');
}
