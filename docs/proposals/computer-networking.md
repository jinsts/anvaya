---
title: Computer Networking curriculum proposal
status: approved
drafter: agent
proposedDate: 2026-12-10
approvedDate: 2026-12-16
basedOnCommit: dc89e22
---

# Computer Networking curriculum proposal

A create-subject proposal (phases 1–3). It changes no path, subject or lesson
file. The owner answers the intake, then approves, edits or reorders the
outline; a separate planning change applies it. It starts from the
[2026-11-17 outline audit](../reviews/computer-networking-audit-2026-11-17.md)
and resolves each of its findings. The format follows the approved
[Operating Systems proposal](operating-systems-runtime-internals.md). IDs refer
to [SUBJECT_STANDARD.md](../SUBJECT_STANDARD.md).

## Approval

Approved by the owner on 2026-12-16 with every recommendation below. The
planning change of 2026-12-16 applied it: eight chapter sections in
`src/content/paths/engineering-fundamentals.yaml` whose planned titles are the
26 pages kept, and the subject overview aligned with them. Page numbers below
are the proposal's own, so they skip 8 and 22.

- **Intake:** the recommended defaults, as the outline assumes.
- **Size:** 26 pages in 8 chapters, about 655 minutes. The optional pages 8
  (UDP) and 22 (long-lived streams) are left out for now; UDP's essentials
  are taught with DNS and QUIC.
- **Root in a namespace:** allowed, with every recording made only inside a
  network namespace, never on the host's interfaces. A platform change before
  page 1 adds the namespace, `tcpdump`, `ip`/`ss` and `dig` to the shared
  runner ([ADR 0010](../adr/0010-shared-native-runner.md), amended).
- **HTTP/3 evidence:** model only.
- **OpenSSL:** extracted from Ubuntu 26.04 like the other tools rather than
  the system's 3.0.13, in a platform change before chapter 5. `nft` is pinned
  the same way before page 7.
- **Boundaries:** the ownership table under "Scope and boundary".
- **Sources:** _Computer Networks: A Systems Approach_, _High Performance
  Browser Networking_ and the Wireshark User's Guide are registered, each in
  its own commit.

The original text below, including "Decisions for the owner", is kept as
proposed.

On 2026-12-25 the owner approved two teaching homes that the chapter audits had
left open (Chapter 1's F1 and Chapter 2's F1). Slow start belongs to page 12,
and page 4 keeps the count of round trips it costs. TCP keepalive belongs to
page 7. The duplication check and pages 12 and 15 say so; no planned title
changed.

After the Chapter 3 audit, the owner approved two more points on the same day
(its F1 and F2). Page 28 puts the three limits of a sender side by side: its
retransmission timer, the receiver's window and its congestion window. The
`relay` service starts on page 13, because pages 9 to 12 recorded their faults
with a few lines of client and server each. No planned title changed.

## Intake (needs the owner's answers)

Phase 1 of create-subject needs the owner's answers, and the agent did not
guess them. Each question has a recommended default. The outline below is
built on these defaults, so answering "default" to all of them approves its
shape; a different answer changes the rows named in the last column.

