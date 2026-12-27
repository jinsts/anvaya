---
title: Computer Networking, NAT and stateful firewalls lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-25
auditedCommit: 51206e4
scope: lesson computer-networking/connection-tracking
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: NAT and stateful firewalls lesson audit

## Verdict

The lesson meets the standard for an agent draft. One table of flows explains
address translation, stateful filtering and connections that die in silence,
and each of the three is recorded on a real nftables router. The model agrees
with the recording and with RFC 3022's example, and a Python implementation
that works without a table agrees on 10,000 of 10,000 packets. **P0 0, P1 0,
P2 0, P3 3 (one fixed here).**

## What is present

From `pnpm subject:report computer-networking/connection-tracking` at the
audited commit: no flags.

| Lesson              | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Model disclosure | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ------------------- | --: | --: | --: | ------: | ----------------- | ----------: | ---------------- | ----: | ------------------: | ------------------: | --------: | -------: |
| connection-tracking |  30 |   3 |   5 |       5 | 2 (0)             |           4 | yes              |     2 |               4 (4) |               1 (1) |         8 |        0 |

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                     |
| ----- | --- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| C     | C1  | pass    | Source NAT, the tracked flow, stateful filtering, expiry, keepalive and ports running out, as the proposal lists.                          |
| C     | C2  | partial | The page does not say that it leaves out translation of the destination, which publishes a service behind NAT (F2).                        |
| C     | C3  | pass    | Prerequisite `longest-prefix-routing`, as proposed.                                                                                        |
| C     | C4  | pass    | 30 minutes, one mechanism: the table of flows.                                                                                             |
| C     | C5  | pass    | Private addresses and forwarding are linked to their lessons.                                                                              |
| C     | C6  | pass    | Chapter 1's client and server, and the router of the previous page.                                                                        |
| C     | C7  | n/a     | judged in the chapter audit.                                                                                                               |
| C     | C8  | pass    | The topic moved from `planned` to `lessons`; the chapter has nothing left planned.                                                         |
| L     | L1  | pass    | Concrete summary, three demonstrable objectives, `draft` and `agent`.                                                                      |
| L     | L2  | pass    | Five reasoning questions, one with a follow-up.                                                                                            |
| L     | L3  | pass    | Updates that stop without an error, a hotel switchboard, and "The analogy stops at when the note is thrown away". No other lesson uses it. |
| L     | L4  | pass    | NAT, SNAT, tracked flow, connection tracking, stateful firewall and keepalive are defined at first use.                                    |
| L     | L5  | pass    | Two predictions, both gated.                                                                                                               |
| L     | L6  | pass    | The six packets are listed before the question, and the kernel's entry comes after the first answer.                                       |
| L     | L7  | pass    | Two connection setups on both sides of the router, then six packets with the table after each.                                             |
| L     | L8  | pass    | A stranger, an entry that ends at the exact second, ports that run out and refusals.                                                       |
| L     | L9  | pass    | Model disclosure, then "The tests check".                                                                                                  |
| L     | L10 | pass    | `01 /` is the lab; `02 /` extends the model.                                                                                               |
| L     | L11 | pass    | One ConceptCheck with three explained options; the correct one is what the recording shows.                                                |
| L     | L12 | pass    | Five bullets.                                                                                                                              |
| L     | L13 | pass    | The addressing and routing lessons are linked with the question each left open.                                                            |
| V     | V1  | pass    | Rewriting, the story, the idle times and the lost update each have one figure.                                                             |
| V     | V2  | pass    | Three figures read the recording; `FlowStory` calls the model.                                                                             |
| V     | V3  | pass    | No overflow at 390 or 1280 px in either theme or without JavaScript.                                                                       |
| V     | V4  | pass    | Rewritten ends are bold and underlined, and dropped packets say so and have a dashed edge; tables have headers.                            |
| V     | V5  | pass    | Static.                                                                                                                                    |
| V     | V6  | n/a     | no widget (F1).                                                                                                                            |
| V     | V7  | pass    | Captions start "Recorded:" or "Model:", and the shortened timeout is stated.                                                               |
| V     | V8  | n/a     | nothing replaced.                                                                                                                          |
| E     | E1  | pass    | `model.ts`, `example.ts`, `router.nft`, `nat.sh` and `nat.txt` are imported.                                                               |
| E     | E2  | pass    | `trackingExample()` is asserted exactly.                                                                                                   |
| E     | E3  | pass    | `nat.txt` is drift-checked, and its rewrites, entries, refused connection, default times and lost update are asserted against the model.   |
| E     | E4  | n/a     | no timing is claimed.                                                                                                                      |
| E     | E5  | n/a     | no timing is claimed.                                                                                                                      |
| E     | E6  | pass    | The runner needs unshare, iproute2, tcpdump, nft and curl and skips without them.                                                          |
| E     | E7  | pass    | Every rewrite, time and verdict comes from the recording or the model.                                                                     |
| E     | E8  | pass    | Opened on 2026-12-25: RFC 3022, 4787 and 5382, the kernel's nf_conntrack settings and tcp(7).                                              |
| E     | E9  | pass    | The recovery when the client speaks first rests on the kernel's documentation and is worded that way (F3).                                 |
| E     | E10 | n/a     | nothing to correct.                                                                                                                        |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                   |
| P     | P2  | pass    | Eight cases; a refusal expects `RangeError`.                                                                                               |
| P     | P3  | pass    | 8 of 8 failed against the starter.                                                                                                         |
| P     | P4  | pass    | `practice.test.ts`, the recording, and Python on 10,000 packets.                                                                           |
| P     | P5  | pass    | Card 01's router and the README's example are not hidden cases.                                                                            |
| P     | P6  | pass    | Titled "Independent practice".                                                                                                             |
| P     | P7  | n/a     | none fits; the proposal lists none.                                                                                                        |
| W     | W1  | pass    | Draft.                                                                                                                                     |
| W     | W2  | pass    | Planned on main.                                                                                                                           |
| W     | W3  | pass    | One lesson in the commit.                                                                                                                  |
| W     | W4  | pass    | Lab and recording, figures, then prose.                                                                                                    |
| W     | W5  | pass    | Full gate and screenshot review.                                                                                                           |
| W     | W6  | pass    | VERIFICATION.md entry.                                                                                                                     |
| W     | W7  | pass    | Conventional commit.                                                                                                                       |
| W     | W8  | pass    | Owner items below and in VERIFICATION.md.                                                                                                  |
| W     | W9  | pass    | Path updated; no count depends on it.                                                                                                      |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                      |

