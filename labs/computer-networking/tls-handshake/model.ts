/**
 * Follows the messages of one TLS 1.3 handshake (RFC 9846, sections 2 and 4)
 * and reports how the server proved who it is, and how many round trips the
 * client waited before the server could read its first data.
 *
 * It checks the order of messages, not their contents: keys, signatures and
 * certificates count as valid. Every ClientHello and ServerHello carries a key
 * share, so only the extensions of a second visit are written, as in 'server
 * ServerHello pre_shared_key'. Tickets, key updates and alerts that come after
 * the handshake are left out.
 */
export type Result =
  | { proof: 'certificate' | 'ticket'; roundTrips: number }
  | { alert: 'unexpected_message' | 'unsupported_extension'; at: number };

const EXTENSIONS: Record<string, string[]> = {
  'client ClientHello': ['pre_shared_key', 'early_data'],
  'client EndOfEarlyData': [],
  'client Certificate': [],
  'client CertificateVerify': [],
  'client Finished': [],
  'client data': [],
  'server HelloRetryRequest': [],
  'server ServerHello': ['pre_shared_key'],
  'server EncryptedExtensions': ['early_data'],
  'server CertificateRequest': [],
  'server Certificate': [],
  'server CertificateVerify': [],
  'server Finished': [],
  'server data': [],
};

export function parse(message: string) {
  const [from, type, ...extensions] = message.split(' ');
  const name = `${from} ${type}`;
  const known = EXTENSIONS[name];
  if (!known || extensions.some((extension) => !known.includes(extension)))
    throw new RangeError(`Unknown message: ${message}`);
  return { from: from as 'client' | 'server', type: type!, name, extensions };
}

export function solve(messages: string[]): Result {
  const parsed = messages.map(parse);
  let offered: string[] = [];
  let next = ['client ClientHello'];
  let proof: 'certificate' | 'ticket' = 'certificate';
  let retried = false;
  let requested = false;
  /** The client may send early data now. */
  let early = false;
  let sentEarly = false;
  let accepted = false;

  for (const [at, { name, extensions }] of parsed.entries()) {
    if (name === 'client data' && early) {
      sentEarly = true;
      continue;
    }
    if (!next.includes(name)) return { alert: 'unexpected_message', at };
    if (
      name.startsWith('server') &&
      extensions.some((e) => !offered.includes(e))
    )
      return { alert: 'unsupported_extension', at };

    switch (name) {
      case 'client ClientHello':
        if (
          extensions.includes('early_data') &&
          (retried || !extensions.includes('pre_shared_key'))
        )
          throw new RangeError('Early data needs a ticket and no retry');
        offered = extensions;
        early = extensions.includes('early_data');
        next = ['server ServerHello'];
        if (!retried) next.push('server HelloRetryRequest');
        break;
      case 'server HelloRetryRequest':
        retried = true;
        early = false;
        next = ['client ClientHello'];
        break;
      case 'server ServerHello':
        if (extensions.includes('pre_shared_key')) proof = 'ticket';
        // Without the ticket's secret, the server cannot read early data.
        else offered = offered.filter((e) => e !== 'early_data');
        next = ['server EncryptedExtensions'];
        break;
      case 'server EncryptedExtensions':
        accepted = extensions.includes('early_data');
        next =
          proof === 'ticket'
            ? ['server Finished']
            : ['server CertificateRequest', 'server Certificate'];
        break;
      case 'server CertificateRequest':
        requested = true;
        next = ['server Certificate'];
        break;
      case 'server Certificate':
        next = ['server CertificateVerify'];
        break;
      case 'server CertificateVerify':
        next = ['server Finished'];
        break;
      case 'server Finished':
        early = false;
        next = [
          accepted
            ? 'client EndOfEarlyData'
            : requested
              ? 'client Certificate'
              : 'client Finished',
          'server data',
        ];
        break;
      case 'client EndOfEarlyData':
        next = ['client Finished', 'server data'];
        break;
      case 'client Certificate':
        next = ['client CertificateVerify', 'server data'];
        break;
      case 'client CertificateVerify':
        next = ['client Finished', 'server data'];
        break;
      case 'client Finished':
        next = ['client data', 'server data'];
        break;
    }
  }
  if (!next.includes('client data'))
    throw new RangeError('The handshake is not complete');
  return {
    proof,
    roundTrips: accepted && sentEarly ? 0 : retried ? 2 : 1,
  };
}