| #   | Question                                                                                                 | Recommended default                                                                                                                                                     | Changes if different             |
| --- | -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| 1   | **Goals.** What should you be able to do afterwards, at work and in interviews?                          | Diagnose timeouts, resets and slow requests from evidence; answer "what happens when you enter a URL" in depth; place proxies, load balancers and CDNs in a design      | Coverage map, chapter 8          |
| 2   | **Current level.** What do you use daily, and where are you unsure?                                      | Use HTTP and TLS daily through libraries; rusty on TCP internals, routing and NAT; never read a packet capture                                                          | Chapter 1–2 depth, minutes       |
| 3   | **Roles and interviews.** Which roles, levels and formats?                                               | The same as Operating Systems: senior backend, staff/principal, platform/infra/SRE, architect; deep dives and system design                                             | Interview themes, problems       |
| 4   | **Depth.** Working understanding, interview-ready, or implementation-level?                              | Interview-ready, with toy implementations in labs (a TCP state machine, a congestion window, a resolver, a TLS transcript checker); no kernel or protocol-stack writing | Lab contracts                    |
| 5   | **Languages and toolchains.** Which languages for labs and evidence?                                     | TypeScript models in the gate; Node.js sockets on loopback (the repo's runtime) for real socket behaviour; no C or Go for this subject                                  | Evidence plan                    |
| 6   | **Hardware and privileges.** May recordings use root inside a private network namespace on your machine? | Yes: captures and `nft` rules run only inside `unshare -n` namespaces with veth pairs, never on the host's interfaces; `netem` runs are owner-run                       | Evidence plan, owner-run scripts |
| 7   | **Exclusions.** Anything to leave out or hand to another subject?                                        | The ownership table under "Scope and boundary"; wireless, BGP internals, SDN and network hardware out of scope                                                          | Boundary, page count             |
| 8   | **Trusted sources.** Books, courses or specs to use or avoid?                                            | RFCs, man7, MDN, plus three free texts to register: _Computer Networks: A Systems Approach_, _High Performance Browser Networking_ and the Wireshark User's Guide       | Sources                          |
| 9   | **Time budget.** Hours per week, and by when?                                                            | 6–10 hours a week, as for Operating Systems                                                                                                                             | Drafting order                   |
| 10  | **Checkpoints.** How often should drafting pause?                                                        | After each chapter, at its pull request (the rhythm the Operating Systems build used)                                                                                   | Phase 5 rhythm                   |
| 11  | **Size.** 28 pages, or a shorter subject?                                                                | 26 pages: the 28 below without the two optional ones (about 11 hours); the trimmed 22-page option is under "Decisions"                                                  | Chapters 1, 3, 4, 6, 7           |

## Audit findings addressed

| Finding                                | Resolution in this proposal                                                                                                                                                                                                                                   |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F1 · P1 Transport and HTTP hide units  | "TCP and UDP internals" becomes five pages (8–12), "HTTP/1.1, HTTP/2 and HTTP/3" three (19–21), "Routing, NAT and firewalls" two (6, 7) and TLS two (16, 17). Every page below is one mechanism at 20–30 minutes.                                             |
| F2 · P1 Shared topics need one owner   | The ownership table under "Scope and boundary" adopts the audit's proposed splits for TLS, load balancing, sockets and performance, and adds retries and timeouts. Each owner links to the other; the planning change adds path comments.                     |
| F3 · P2 Promised topics without a page | Latency arithmetic and the bandwidth-delay product get page 4. IPv6 neighbour discovery shares page 3 with ARP (one mechanism: address resolution). WebSockets, SSE and gRPC streaming get page 22. CDNs and edge caching get page 26.                        |
| F4 · P2 Packet evidence needs a plan   | Re-checked on 2026-12-10 (below): captures, `ss`, `ip` and `dig` run here inside a private network namespace with tools extracted from Ubuntu packages, so the agent can record and drift-check them. Only `netem` runs are owner-run (this kernel lacks it). |
| F5 · P2 Sources to register            | All candidate pages were opened on 2026-12-09 or 2026-12-10 (HTTP 200, title read). Three new sources to register in the planning change; the rest are already registered prefixes.                                                                           |
| F6 · P3 No running thread              | Two threads: one HTTPS request to `shop.test`, and a small Node.js `relay` service. Both are under "Running threads".                                                                                                                                         |

## Scope and boundary (C2)

The subject teaches how bytes cross networks and how to read the evidence:
local delivery, addressing and routing, NAT, TCP and UDP, sockets, DNS, HTTP
and TLS, and the proxies, load balancers and caches between clients and
servers. It starts where [Operating Systems & Runtime Internals](operating-systems-runtime-internals.md)
stops: that subject showed descriptors and readiness; this one shows what the
bytes behind a socket descriptor do on the wire.

| Topic                                                                                       | Owner                                                                                                         |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| File descriptors, `epoll`, `io_uring`, the event loop                                       | OS (drafted); linked, not re-taught                                                                           |
| Socket semantics: byte streams, framing, backlog, `SO_REUSEADDR`, half-close, timeouts      | Networking (pages 13–15)                                                                                      |
| Network namespaces as container isolation                                                   | OS `namespaces` (drafted); networking uses them as a lab tool and says so                                     |
| TLS handshake, certificates and chain validation, session resumption on the wire            | Networking (pages 16–17)                                                                                      |
| Cryptographic primitives (hashes, MACs, AEAD, key exchange), key management, PKI operations | Security, Performance & Reliability ("Cryptography fundamentals"); networking names them and links            |
| L4 and L7 load-balancing mechanics, health checks, draining                                 | Networking (pages 23–24)                                                                                      |
| Load distribution as a scaling decision; service meshes as architecture                     | Distributed Systems ("Scalability and architectural trade-offs")                                              |
| Round trips, bandwidth-delay product, keep-alive and pool sizing                            | Networking (pages 4 and 25; TCP keepalive, page 7)                                                            |
| Load testing, capacity planning, tracing across services                                    | Security, Performance & Reliability                                                                           |
| Retries, timeouts and idempotency as a protocol between services                            | Distributed Systems ("Retries, timeouts, and idempotency"); networking owns where a timeout fires on the wire |
| Wireless, physical layer, BGP internals, SDN, network hardware design                       | Out of scope (recommended exclusion)                                                                          |

## Coverage map (C1)

| Competency or interview deep dive (overview objective or common question) | Lesson(s)            | Assessed by                                    |
| ------------------------------------------------------------------------- | -------------------- | ---------------------------------------------- |
| What happens when a browser requests an HTTPS URL                         | 1, 18, 9, 16, 19, 28 | capstone diagnosis lab; the running request    |
| How a request travels through the layers; encapsulation, MTU              | 1                    | header-builder lab; recorded capture           |
| Ethernet, switches, ARP and IPv6 neighbour discovery                      | 2, 3                 | learning-switch lab; resolution lab            |
| Latency as round trips; bandwidth-delay product                           | 4                    | latency-budget lab                             |
| IP addressing, subnetting, CIDR                                           | 5                    | subnet lab; Validate IP Address                |
| Routing tables, longest-prefix match                                      | 6                    | LPM lab against recorded `ip route get`        |
| NAT, connection tracking, stateful firewalls, security groups             | 7                    | conntrack lab; recorded veth capture           |
| UDP and when it fits                                                      | 8                    | datagram lab                                   |
| TCP setup, state machine, teardown, TIME_WAIT, resets                     | 9                    | state-machine lab; recorded capture            |
| Reliability: sequence numbers, ACKs, retransmission timers                | 10                   | RTO lab                                        |
| Flow control                                                              | 11                   | receive-window lab                             |
| Congestion control: slow start, CUBIC, BBR                                | 12                   | cwnd lab                                       |
| Socket programs that handle partial reads, timeouts, closed connections   | 13–15                | framing, backlog and close labs                |
| TLS 1.3 handshake, resumption; certificates                               | 16, 17               | transcript lab; chain-validation lab           |
| DNS resolution, caching and TTLs                                          | 18                   | resolver lab against a local server with `dig` |
| HTTP/1.1 vs HTTP/2 vs HTTP/3; head-of-line blocking                       | 19–21                | parser, stream and loss-recovery labs          |
| WebSockets, SSE, gRPC streaming                                           | 22                   | frame-parser lab                               |
| Reverse proxies, L4/L7 load balancing, health checks, draining            | 23, 24               | balancer lab; health-state lab                 |
| Connection pools, keep-alive, idle-timeout mismatches                     | 25                   | timeout-mismatch lab                           |
| CDNs, HTTP caching                                                        | 26                   | cache-freshness lab                            |
| Read a packet capture; diagnose a timeout or reset                        | 27, 28               | capture-summary lab; capstone diagnosis        |

## Running threads (C6)

- **The `shop.test` request.** One `GET https://shop.test/cart` from a client
  namespace to a server namespace joined by a veth pair, with a local DNS
  server, a Node.js HTTPS server (HTTP/1.1 and HTTP/2) and, later, a reverse
  proxy between them. It is encapsulated in 1, finds its gateway in 3, is
  routed in 6, NATed in 7, connected in 9, encrypted in 16, resolved in 18,
  multiplexed in 20, proxied in 23–25, cached in 26 and diagnosed in 27–28. Every recording of it
  comes from the same script, so its captures can be compared across lessons.
  `.test` is reserved for testing, so nothing resolves outside the namespace.
- **`relay`.** A small Node.js TCP service that reads length-prefixed
  messages and echoes them, with switches for a slow reader, an early close
  and a small backlog. It starts on page 13 and carries the socket pages
  (13–15) and the timeout-mismatch page (25). The transport pages (9–12) use
  their own small programs, one for each fault they record.

## Toolchain and evidence plan (E3–E6)

Checked on 2026-12-10 in the agent's container (root with full capabilities,
kernel 6.18.44, Node 24.23.0, Docker 29.9.3). Tools were extracted from Ubuntu
26.04 packages into a scratch folder with `scripts/ubuntu-packages.sh`, like
the existing toolchains; nothing was installed system-wide.

