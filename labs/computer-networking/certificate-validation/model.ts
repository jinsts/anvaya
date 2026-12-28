/** What the rules below need of a certificate. Keys are names for key pairs. */
export interface Certificate {
  subject: string;
  issuer: string;
  /** The public key in the certificate. */
  key: string;
  /** The key that made the signature. */
  signedBy: string;
  /** First and last day, as `YYYY-MM-DD`. */
  from: string;
  to: string;
  /** Whether the holder may sign certificates for others. */
  ca?: boolean;
  /** The DNS names of a server. */
  names?: string[];
}
export type Problem =
  'untrusted' | 'not_a_ca' | 'wrong_name' | 'not_yet_valid' | 'expired';
export type Result = { path: string[] } | { error: Problem; at: number };

/** `*` stands for exactly one label, the first one. */
export function matches(pattern: string, name: string): boolean {
  const [first, ...rest] = pattern.toLowerCase().split('.');
  const [label, ...others] = name.toLowerCase().split('.');
  return (first === '*' || first === label) && rest.join() === others.join();
}

/**
 * The certificates from the server's to a trusted one, as far as they are
 * found. The client's own come first, and the order of the others is ignored.
 */
export function build(
  sent: Certificate[],
  anchors: Certificate[],
): { path: Certificate[]; trusted: boolean } {
  if (!sent[0]) throw new RangeError('The server sent no certificate');
  const path = [sent[0]];
  for (;;) {
    const last = path.at(-1)!;
    const signed = (c: Certificate) =>
      c.subject === last.issuer && c.key === last.signedBy;
    const anchor = anchors.find(signed);
    if (anchor) return { path: [...path, anchor], trusted: true };
    const next = sent.find((c) => signed(c) && !path.includes(c));
    if (!next) return { path, trusted: false };
    path.push(next);
  }
}

/** Checks a server's certificates for a name on a day. */
export function solve(
  sent: Certificate[],
  name: string,
  today: string,
  anchors: Certificate[],
): Result {
  const { path, trusted } = build(sent, anchors);
  if (!trusted) return { error: 'untrusted', at: path.length - 1 };
  const user = path.findIndex((c, i) => i > 0 && !c.ca);
  if (user > 0) return { error: 'not_a_ca', at: user };
  if (!path[0]!.names?.some((n) => matches(n, name)))
    return { error: 'wrong_name', at: 0 };
  for (let at = path.length - 1; at >= 0; at--) {
    if (today < path[at]!.from) return { error: 'not_yet_valid', at };
    if (today > path[at]!.to) return { error: 'expired', at };
  }
  return { path: path.map((c) => c.subject) };
}
