---
title: Computer Networking, routing tables lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-25
auditedCommit: 429c823
scope: lesson computer-networking/longest-prefix-routing
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: routing tables lesson audit

## Verdict

The lesson meets the standard for an agent draft. It explains one rule, the
longest matching prefix, through a VPN route that breaks one service, then
follows a packet through four machines, each with its own table. The kernel's
recorded table, choices and ICMP reports agree with the model, and a separate
Python implementation agrees on 1,500 of 1,500 random tables. **P0 0, P1 0, P2
0, P3 3.**

## What is present

From `pnpm subject:report computer-networking/longest-prefix-routing` at the
audited commit: no flags.

| Lesson                 | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Model disclosure | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ---------------------- | --: | --: | --: | ------: | ----------------- | ----------: | ---------------- | ----: | ------------------: | ------------------: | --------: | -------: |
| longest-prefix-routing |  25 |   3 |   5 |       5 | 2 (0)             |           4 | yes              |     2 |               5 (5) |               1 (1) |         8 |        0 |

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                         |
| ----- | --- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | partial | Longest match, default routes, next hops, metrics, TTL and loops, as the proposal lists. IPv6 appears only in the lab, the trie and one interview answer (F2). |
| C     | C2  | pass    | Routing protocols are left out; the page says where its routes come from.                                                                                      |
| C     | C3  | pass    | Prerequisite `ip-addressing`, as proposed.                                                                                                                     |
| C     | C4  | pass    | 25 minutes, one question: which route a packet takes.                                                                                                          |
| C     | C5  | pass    | Address resolution is linked for the router's MAC address; CIDR blocks are not retaught.                                                                       |
| C     | C6  | pass    | Continues the addressing page's 10.20.0.0/16 and Chapter 1's client and server addresses.                                                                      |
| C     | C7  | n/a     | judged in the chapter audit.                                                                                                                                   |
| C     | C8  | pass    | The topic moved from `planned` to `lessons`.                                                                                                                   |
| L     | L1  | pass    | Concrete summary, three demonstrable objectives, `draft` and `agent`.                                                                                          |
| L     | L2  | pass    | Five reasoning questions, one with a follow-up.                                                                                                                |
| L     | L3  | pass    | A VPN that breaks one service, signs at a road junction, and "The analogy stops at ties". No other lesson uses it.                                             |
| L     | L4  | pass    | Route, next hop, default route, default gateway, longest prefix, metric, TTL and trie are defined at first use.                                                |
| L     | L5  | pass    | Two predictions, both gated.                                                                                                                                   |
| L     | L6  | pass    | The hook names the service that broke, so the first prediction asks why, not which. The nested figure, which shows one answer, comes after the disclosure.     |
| L     | L7  | pass    | Five destinations against one table, then one packet through four machines.                                                                                    |
| L     | L8  | pass    | A tie, a missing route, a loop and an address no machine has.                                                                                                  |
| L     | L9  | pass    | Model disclosure, then "The tests check".                                                                                                                      |
| L     | L10 | pass    | `01 /` is the lab; `02 /` extends the model.                                                                                                                   |
| L     | L11 | pass    | One ConceptCheck with three explained options, asserted by a test.                                                                                             |
| L     | L12 | pass    | Five bullets.                                                                                                                                                  |
| L     | L13 | pass    | The addressing and address resolution lessons are linked with what they showed.                                                                                |
| V     | V1  | pass    | Table, choices, nesting, hops and probes each have one figure.                                                                                                 |
| V     | V2  | pass    | `ClientRoutes`, `RouteChoices` and `ProbeReports` read the recording; `RouteNest` and `HopByHop` call the model.                                               |
| V     | V3  | pass    | No overflow at 390 or 1280 px in either theme or without JavaScript.                                                                                           |
| V     | V4  | pass    | The chosen route is named in words as well as tinted; the boxes that match have thicker borders; tables have headers.                                          |
| V     | V5  | pass    | Static.                                                                                                                                                        |
| V     | V6  | n/a     | no widget.                                                                                                                                                     |
| V     | V7  | pass    | Captions start "Recorded:" or "Model:", and the invented column says so.                                                                                       |
| V     | V8  | n/a     | nothing replaced.                                                                                                                                              |
| E     | E1  | pass    | `model.ts`, `example.ts`, `routes.sh` and `routes.txt` are imported.                                                                                           |
| E     | E2  | pass    | `routingExample()` is asserted exactly.                                                                                                                        |
| E     | E3  | pass    | `routes.txt` is drift-checked, and its table, choices, tie, missing route and reports are asserted against the model.                                          |
| E     | E4  | n/a     | no timing.                                                                                                                                                     |
| E     | E5  | n/a     | no timing.                                                                                                                                                     |
| E     | E6  | pass    | The runner needs unshare, iproute2 and tcpdump and skips without them.                                                                                         |
| E     | E7  | pass    | Every choice and report comes from the recording or the model.                                                                                                 |
| E     | E8  | pass    | Opened on 2026-12-25: RFC 1812 and 4632, _A Systems Approach_ 3.3, ip-route(8) and traceroute(8).                                                              |
| E     | E9  | pass    | The statements about a distant router and a site that moves follow from the rule; VERIFICATION.md lists them for the owner.                                    |
| E     | E10 | n/a     | nothing to correct.                                                                                                                                            |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                                       |
| P     | P2  | pass    | Eight cases; refusals expect `RangeError` or "No route".                                                                                                       |
| P     | P3  | pass    | 8 of 8 failed against the starter.                                                                                                                             |
| P     | P4  | pass    | `practice.test.ts`, the kernel's choices, and Python on 1,500 tables.                                                                                          |
| P     | P5  | pass    | Card 01's table and the README's are not hidden cases.                                                                                                         |
| P     | P6  | pass    | Titled "Independent practice".                                                                                                                                 |
| P     | P7  | n/a     | none fits; the one that would is paid-only.                                                                                                                    |
| W     | W1  | pass    | Draft.                                                                                                                                                         |
| W     | W2  | pass    | Planned on main.                                                                                                                                               |
| W     | W3  | pass    | One lesson in the commit.                                                                                                                                      |
| W     | W4  | pass    | Lab and recording, figures, then prose.                                                                                                                        |
| W     | W5  | pass    | Full gate and screenshot review.                                                                                                                               |
| W     | W6  | pass    | VERIFICATION.md entry.                                                                                                                                         |
| W     | W7  | pass    | Conventional commit.                                                                                                                                           |
| W     | W8  | pass    | Owner items below and in VERIFICATION.md.                                                                                                                      |
| W     | W9  | pass    | Path updated; no count depends on it.                                                                                                                          |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                          |