| Kind                           | Tool (version seen here)                                      | How it runs                                                                                                                                    |
| ------------------------------ | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Tested models and attempt labs | TypeScript, Vitest                                            | `pnpm verify`                                                                                                                                  |
| Real socket behaviour          | Node.js 24 `net`, `dgram`, `http2`, `tls` on loopback         | In the gate; only deterministic outcomes are asserted (bytes, orderings, errors), timings never                                                |
| Packet captures                | `tcpdump` 4.99.6                                              | New native kind: a capture inside `unshare -n` with veth pairs, summarized to flags, relative sequence numbers and lengths, then drift-checked |
| Socket and route state         | `ss` and `ip` from iproute2 6.19                              | Recorded `ss -tan` states and `ip route get` answers inside the namespace; drift-checked                                                       |
| NAT and firewall rules         | `nft` (system binary here; to be pinned like the others)      | Rules applied only inside the namespace; the effect recorded through captures on both sides of the NAT                                         |
| DNS                            | `dig` 9.20.24 against a local TypeScript authoritative server | Recorded answers and TTL countdowns; drift-checked except for timing                                                                           |
| HTTP versions                  | `curl` 8.5.0 (HTTP/1.1 and HTTP/2; no HTTP/3 in this build)   | Recorded `-w` timing breakdowns and connection reuse; timings recorded with provenance, never asserted                                         |
| TLS                            | `openssl` 3.0.13 `s_client -msg`, `openssl verify`            | Recorded handshake message order and chain-validation verdicts against a locally generated test CA                                             |
| Impaired links                 | `tc netem`                                                    | **Owner-run**: this kernel is built without `CONFIG_NET_SCH_NETEM`. The script refuses with a tested message when the qdisc is unknown (E6)    |

Captures were tried, not assumed: a loopback TCP exchange inside
`unshare -n` recorded SYN, SYN-ACK, ACK, the data segment and its ACK, and the
FIN/ACK teardown with `tcpdump -Z root`. The kernel's default congestion
control here is BBR (`CONFIG_DEFAULT_TCP_CONG="bbr"`); CUBIC is also built in.
Page 12 will record which one the owner's WSL2 kernel uses rather than
assume. The shared runner (ADR 0010) gains `ANVAYA_TCPDUMP`, `ANVAYA_IPROUTE2`
and `ANVAYA_DIG` tools and a namespace runner, as one platform change before
the first lesson that records a capture. Every recording stores date, tool
versions, kernel and command. Lessons never use the live internet.

## Chapters and lessons

28 pages in 8 chapters, 20–30 minutes each (695 minutes, about 11.5 hours).
Two pages are marked _optional_ (8 and 22); without them the subject is 26
pages and 655 minutes. Chapters follow prerequisites (C3): TLS comes before
the web chapter because QUIC builds on it. "Sources" are pages opened on
2026-12-09 or 2026-12-10; ☐ marks a source whose site is not registered yet.

### Chapter 1: Network architecture and local delivery

#### 1. Layers and encapsulation: Envelopes inside envelopes (`layers-and-encapsulation`, ~25 min, foundation)

- **Unit:** each layer adds a header that only its peer reads: frame, packet,
  segment, payload; what MTU limits.
- **Prerequisites:** OS `file-descriptors`.
- **Objectives:** build the headers around a payload by hand and name who
  reads each; compute how much payload fits in one 1500-byte frame; explain why
  a layer can change without the others.
- **Hook and analogy:** the `shop.test` request's first 74 bytes in a capture.
  A letter inside a building's internal mail envelope inside a postal
  envelope; it stops at fragmentation and retransmission, which postal
  envelopes never do.
- **Figures:** a nested-header byte diagram computed by an `encapsulate`
  model; the same bytes annotated from a recorded capture.
- **Worked example:** the SYN of the running request, header by header.
- **Lab:** `solve(payloadBytes, mtu, headers)` returns the segments,
  per-layer overhead and efficiency. Hidden cases: exact fit, one byte over,
  IPv6 headers, an MTU too small for the headers (refused). Cross-checked
  against the lengths in the recorded capture.
- **Evidence:** a `tcpdump -x` capture of the SYN (new capture kind).
- **Interview themes:** why layering; what an MTU is; the overhead of small
  messages; where a VPN or tunnel lowers the MTU.
- **Problems:** none fits.
- **Sources:** _Computer Networks: A Systems Approach_ ☐; RFC 791; RFC 1191.

#### 2. Ethernet and switches: Frames that find their port (`ethernet-switching`, ~20 min, foundation)

- **Unit:** frame delivery on a LAN: MAC addresses, learning switches,
  flooding and broadcast domains.
- **Prerequisites:** 1.
- **Objectives:** trace a learning switch's table through a frame sequence;
  explain flooding and when it stops; bound a broadcast domain.
- **Hook and analogy:** two containers on one bridge reach each other before
  any IP routing. A new receptionist who learns which office each person sits
  in from who walks past; it stops at loops, which a receptionist cannot
  create but switches can.
- **Figures:** a stepper of the switch table and port flooding, from a
  learning-switch model.
- **Worked example:** four frames among three hosts.
- **Lab:** `solve(ports, frames)` returns each frame's output ports and the
  final MAC table, with ageing. Hidden cases: broadcast, unknown unicast,
  a host that moves port, ageing out.
- **Evidence:** none (model only); the namespace bridge used for
  later recordings is introduced here in one sentence.
- **Interview themes:** hub vs switch vs router; broadcast storms; VLANs in
  one sentence.
- **Problems:** none fits.
- **Sources:** _A Systems Approach_ 2.6 "Multi-Access Networks" ☐.

#### 3. Address resolution: ARP and IPv6 neighbour discovery (`address-resolution`, ~20 min, foundation)

- **Unit:** turning a next-hop IP address into a link address: ARP's
  broadcast request and cache, and IPv6's solicited-node multicast.
- **Prerequisites:** 2.
- **Objectives:** trace the ARP exchange before the first packet to a new
  neighbour; explain cache entries and their expiry; say what neighbour
  discovery changes and why it uses multicast.
- **Hook and analogy:** the first ping to a neighbour is slower than the
  second. Shouting a name in a quiet room and remembering who answered; it
  stops at IPv6, which asks a much smaller group.
- **Figures:** a timeline of request, reply and the first data frame; a cache
  state diagram (incomplete, reachable, stale), from a resolution model.
- **Worked example:** the client namespace resolving its gateway, recorded.
- **Lab:** `solve(cache, events)` returns the frames sent and the cache after
  each event. Hidden cases: a hit, a miss, an expired entry, a gratuitous ARP.
- **Evidence:** a recorded capture of the ARP exchange and `ip neigh` states
  in the namespace.
- **Interview themes:** ARP spoofing; why the first request is slower; ND
  vs ARP.
- **Problems:** none fits.
- **Sources:** RFC 826; RFC 4861; RFC 8200.

#### 4. Latency and bandwidth: Round trips and the bandwidth-delay product (`latency-and-bandwidth`, ~25 min, foundation)

- **Unit:** latency budgets: propagation, transmission, queuing; round trips
  before the first byte; the bandwidth-delay product.
- **Prerequisites:** 1.
- **Objectives:** estimate time to first byte from round trips; compute a
  bandwidth-delay product and what it means for a window; explain why more
  bandwidth rarely fixes a slow page.
