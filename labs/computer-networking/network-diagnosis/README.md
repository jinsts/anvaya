# Independent practice

Implement `solve(evidence)` in `starter.ts` before opening `model.ts`. It says where
a request got stuck.

A request has five phases, always in this order: `name`, `connect`, `tls`, `server` (from the
request to the first byte of its answer) and `transfer`. `evidence` holds what was seen of each: an `answer` and a time
`ms`. A phase is missing if it was not needed or never reached. `roundTrip` is one round
trip in ms. Return `{ phase, problem, component, mechanism }`.

**Which phase?**

- If an answer is not the good one (`address`, `SYN-ACK`, `done`, `data`, `complete`), that phase is the one, and `problem`
  is `'failed'`.
- If all are good, `problem` is `'slow'`. Take the phase with the most time beyond its round
  trips: `connect`, `tls` and `server` need one, the other two none. If two are equal, take the earlier one.

**Which mechanism, and which component?**

| Phase      | What was seen                                       | `mechanism`                     | `component`   |
| ---------- | --------------------------------------------------- | ------------------------------- | ------------- |
| `name`     | `NXDOMAIN`                                          | `no such name`                  | `zone`        |
|            | anything else, also if slow                         | `no answer about the name`      | `name server` |
| `connect`  | `reset`                                             | `nobody listens`                | `server`      |
|            | `none`, or slow                                     | `packets dropped`               | `path`        |
| `tls`      | `alert` with the `reason` `name`                    | `wrong name in the certificate` | `certificate` |
|            | … with `date`                                       | `certificate out of date`       | `certificate` |
|            | … with `issuer`                                     | `unknown issuer`                | `certificate` |
|            | `alert` without a reason, `reset` or `none`         | `handshake broken off`          | `server`      |
|            | slow                                                | `handshake is slow`             | `server`      |
| `server`   | `reset` after 1000 ms of silence or more (`idle`)   | `idle limit`                    | `middlebox`   |
|            | `reset` otherwise                                   | `program closed`                | `program`     |
|            | `none`, or slow, and the request was `acknowledged` | `program is slow`               | `program`     |
|            | the same, not `acknowledged`                        | `packets dropped`               | `path`        |
| `transfer` | `reset`                                             | `program closed`                | `program`     |
|            | `none`, or slow: most time lost to the `timer`      | `packets lost`                  | `path`        |
|            | … to the `receiver`                                 | `receiver does not read`        | `receiver`    |
|            | … to the `congestion` window                        | `little bandwidth`              | `path`        |
|            | … to none of the three                              | `sender has nothing to send`    | `program`     |

If two of the three limits took equally long, take the first in this order.

Throw a `RangeError` if there is no phase at all, if a time is negative, or if a phase follows one that failed.

For example, a round trip of 40 ms, `connect` with a `SYN-ACK` after 41 ms, and a `server` with `data` after 700 ms,
`acknowledged`, give `server`, `slow`, `program` and `program is slow`.

Run `pnpm lab computer-networking/network-diagnosis` from the repository root. Every
case fails until you implement the starter; the ordinary quality gate checks
the reference against the same hidden contracts (`practice.test.ts`). Before opening the
reference, name a failure from your own work, and say which line of the table it belongs to.

`failures.txt` is recorded by `failures.sh` in three network namespaces with `dig`, `curl`, `tcpdump`,
`nft`, `openssl` and `ss`. It is made by
`labs/computer-networking/native/registry.ts`; see its README for the tools. Use
Node 24.23.0 and pnpm 12.31.0 after `pnpm install --frozen-lockfile`.