## Findings

### F1 · P3. Nested boxes instead of the proposed trie figure (W8)

The proposal planned a drawing of a prefix trie with the chosen path marked.
The page draws the client's prefixes inside each other, which shows the same
nesting without 32 levels of single branches, and describes the trie in text.
The owner may prefer the trie.

### F2 · P3. The text shows no IPv6 route (C1)

Longest match is the same for IPv6, and the lab tests it, but every table and
the recording are IPv4, because this machine's kernel starts with IPv6
disabled. Smallest fix: a sentence with one IPv6 table, or a recording made on
another machine.

### F3 · P3. No failure of a next hop (C2)

The model knows an address that no machine has, but the page does not say what
a sender sees when a route exists and the router does not answer: a timeout or
"no route to host" after ARP fails, not "network is unreachable". One interview
answer touches on it. Smallest fix: record `curl` to such a destination and add
two sentences.

## Factual errors

None found.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

F3 first, because it helps with diagnosis; F1 and F2 are the owner's to
decide.

## Verification performed

`pnpm subject:report computer-networking/longest-prefix-routing` (no flags),
`pnpm lab computer-networking/longest-prefix-routing` (8 of 8 failed), `pnpm
exec vitest run labs/computer-networking/longest-prefix-routing/` (27 passed),
the Python cross-check (1,500 of 1,500 agree), the recording and two reruns
showing `same`, the full gate recorded in `docs/VERIFICATION.md` and its rerun
with this audit, captures of every figure with every disclosure open at 1280
and 390 px in both themes and of the page without JavaScript, and the cited
pages opened. Not checked: a real-device keyboard and screen-reader pass.