- **Hook and analogy:** the same 10 KB response takes 30 ms nearby and 400 ms
  across an ocean. A conveyor belt's length versus its speed; it stops at
  queuing, which a belt does not have.
- **Figures:** a stacked latency budget for the running request (DNS, TCP,
  TLS, request, transfer), computed from a latency model with illustrative
  RTTs; a chart of transfer time against bandwidth for a fixed RTT.
- **Worked example:** the running request at 20 ms and 150 ms RTT.
- **Lab:** `solve(rtt, bandwidth, steps)` returns time to first byte and
  completion. Hidden cases: zero-RTT resumption, a bandwidth-bound transfer,
  invalid units.
- **Evidence:** recorded `curl -w` timing phases on loopback (provenance only).
- **Interview themes:** latency vs bandwidth; why CDNs help; BDP and window
  sizing.
- **Problems:** none fits.
- **Sources:** _High Performance Browser Networking_ "Primer on Latency and
  Bandwidth" ☐.

### Chapter 2: IP networking

#### 5. IP addressing and subnets: Reading a CIDR block (`ip-addressing`, ~25 min, foundation)

- **Unit:** IPv4 and IPv6 addresses, prefixes and masks, private ranges.
- **Prerequisites:** 1; architecture `binary-and-data-representation`.
- **Objectives:** compute a subnet's network, broadcast and host range;
  decide whether two hosts share a subnet; split a block into subnets.
- **Hook and analogy:** two services in "the same VPC" cannot talk. A street
  address read from the country inwards; it stops at masks, which can cut
  the street in the middle of a number.
- **Figures:** a bit-level mask diagram computed by a CIDR model; a subnet
  split tree.
- **Worked example:** `10.20.0.0/16` split into four.
- **Lab:** `solve(cidr, address)` returns network, broadcast, host count and
  membership. Hidden cases: /31 and /32, IPv6, malformed input (refused).
  Cross-checked against Python's `ipaddress` module.
- **Evidence:** none (model; Python cross-check).
- **Interview themes:** subnetting by hand; RFC 1918 ranges; IPv6 address
  shortening.
- **Problems:** Validate IP Address (LeetCode, Medium, not paid-only; checked
  2026-12-10; list memberships not yet checked).
- **Sources:** RFC 4632; RFC 1918; RFC 8200; _A Systems Approach_ 3.3 ☐.

#### 6. Routing tables: Longest-prefix match (`longest-prefix-routing`, ~25 min, intermediate)

- **Unit:** forwarding by the most specific matching route; default routes;
  the next hop.
- **Prerequisites:** 5.
- **Objectives:** pick the route a packet takes from a table; explain why
  longest prefix wins; trace a packet hop by hop.
- **Hook and analogy:** adding a VPN route breaks one destination but not
  others. Directions that get more precise as you approach; it stops at
  ties and metrics.
- **Figures:** a prefix trie computed from the route model, with the chosen
  path highlighted.
- **Worked example:** five destinations against the client namespace's table.
- **Lab:** `solve(routes, destination)` returns the chosen route. Hidden
  cases: overlapping prefixes, default only, no route (refused), IPv6.
  Cross-checked against recorded `ip route get` answers.
- **Evidence:** `ip route get` in the namespace (iproute2 6.19).
- **Interview themes:** LPM; default gateway; traceroute's TTL trick.
- **Problems:** none fits (IP to CIDR is paid-only).
- **Sources:** RFC 4632; man7 `ip-route(8)`.

#### 7. NAT and stateful firewalls: Connection tracking (`connection-tracking`, ~30 min, intermediate)

- **Unit:** one table of tracked flows explains both source NAT and stateful
  filtering, and why idle flows expire.
- **Prerequisites:** 6.
- **Objectives:** trace a flow through SNAT and its reply; explain why a
  stateful rule admits replies; predict what breaks when a tracked entry
  expires.
- **Hook and analogy:** a long-idle database connection through NAT dies
  silently. A hotel switchboard that remembers which room placed each call;
  it stops at expiry, which a switchboard does not apply to live calls.
- **Figures:** a conntrack-table stepper computed by a NAT model; captures
  from both sides of the NAT showing the rewritten source.
- **Worked example:** the running request leaving the client namespace.
- **Lab:** `solve(rules, packets, now)` returns each packet's verdict and
  rewrite. Hidden cases: reply admitted, unsolicited inbound dropped, port
  exhaustion, expiry.
- **Evidence:** veth pair with an `nft` masquerade rule in a namespace;
  captures on both sides.
- **Interview themes:** NAT types; security groups vs NACLs; keep-alives
  through NAT.
- **Problems:** none fits.
- **Sources:** RFC 4787.

### Chapter 3: Transport

#### 8. UDP: Datagrams and when they fit (`udp`, ~20 min, foundation) _optional_

- **Unit:** message boundaries without ordering or retransmission; what an
  application must add.
- **Prerequisites:** 1, 4.
- **Objectives:** predict what a receiver sees under loss and reordering;
  choose UDP or TCP for a workload; name what QUIC builds on UDP.
- **Hook and analogy:** a game sends position updates and ignores the lost
  ones. Postcards; it stops at size, since a datagram larger than the path MTU
  is fragmented or dropped.
- **Figures:** a send/receive timeline under a seeded loss model.
- **Lab:** `solve(datagrams, lossPattern)` returns what arrives and what an
  application-level sequence check reports. Hidden cases: duplicates,
  reordering, a datagram over the MTU.
- **Evidence:** Node `dgram` on loopback (deterministic boundaries asserted);
  owner-run `netem` loss.
- **Interview themes:** TCP vs UDP; DNS over UDP; why video uses UDP.
- **Problems:** none fits.
- **Sources:** RFC 768; man7 `udp(7)`; _HPBN_ "Building Blocks of UDP" ☐.

#### 9. TCP connection lifecycle: Handshake, teardown and states (`tcp-connections`, ~30 min, intermediate)

- **Unit:** the TCP state machine: three-way handshake, FIN and RST,
  TIME_WAIT.
- **Prerequisites:** 4.
- **Objectives:** trace both endpoints' states through open and close;
  explain TIME_WAIT and why the active closer holds it; tell a reset from a
  close.
- **Hook and analogy:** `ss` shows thousands of TIME_WAIT sockets on a busy
  client. A phone call where both sides say goodbye; it stops at RST, an
  abrupt hang-up the protocol defines.
- **Figures:** a state-diagram stepper driven by a TCP state model; the
  recorded capture beside it.
- **Worked example:** a connect and close, from the capture.
- **Lab:** `solve(events)` returns both endpoints' states after each event.
  Hidden cases: simultaneous close, RST in ESTABLISHED, a SYN to a closed
  port. Cross-checked against the recorded capture and `ss` states.
