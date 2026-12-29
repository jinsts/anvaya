# Independent practice

Implement `solve(sent, name, today, anchors)` in `starter.ts` before opening
`model.ts`. It does what a client does with a server's certificates: find a path
to a certificate that the client already trusts, and check it.

A certificate has a `subject`, an `issuer`, the public `key` it contains, the key
it was `signedBy`, a first day `from` and a last day `to` (`YYYY-MM-DD`, both
included), and optionally `ca: true` and the DNS `names` of a server. Keys are
only names here: a signature is good if `signedBy` is the issuer's `key`.

- `sent[0]` is the server's own certificate. The others may be in any order, and
  some may be useless.
- `anchors` are the certificates that the client trusts already. All of them are
  self-signed CA certificates.

First build the path. Start with `sent[0]`, and add the issuer of the last
certificate until you reach an anchor. An issuer has the right `subject` **and**
the right `key`. Look among the anchors first, and then among the sent ones that
are not in the path yet. At most one certificate in each list fits.

Then return the first problem in this order, as `{ error, at }`, where `at` counts
from 0, the server's certificate:

1. `'untrusted'`: no issuer was found. `at` is the last certificate of the path.
2. `'not_a_ca'`: a certificate after the first may not sign others. `at` is the
   one nearest to the server's.
3. `'wrong_name'`: none of the names of the server's certificate matches `name`.
   Case does not matter, and `*` stands for exactly one label, the first one.
   `at` is 0.
4. `'not_yet_valid'` or `'expired'`: `today` is outside a certificate's days. Check
   from the anchor down to the server's certificate.

Without a problem, return `{ path }`, the subjects from the server's certificate to
the anchor. Throw a `RangeError` if nothing was sent.

For example, a server that sends only its own certificate, signed by an
intermediate authority, gives `{ error: 'untrusted', at: 0 }`.

Run `pnpm lab computer-networking/certificate-validation` from the repository
root. Every case fails until you implement the starter; the ordinary quality gate
checks the reference against the same hidden contracts (`practice.test.ts`).
Before opening the reference, explain why the name of an issuer is not enough.

`chains.txt` is recorded by `chains.sh` in a network namespace, with OpenSSL on
both sides. It is made by `labs/computer-networking/native/registry.ts`; see its
README for the tools. The certificates and keys are made by the script and are not
kept. Use Node 24.23.0 and pnpm 12.31.0 after `pnpm install --frozen-lockfile`.