## Findings

### F1 · P3. A static story instead of the proposed stepper (V6, W8)

The proposal planned a stepper through the connection-tracking table. The
page lists the six packets with the table after each, which also works without
JavaScript. A stepper would let the learner predict one packet at a time.

### F2 · P3. Translation of the destination was not mentioned (C2) — fixed

A reader who runs a service behind NAT would look for port forwarding, and the
page did not say that it covers only the source. It now says so in one
sentence, using RFC 3022's description.

### F3 · P3. The recovery when the client speaks first is not recorded (E9)

The page says that Linux by default starts a new entry for an established
connection it does not know, from the kernel's documentation. Smallest fix:
let the client in `nat.sh` send after the lost update and record what the
server then receives.

## Factual errors

None found.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

1. F2 is fixed in this commit.
2. F3, then F1 if the owner wants the stepper.

## Verification performed

`pnpm subject:report computer-networking/connection-tracking` (no flags),
`pnpm lab computer-networking/connection-tracking` (8 of 8 failed), `pnpm exec
vitest run labs/computer-networking/connection-tracking/` (22 passed), the
Python cross-check (10,000 of 10,000 agree), the recording and two reruns
showing `same`, the full gate recorded in `docs/VERIFICATION.md` and its rerun
with this audit, captures of every figure with every disclosure open at 1280
and 390 px in both themes and of the page without JavaScript, and the cited
pages opened. Not checked: a real-device keyboard and screen-reader pass.