- **Evidence:** capture and `ss -tan` of a small client and server in a
  namespace.
- **Interview themes:** why three ways; TIME_WAIT and port exhaustion; SYN
  floods and SYN cookies.
- **Problems:** none fits.
- **Sources:** RFC 9293; man7 `tcp(7)`, `ss(8)`.

#### 10. TCP reliability: Sequence numbers and retransmission (`tcp-reliability`, ~25 min, intermediate)

- **Unit:** cumulative ACKs, the retransmission timer and fast retransmit.
- **Prerequisites:** 9.
- **Objectives:** compute the RTO from RTT samples; trace recovery from one
  lost segment by timeout and by duplicate ACKs; explain why a stalled
  connection waits seconds.
- **Hook and analogy:** one lost packet adds a whole second to a request.
  Numbered pages faxed with a call-back for gaps; it stops at the timer,
  which backs off exponentially.
- **Figures:** a sequence diagram of loss and recovery from a reliability
  model; an RTO chart computed from RFC 6298's formulas.
- **Lab:** `solve(samples)` returns SRTT, RTTVAR and RTO after each sample.
  Hidden cases: first sample, Karn's rule for a retransmitted segment, the
  1-second minimum, backoff. Cross-checked by hand against RFC 6298.
- **Evidence:** model only; owner-run `netem` loss for a real retransmission.
- **Interview themes:** how TCP detects loss; duplicate ACKs; why tail loss
  is expensive.
- **Problems:** none fits.
- **Sources:** RFC 6298; RFC 9293; RFC 5681.

#### 11. Flow control: The receive window (`tcp-flow-control`, ~20 min, intermediate)

- **Unit:** the receiver's advertised window and a slow reader; zero window
  and probes.
- **Prerequisites:** 10, 4.
- **Objectives:** trace the window as a slow reader falls behind; compute the
  window a path needs from its BDP; explain a zero-window stall.
- **Hook and analogy:** a slow reader makes the sender block.
  A sink whose drain you control; it stops at window scaling.
- **Figures:** a window timeline computed by a sliding-window model; recorded
  `ss` send and receive queue sizes.
- **Lab:** `solve(bufferSize, writes, reads)` returns the advertised window
  over time. Hidden cases: zero window, window update, scaling.
- **Evidence:** a slow reader in a namespace; its `ss` queues recorded.
- **Interview themes:** flow vs congestion control; why throughput drops on a
  long path with small buffers.
- **Problems:** none fits.
- **Sources:** RFC 9293; man7 `tcp(7)`.

#### 12. Congestion control: Slow start, CUBIC and BBR (`tcp-congestion-control`, ~30 min, advanced)

- **Unit:** the congestion window: slow start, avoidance, reaction to loss;
  how CUBIC and BBR differ.
- **Prerequisites:** 10, 11.
- **Builds on page 4:** which already counts the rounds a new connection needs
  for a small response. This page explains the rule behind them, and links page
  4 for the latency cost instead of teaching it again.
- **Objectives:** trace cwnd through slow start and a loss; explain why a new
  connection is slow; contrast loss-based and model-based control.
- **Hook and analogy:** a fresh connection downloads slowly, then speeds up.
  Testing ice by stepping further each time; it stops at BBR, which measures
  rather than waits to fall through.
- **Figures:** a cwnd chart computed by a Reno and CUBIC model.
- **Lab:** `solve(events)` returns cwnd and ssthresh per RTT for Reno.
  Hidden cases: slow-start exit, a timeout, fast recovery.
- **Evidence:** the recorded default congestion control of the kernel; no
  timing claims.
- **Interview themes:** slow start; why connection reuse matters; bufferbloat.
- **Problems:** none fits.
- **Sources:** RFC 5681; RFC 9438; _A Systems Approach_ 6.3 ☐.

### Chapter 4: Sockets

#### 13. Sockets: Byte streams and message framing (`socket-framing`, ~25 min, intermediate)

- **Unit:** a stream socket delivers bytes, not messages: partial reads and
  writes, and framing by length prefix or delimiter.
- **Prerequisites:** 9; OS `epoll`.
- **Objectives:** predict how writes coalesce or split on read; frame
  messages so a reader is correct for any split; handle a short write.
- **Hook and analogy:** a JSON parser fails only under load. Water poured
  through a pipe in cups; it stops at datagrams, which keep their cups.
- **Figures:** a split-and-reassemble diagram computed by a framing model.
- **Lab:** `solve(chunks)` returns complete messages and the leftover buffer
  for length-prefixed frames. Hidden cases: a frame across three chunks, two
  frames in one chunk, a truncated length, an oversized frame (refused).
  Cross-checked against `relay` on loopback with forced chunking.
- **Evidence:** Node `net` on loopback in the gate.
- **Interview themes:** TCP is a stream; Nagle and delayed ACK; why `send`
  can return less.
- **Problems:** none fits.
- **Sources:** man7 `socket(7)`, `tcp(7)`.

#### 14. Accepting connections: Backlog and port reuse (`socket-backlog`, ~20 min, intermediate)

- **Unit:** the SYN and accept queues, what the backlog bounds, and
  `SO_REUSEADDR` and `SO_REUSEPORT`.
- **Prerequisites:** 13, 9.
- **Objectives:** predict what clients see when the accept queue is full;
  explain why a restarted server cannot bind; choose a reuse option.
- **Hook and analogy:** a deploy restarts a server and it fails with
  `EADDRINUSE`. A waiting room with fixed chairs; it stops at SYN cookies.
- **Figures:** queue occupancy chart from a backlog model; recorded `ss -ltn`
  queue sizes.
- **Lab:** `solve(backlog, arrivals, accepts)` returns which connections
  complete. Hidden cases: overflow, a slow acceptor, backlog 0.
- **Evidence:** `relay` with a small backlog in a namespace.
- **Interview themes:** listen backlog; `EADDRINUSE`; multi-process accept.
- **Problems:** none fits.
- **Sources:** man7 `listen(2)`, `socket(7)`, `tcp(7)`.

#### 15. Closing and timing out: Half-close, resets and deadlines (`socket-timeouts`, ~25 min, intermediate)

- **Unit:** `shutdown` versus `close`, when a reset is sent, and connect,
  read and idle timeouts.
- **Prerequisites:** 14.
- **Leaves out:** TCP keepalive, which page 7 teaches; one sentence and a link.
- **Objectives:** predict the packets for each way of closing; explain
  `ECONNRESET` and `EPIPE`; place a timeout for each phase of a call.
- **Hook and analogy:** a client sees "connection reset by peer" only for
  large requests. Hanging up versus saying "I'm done talking but still
  listening"; it stops at unread data, which turns a close into a reset.
- **Figures:** a close-variants table computed from the state model and
  confirmed by recordings.
