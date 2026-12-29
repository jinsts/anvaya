# Independent practice

Implement `solve(messages)` in `starter.ts` before opening `model.ts`. It
follows one TLS 1.3 handshake and says how the server proved who it is, and how
many round trips the client waited before it could send data that the server
uses. It checks the order of the messages only: keys, signatures and
certificates count as valid.

A message is written as `'client Finished'` or, with extensions,
`'server ServerHello pre_shared_key'`.

- The client sends `ClientHello`, then `EndOfEarlyData` (only if the server
  accepted early data), `Certificate` and `CertificateVerify` (only if the server
  asked with `CertificateRequest`), and `Finished`.
- The server sends `ServerHello`, `EncryptedExtensions`, then, unless it accepted
  a ticket, `CertificateRequest` (if it wants one), `Certificate` and
  `CertificateVerify`, and always `Finished`.
- The server may answer the first `ClientHello` with `HelloRetryRequest`, once.
  The client then sends a second `ClientHello`, with the same extensions but
  without `early_data`.
- `pre_shared_key` in the `ClientHello` offers a ticket, and in the
  `ServerHello` accepts it. `early_data` in the `ClientHello` offers early data,
  and in `EncryptedExtensions` accepts it, which needs an accepted ticket.
- `'client data'` may come after the client's `Finished`. If the client offered
  early data, it may also come before the server's `Finished`, but not after a
  `HelloRetryRequest`. `'server data'` may come after the server's `Finished`.

A complete handshake returns `{ proof, roundTrips }`: `proof` is
`'certificate'` or `'ticket'`, and `roundTrips` is 0 if the client sent early
data and the server accepted it, or else 1, or 2 after a retry. Otherwise return
the first error as `{ alert, at }`, with the index of the message:

- `'unexpected_message'` for a message that may not come now;
- `'unsupported_extension'` for one that may come now, but accepts something that
  was not offered, or early data without the ticket.

Throw a `RangeError` for a message or extension that is not listed here, for a
`ClientHello` that offers early data without a ticket or after a retry, and if
the client has not sent its `Finished` at the end.

For example, `['client ClientHello', 'server ServerHello', 'server Finished']`
gives `{ alert: 'unexpected_message', at: 2 }`.

Run `pnpm lab computer-networking/tls-handshake` from the repository root. Every
case fails until you implement the starter; the ordinary quality gate checks the
reference against the same hidden contracts (`practice.test.ts`). Before opening
the reference, explain why a server with a ticket sends no certificate, and what
the client then relies on.

`handshakes.txt` is recorded by `handshakes.sh` in a network namespace, with
OpenSSL on both sides and `tap.mjs` between them. It is made by
`labs/computer-networking/native/registry.ts`; see its README for the tools. The
certificates are made by the script and are not kept. Use Node 24.23.0 and pnpm
12.31.0 after `pnpm install --frozen-lockfile`.
