# Independent practice

Implement `solve(packets)` in `starter.ts` before opening `model.ts`. It
returns one summary for each TCP connection in a capture, in the order in which they first
appear.

A packet is `{ at, from, to, flags, seq, length }`: a time in ms, two addresses with ports, the flags as `tcpdump` prints
them (`S`, `S.`, `.`, `P.`, `F.`, `R`, `R.`; the dot is an ACK), the number of its first byte, and the bytes of data. The
two directions between the same two addresses belong together.

A summary has these fields:

- `client`, `server`: the client sent the SYN. If the capture has no SYN but a SYN-ACK,
  the client is the one who receives that. If there is neither, take the sender of the first packet.
- `connect`: the time from the first SYN to the first SYN-ACK, or `null` if one of them is missing.
- `sent`, `received`: how many **different** bytes of data came from the client and from the server. A SYN takes
  one number in front of the data.
- `repeated`: packets that bring nothing new from their sender. Count only packets with data, a SYN or a
  FIN. A SYN and a FIN take one number each; the FIN's is behind the data. A packet that fills a hole is new.
- `pause`: `{ ms, by }`, the longest time between two packets that follow each other, and
  who sent the second one (`'client'` or `'server'`). Leave out packets that are only an ACK. If two are equally
  long, take the first. It is `null` if there are not two such packets.
- `end`: `'closed'` after a FIN from both sides, `'client reset'` or `'server reset'` after an `R`,
  and `'refused'` if the server's `R` answers a SYN and there was no SYN-ACK. Otherwise `'open'`. The
  first end stays, but later packets still count.

After an end, a SYN without an ACK between the same addresses starts a new connection. Throw a
`RangeError` if a packet is earlier than the one before, or if its length is not a whole number of
0 or more.

For example, a `S` at 0 ms, a `S.` at 20, `P.` with bytes 1 to 100 from the client at 21 and the same again at 230 give
`connect` 20, `sent` 100, `repeated` 1, a `pause` of 209 ms by the client, and `open`.

Run `pnpm lab computer-networking/packet-captures` from the repository root. Every
case fails until you implement the starter; the ordinary quality gate checks
the reference against the same hidden contracts (`practice.test.ts`). Before opening the
reference, write down what your summary would look like if half of the packets were missing from the capture.

`capture.txt` is recorded by `capture.sh` with `tcpdump`, `curl`, `nft` and a server in Node.js, in three network
namespaces. `request.json` holds the packets of one HTTPS request with their times, from `request.sh`. Both are made by
`labs/computer-networking/native/registry.ts`; see its README for the tools. Use
Node 24.23.0 and pnpm 12.31.0 after `pnpm install --frozen-lockfile`.