- **Lab:** `solve(scenario)` returns the packets and the error each side
  sees. Hidden cases: close with unread data, write after peer close,
  half-close then read.
- **Evidence:** `relay` early-close mode, captured.
- **Interview themes:** RST vs FIN; deadline propagation; what a read timeout
  does not cover.
- **Problems:** none fits.
- **Sources:** man7 `shutdown(2)`, `socket(7)`; RFC 9293.

### Chapter 5: Secure connections

#### 16. TLS 1.3: The handshake and resumption (`tls-handshake`, ~30 min, advanced)

- **Unit:** the one-round-trip handshake, what each message proves, and
  resumption with PSK and 0-RTT.
- **Prerequisites:** 9; security's cryptography page when drafted (linked).
- **Objectives:** order the handshake messages and say what each proves;
  count round trips for full and resumed handshakes; explain 0-RTT replay.
- **Hook and analogy:** the running request spends one round trip before any
  HTTP. Exchanging sealed proposals and an ID check in one meeting; it stops at
  resumption, which reuses a prior meeting's secret.
- **Figures:** a message sequence computed by a handshake model; the recorded
  `openssl s_client -msg` transcript beside it.
- **Lab:** `solve(messages)` validates a handshake transcript's order and
  reports the round trips. Hidden cases: HelloRetryRequest, resumption, a
  missing Finished (refused).
- **Evidence:** `openssl s_client -msg` against the local server with a
  locally generated test CA.
- **Interview themes:** TLS 1.2 vs 1.3; forward secrecy; 0-RTT risks; SNI.
- **Problems:** none fits.
- **Sources:** RFC 8446; _HPBN_ "Transport Layer Security" ☐.

#### 17. Certificates: Chains and validation (`certificate-validation`, ~25 min, advanced)

- **Unit:** building and validating a chain: signatures, names, validity
  and trust anchors.
- **Prerequisites:** 16.
- **Objectives:** validate a chain by hand; diagnose a missing intermediate,
  a name mismatch and expiry from the error.
- **Hook and analogy:** a service works in browsers but fails from a Java
  client. A chain of signed introductions back to someone you already trust;
  it stops at revocation, which introductions cannot take back.
- **Figures:** a chain diagram computed by a validation model, with each
  check's verdict.
- **Lab:** `solve(chain, name, now, anchors)` returns the verdict and the
  first failing check. Hidden cases: missing intermediate, wildcard names,
  not-yet-valid, wrong issuer. Cross-checked against `openssl verify`
  verdicts on locally generated certificates.
- **Evidence:** recorded `openssl verify` outcomes for the test CA.
- **Interview themes:** chain of trust; SAN vs CN; pinning; mTLS.
- **Problems:** none fits.
- **Sources:** RFC 5280.

### Chapter 6: Naming and the web

#### 18. DNS: Recursive resolution, caching and TTLs (`dns-resolution`, ~30 min, intermediate)

- **Unit:** stub, recursive resolver and authoritative servers; referrals,
  caching and TTL expiry; negative caching.
- **Prerequisites:** 4 (and 8, if it is kept).
- **Objectives:** trace a resolution through referrals; predict cache
  behaviour as TTLs expire; explain why a DNS change takes time to apply.
- **Hook and analogy:** a failover changed a record but half the clients kept
  the old address. Asking for directions at successive desks, each pointing
  to a more specific one; it stops at caching, which lets a desk answer from
  memory.
- **Figures:** a referral sequence diagram and a cache timeline, from a
  resolver model.
- **Worked example:** `shop.test` resolved against the local server with
  `dig`.
- **Lab:** `solve(zones, queries, times)` returns answers and cache state.
  Hidden cases: CNAME chain, NXDOMAIN with negative caching, expiry, a
  delegation loop (refused). Cross-checked against `dig` output.
- **Evidence:** `dig` 9.20.24 against a local authoritative server in a
  namespace.
- **Interview themes:** DNS-based load balancing; TTL choice; why DNS uses
  UDP and when TCP.
- **Problems:** none fits.
- **Sources:** RFC 1034; RFC 1035; _A Systems Approach_ 9.3 ☐.

#### 19. HTTP semantics and HTTP/1.1: Requests on a connection (`http1`, ~25 min, intermediate)

- **Unit:** methods, status codes and headers; persistent connections and
  head-of-line blocking within one connection.
- **Prerequisites:** 13.
- **Objectives:** read a raw HTTP/1.1 exchange; explain keep-alive and why
  browsers opened several connections; tell safe and idempotent methods
  apart.
- **Hook and analogy:** six images load one after another on one connection.
  A single checkout lane; it stops at pipelining, which HTTP/1.1 allows but
  few clients use.
- **Figures:** a waterfall computed from a connection model; the raw bytes of
  a recorded request.
- **Lab:** `solve(rawBytes)` parses messages from a byte stream, including
  `Content-Length` and chunked bodies. Hidden cases: chunked with extensions,
  two messages in one buffer, a malformed header (refused).
- **Evidence:** `curl --http1.1 -v` against the local server; connection
  reuse recorded.
- **Interview themes:** idempotency; keep-alive; status code semantics.
- **Problems:** none fits.
- **Sources:** RFC 9110; RFC 9112; MDN "Overview of HTTP",
  "Connection management in HTTP/1.x".

#### 20. HTTP/2: Streams and multiplexing (`http2`, ~25 min, intermediate)

- **Unit:** streams and frames on one connection, header compression in
  outline, and the head-of-line blocking that remains in TCP.
- **Prerequisites:** 19, 10.
- **Objectives:** trace interleaved frames for three requests; explain why one
  lost TCP segment stalls every stream; compare connection counts.
- **Hook and analogy:** the same page loads with one connection instead of six.
  Several conversations on one phone line, sentence by sentence; it stops at
  loss, where the line pauses for everyone.
- **Figures:** a frame-interleaving timeline from an HTTP/2 model.
- **Lab:** `solve(frames)` reassembles responses per stream. Hidden cases:
  interleaved DATA, a reset stream, a frame on a closed stream (refused).
- **Evidence:** `curl --http2` against the local Node `http2` server; streams
  per connection recorded.
- **Interview themes:** multiplexing; TCP HOL blocking; server push's
  retirement.
- **Problems:** none fits.
- **Sources:** RFC 9113; _HPBN_ "HTTP/2" ☐.

#### 21. QUIC and HTTP/3: Streams without transport head-of-line blocking (`quic-http3`, ~25 min, advanced)

- **Unit:** QUIC's independent streams over UDP, the combined transport and
  TLS handshake, and connection migration.
- **Prerequisites:** 20, 16 (and 8, if it is kept).
- **Objectives:** show why a lost packet stalls only its stream; count round
  trips to the first byte; explain connection IDs.
- **Hook and analogy:** a phone switches from Wi-Fi to cellular and the
  download continues. Separate lanes with their own toll booths; it stops at
  middleboxes that block UDP.
