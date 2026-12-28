import { parse, solve, type Result } from './model';

/** A first visit: the server proves who it is with a certificate. */
export const FULL = [
  'client ClientHello',
  'server ServerHello',
  'server EncryptedExtensions',
  'server Certificate',
  'server CertificateVerify',
  'server Finished',
  'client Finished',
];
/** The client's key share is of a kind that the server does not use. */
export const RETRY = [
  'client ClientHello',
  'server HelloRetryRequest',
  ...FULL,
];
/** A second visit with a ticket. */
export const RESUMED = [
  'client ClientHello pre_shared_key',
  'server ServerHello pre_shared_key',
  'server EncryptedExtensions',
  'server Finished',
  'client Finished',
];
/** A second visit that sends its request at once. */
export const EARLY = [
  'client ClientHello pre_shared_key early_data',
  'client data',
  'server ServerHello pre_shared_key',
  'server EncryptedExtensions early_data',
  'server Finished',
  'client EndOfEarlyData',
  'client Finished',
];

export const HANDSHAKES = { FULL, RETRY, RESUMED, EARLY };

/** The keys that protect each message (RFC 9846, figures 1 to 4). */
export function keysFor(
  message: string,
): 'none' | 'early' | 'handshake' | 'data' {
  const { name, type } = parse(message);
  if (/Hello/.test(type)) return 'none';
  if (name === 'client data' || type === 'EndOfEarlyData') return 'early';
  return type === 'data' ? 'data' : 'handshake';
}

function describe(result: Result): string {
  return 'alert' in result
    ? `${result.alert} at ${result.at}`
    : `${result.proof}, ${result.roundTrips} round trips`;
}

export function visitsExample(): string {
  const forgotten = FULL.filter((m) => m !== 'server CertificateVerify');
  return [
    `first visit: ${describe(solve(FULL))}`,
    `wrong group: ${describe(solve(RETRY))}`,
    `with a ticket: ${describe(solve(RESUMED))}`,
    `with early data: ${describe(solve(EARLY))}`,
    `no CertificateVerify: ${describe(solve(forgotten))}`,
  ].join('\n');
}