- **Figures:** a loss-impact comparison of HTTP/2 and HTTP/3, computed by
  the stream models of pages 20 and 21.
- **Lab:** `solve(packets, loss)` returns per-stream delivery under QUIC
  versus a single ordered stream. Hidden cases: loss on one stream, loss of
  a packet carrying two streams, reordering.
- **Evidence:** model only: this `curl` has no HTTP/3. An owner-run capture
  with an HTTP/3-capable client is optional.
- **Interview themes:** why QUIC is on UDP; 0-RTT and replay; migration.
- **Problems:** none fits.
- **Sources:** RFC 9000; RFC 9001; RFC 9114.

#### 22. Long-lived streams: WebSockets, SSE and gRPC (`streaming-protocols`, ~20 min, intermediate) _optional_

- **Unit:** keeping a connection open for server-initiated messages:
  WebSocket upgrade and frames, SSE, gRPC streams on HTTP/2.
- **Prerequisites:** 19, 20.
- **Objectives:** trace a WebSocket upgrade; choose among polling, SSE,
  WebSockets and gRPC; explain what proxies must allow.
- **Hook and analogy:** live prices behind a proxy freeze after 60 seconds.
  A phone line left open instead of redialling; it stops at idle timeouts
  (page 25).
- **Figures:** a frame-layout diagram computed by a WebSocket frame model.
- **Lab:** `solve(bytes)` parses WebSocket frames. Hidden cases: masked
  client frame, fragmented message, control frame, oversized length.
- **Evidence:** Node on loopback (upgrade bytes asserted).
- **Interview themes:** WebSockets vs SSE; gRPC streaming modes; proxy
  support.
- **Problems:** none fits.
- **Sources:** RFC 6455; RFC 9113.

### Chapter 7: Proxies, edge and connection performance

#### 23. Reverse proxies: L4 and L7 load balancing (`load-balancing`, ~25 min, intermediate)

- **Unit:** what a layer-4 balancer can see and do versus a layer-7 proxy;
  balancing algorithms; connection versus request distribution.
- **Prerequisites:** 19, 7.
- **Objectives:** predict how long-lived connections defeat L4 balancing;
  compare round robin and least-outstanding; explain TLS termination's place.
- **Hook and analogy:** one backend gets all gRPC traffic after a deploy. A
  maître d' seating parties versus a waiter assigning each course; it stops at
  health (page 24).
- **Figures:** a distribution chart computed by a balancer model.
- **Lab:** `solve(algorithm, backends, requests)` returns each request's
  backend. Hidden cases: sticky sessions, a long-lived connection, weights.
- **Evidence:** a recorded local proxy run with request counts per backend.
- **Interview themes:** L4 vs L7; consistent hashing pointer (distributed
  systems owns it); TLS termination.
- **Problems:** none fits.
- **Sources:** _A Systems Approach_ 9.3 ☐; RFC 9110 (intermediaries).

#### 24. Health checks and draining: Taking a backend out gently (`health-and-draining`, ~20 min, intermediate)

- **Unit:** active and passive health checks, thresholds, and draining
  connections before shutdown.
- **Prerequisites:** 23, OS `signals`.
- **Objectives:** predict how long a failed backend keeps receiving traffic;
  order the shutdown steps for zero dropped requests.
- **Hook and analogy:** every deploy drops a few requests. Closing a checkout
  lane by stopping new customers first; it stops at long-lived connections.
- **Figures:** a timeline of check results and routing state, from a
  health-check model.
- **Lab:** `solve(checks, thresholds)` returns routing state over time.
  Hidden cases: flapping, slow start, a passive ejection.
- **Evidence:** model; a recorded local drain with request counts.
- **Interview themes:** liveness vs readiness; graceful shutdown; connection
  draining.
- **Problems:** none fits.
- **Sources:** _A Systems Approach_ 9.3 ☐.

#### 25. Connection pools and timeouts: Keep-alive mismatches (`connection-pools`, ~25 min, intermediate)

- **Unit:** pooled connections, keep-alive, and the race when a proxy's idle
  timeout is shorter than the client's.
- **Prerequisites:** 15, 23.
- **Objectives:** size a pool from latency and concurrency; predict the
  error from an idle-timeout mismatch; set timeouts that avoid it.
- **Hook and analogy:** intermittent `ECONNRESET` exactly after quiet
  periods. Taxis waiting at a rank that leave after a while; it stops at the
  race, since a passenger can step in as the taxi leaves.
- **Figures:** a two-timeline diagram from a pool model; the recorded `relay`
  capture of the reset.
- **Lab:** `solve(poolConfig, proxyIdle, requests)` returns which requests
  fail. Hidden cases: equal timeouts, a pool smaller than concurrency,
  retry of a non-idempotent request.
- **Evidence:** `relay` with an idle timeout in a namespace; capture of the
  reset.
- **Interview themes:** pool sizing (Little's law link); keep-alive tuning;
  retry safety.
- **Problems:** none fits.
- **Sources:** MDN "Connection management in HTTP/1.x"; man7 `tcp(7)`
  (keep-alive options).

#### 26. HTTP caching and CDNs: Freshness at the edge (`http-caching`, ~25 min, intermediate)

- **Unit:** freshness and validation (`Cache-Control`, `ETag`), shared caches
  and what a CDN adds.
- **Prerequisites:** 19, 4.
- **Objectives:** decide whether a cached response is fresh; trace a
  revalidation; predict a CDN's hit ratio effect on latency.
- **Hook and analogy:** a fixed bug stays visible to some users for an hour.
  A newsstand's dated papers; it stops at validation, which asks the printer
  whether today's is still current.
- **Figures:** a freshness timeline computed by a cache model.
- **Lab:** `solve(response, requestTimes)` returns hit, revalidate or miss.
  Hidden cases: `no-store`, `max-age=0` with `ETag`, `Vary`, `s-maxage`.
- **Evidence:** `curl` against the local server with a caching proxy;
  headers recorded.
- **Interview themes:** cache invalidation; CDN placement; `Vary`.
- **Problems:** none fits.
- **Sources:** RFC 9111; MDN "HTTP caching".

### Chapter 8: Troubleshooting

#### 27. Reading a packet capture (`packet-captures`, ~25 min, intermediate)

- **Unit:** filters, following a stream, and reading flags, sequence numbers
  and timing from a capture.
- **Prerequisites:** 9, 10, 16.
- **Objectives:** find the handshake, data and teardown of one connection in
  a capture; spot a retransmission and a reset; time each phase.
- **Hook and analogy:** the recorded capture of the running request. A
  flight recorder; it stops at encryption, which hides the application.
- **Figures:** a phase timeline computed from the recorded capture summary.
- **Lab:** `solve(packets)` summarizes connections: phases, retransmissions,
  resets, durations. Hidden cases: two interleaved connections, a
  retransmission, a reset mid-transfer. Cross-checked against `tcpdump`'s
  own output for the recorded files.
- **Evidence:** recorded captures from earlier lessons, drift-checked.
- **Interview themes:** capture filters; what you can see in TLS traffic;
  where to capture.
- **Problems:** none fits.
- **Sources:** Wireshark User's Guide 7.2 "Following Protocol Streams" ☐;
  man7 `pcap-filter(7)` (to open when drafting).

#### 28. Diagnosing timeouts, resets and slow requests (`network-diagnosis`, ~30 min, advanced)

- **Unit:** a method: locate the phase (DNS, connect, TLS, server, transfer)
  and the component, then name the mechanism.
- **Prerequisites:** all earlier pages.
- **Objectives:** diagnose five recorded failures to a component and
  mechanism; write the evidence that would confirm each.
- **Hook and analogy:** the capstone: the running request fails in five
  different ways. None; the page uses the earlier analogies' limits instead.
- **Figures:** a decision tree computed from the diagnosis model, with each
  recorded failure's path; a table of what holds a sender back (its
  retransmission timer, the receiver's window, its congestion window) and how
  each looks in `ss`, from the recordings of pages 10 to 12, which it links.
- **Lab:** `solve(evidence)` returns the phase, component and mechanism.
  Hidden cases: DNS NXDOMAIN, SYN timeout to a dropped port, a certificate
  mismatch, an idle-timeout reset, a zero-window stall.
- **Evidence:** the five failures recorded in the namespace setup.
- **Interview themes:** "the site is slow"; "connections reset"; what you
  check first.
- **Problems:** none fits.
- **Sources:** all of the above.

## Duplication check (C5)

| Concept                         | Single teaching home                              | Other mentions                                                                                                                |
| ------------------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Readiness, `epoll`, event loops | OS `epoll`, `event-loop`                          | Pages 13–15 link; no re-teaching                                                                                              |
| Network namespaces              | OS `namespaces`                                   | Used as the lab tool from page 1 on, with a link                                                                              |
| Bandwidth-delay product         | Page 4                                            | Pages 11 and 12 remind in one sentence                                                                                        |
| Slow start                      | Page 12 (how the window grows, avoidance, loss)   | Page 4 counts the round trips it costs; page 12 links there for them                                                          |
| TCP keepalive                   | Page 7, with the idle limits of NAT and firewalls | Page 15 owns a socket's own deadlines and page 25 idle timeouts between pools and proxies; both, and page 22, remind and link |
| What limits a slow transfer     | Page 28 (the three limits side by side)           | Pages 10, 11 and 12 each teach one limit; page 11's pitfall only separates the receiver from the rest                         |
| Head-of-line blocking           | Page 20 (TCP-level)                               | Page 19 (within HTTP/1.1); page 21 contrasts                                                                                  |
| Idempotency                     | Page 19 (HTTP method semantics)                   | Distributed Systems owns retry protocols                                                                                      |
| Signals and graceful shutdown   | OS `signals`                                      | Page 24 links                                                                                                                 |
| Little's law                    | SPR (planned)                                     | Page 25 states it in one line and links when drafted                                                                          |
| Consistent hashing              | Distributed Systems                               | Page 23 links                                                                                                                 |
| Cryptographic primitives        | SPR ("Cryptography fundamentals")                 | Page 16 names them and links                                                                                                  |

Planned titles are new across all subjects; the planning change runs
`pnpm subject:report` to confirm no duplicate titles.

## Totals and drafting order

- **28 pages in 8 chapters, about 695 minutes** (11.5 hours) of reading and
  attempting. Pages 8 (UDP) and 22 (streaming) are marked optional; without
  them, 26 pages and about 655 minutes.
- **Before page 1:** one platform change adding the capture, `ip`/`ss` and
  `dig` tools and a namespace runner to the shared native runner (ADR 0010
  amendment), with tested refusal paths.
- **Order:** chapters in sequence; a chapter audit and pull request after
  each, as for Operating Systems.

## Decisions for the owner

1. **Answer the intake.** Each question has a default; "defaults" approves the
   shape above.
2. **Size.** Accept 28 pages, 26 without the two optional ones, or the trimmed
   22-page plan: merge 2 into 3, 11 into 12, 14 into 15, 24 into 23, and drop
   pages 8 and 22. _Recommendation: 26, dropping 8 and 22 for now, because
   UDP's essentials appear in DNS and QUIC, and streaming is more a design
   choice than a mechanism._
3. **Root in a namespace.** Captures and `nft` rules need root (or a user
   namespace) inside `unshare -n`. _Recommendation: allow it, with every
   recording made only inside a namespace; check `unshare -rn` without root on
   your WSL2 machine first, which was not tested here._
4. **HTTP/3 evidence.** Model only, or an owner-run capture with an
   HTTP/3-capable client. _Recommendation: model only._
5. **OpenSSL version.** Record with the system's 3.0.13, or extract Ubuntu
   26.04's newer build like the other tools. _Recommendation: extract, so the
   recordings do not depend on the base image._
6. **Boundaries.** Approve the ownership table, especially TLS (networking
   owns the wire, security owns primitives) and load balancing.
7. **Sources.** Register _Computer Networks: A Systems Approach_
   (book.systemsapproach.org), _High Performance Browser Networking_
   (hpbn.co) and the Wireshark User's Guide (www.wireshark.org/docs/).

## Risks and unverified claims (E7, E9)

- Every source page listed was opened on 2026-12-09 or 2026-12-10 (HTTP 200,
  title read) but not read in depth for each claim; that happens when each
  lesson is drafted. RFC 8312 is obsoleted by RFC 9438, which is cited
  instead. `pcap-filter(7)` was not opened.
- The tool checks ran in the agent's cloud container (kernel 6.18.44, no
  `netem`, default BBR), not on the owner's WSL2 machine. Whether WSL2 allows
  `unshare -n`, veth pairs, `nft` and `netem` there is unverified.
- Captures in this container ran as root; `unshare -rn` without root was not
  tried.
- Only a loopback capture inside `unshare -n` was tried. The veth pairs
  between namespaces and the `nft` masquerade rule are planned from the
  kernel configuration (`VETH` and `NF_TABLES` built in), not yet run.
- `dig` needed Ubuntu 26.04's `libssl3t64` alongside it on this Ubuntu 24.04
  base, and `tcpdump` needed several extra libraries; a setup script must
  extract them all.
- Capture summaries must be normalized (relative sequence numbers, no
  timestamps, TCP options that vary by kernel removed) before drift checks;
  the normalization is a design to test, not a tested result.
- Only one LeetCode problem fits (Validate IP Address); its list memberships
  have not been checked beyond confirming it is free.
- Analogies were not yet checked against every lesson in the catalog; each
  will be checked when its lesson is drafted (L3).
