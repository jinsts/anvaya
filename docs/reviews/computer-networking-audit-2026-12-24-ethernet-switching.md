---
title: Computer Networking, Ethernet and switches lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-24
auditedCommit: 4a28019
scope: lesson computer-networking/ethernet-switching
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: Ethernet and switches lesson audit

## Verdict

The Ethernet and switches lesson meets the standard for an agent draft once
F1 below is fixed, which this audit's commit does. It traces a learning
switch through every decision it makes (flood, forward, filter, broadcast),
shows what a moved host sees and what ends it, and counts a broadcast's
copies in a chain, a loop and a fully linked set of switches. A recorded
Linux bridge between three namespaces sends each port exactly the frames the
model forwards, including flooding again after its entries age out. Its
eight-case attempt lab fails against the starter, and an independent Python
implementation agrees on 1,000 of 1,000 inputs. **P0 0, P1 0, P2 1 (fixed
here), P3 2 (one fixed here).**

## What is present

From `pnpm subject:report computer-networking/ethernet-switching` at the
audited commit: no flags.

| Lesson             | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Model disclosure | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ------------------ | --: | --: | --: | ------: | ----------------- | ----------: | ---------------- | ----: | ------------------: | ------------------: | --------: | -------: |
| ethernet-switching |  20 |   3 |   5 |       5 | 2 (0)             |           4 | yes              |     2 |               4 (4) |               1 (1) |         8 |        0 |

`SwitchPorts` sets up the worked example, `SwitchTrace` sits inside both
"Check after predicting" disclosures (the second with `moved`),
`BridgeCapture` shows the recording and `StormGrowth` illustrates loops.

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                                            |
| ----- | --- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | Learning, forwarding, filtering, flooding, group addresses, ageing, moved hosts, broadcast domains, loops and spanning tree; VLANs as an interview answer, as the proposal plans. |
| C     | C2  | pass    | Spanning tree is named and its job stated, not half taught; the algorithm itself is out of scope (F3).                                                                            |
| C     | C3  | pass    | Prerequisite `computer-networking/layers-and-encapsulation`; the Ethernet header is reused, not re-taught.                                                                        |
| C     | C4  | pass    | 20 minutes, one mechanism (a learning switch's table).                                                                                                                            |
| C     | C5  | pass    | The previous lesson and, after this audit, the namespaces lesson are linked where they apply.                                                                                     |
| C     | C6  | pass    | The recording reuses the subject's namespace setup with the lesson's addresses; A, B and C keep the same MAC addresses in the model and the recording.                            |
| C     | C7  | n/a     | The subject's overview needs no change for this lesson.                                                                                                                           |
| C     | C8  | pass    | The topic moved from `planned` to `lessons` in `net-local-delivery`; two topics remain planned.                                                                                   |
| L     | L1  | pass    | Concrete summary; three demonstrable objectives; `draft` / `agent`.                                                                                                               |
| L     | L2  | pass    | Five reasoning questions (how a switch picks a port, hub, switch and router, a moved server, broadcast storms, VLANs); one has a follow-up.                                       |
| L     | L3  | pass    | A bridge between namespaces as the hook, a new receptionist as the analogy and "The analogy stops at loops". No other lesson uses it.                                             |
| L     | L4  | pass    | Switch, group address, filtering, flooding, broadcast domain and spanning tree are defined before use.                                                                            |
| L     | L5  | pass    | Two predictions, both gated.                                                                                                                                                      |
| L     | L6  | pass    | The rules are stated before the first prediction; the outcomes are in the disclosures.                                                                                            |
| L     | L7  | pass    | Six frames are worked with the table after each; the moved host is worked frame by frame.                                                                                         |
| L     | L8  | pass    | Group sources, decreasing times, expiry at the boundary, two hosts behind one port and empty input are stated or tested.                                                          |
| L     | L9  | pass    | Model disclosure, then "The tests check" paragraph.                                                                                                                               |
| L     | L10 | pass    | `01 /` is `pnpm lab computer-networking/ethernet-switching`; `02 /` runs the lab's tests, where the learner adds `capacity`.                                                      |
| L     | L11 | pass    | One ConceptCheck, three options, one correct, each explained.                                                                                                                     |
| L     | L12 | pass    | Five recap bullets.                                                                                                                                                               |
| L     | L13 | pass    | The previous lesson is linked with what it built.                                                                                                                                 |
| V     | V1  | pass    | The network, the trace, the recording and the storm table each carry one idea.                                                                                                    |
| V     | V2  | pass    | `SwitchPorts` places hosts from the model's final table; `SwitchTrace` and `StormGrowth` call the model; `BridgeCapture` reads `learning.txt` and runs the model beside it.       |
| V     | V3  | pass    | No overflow at 390 or 1280 px in either theme, or without JavaScript (VERIFICATION.md).                                                                                           |
| V     | V4  | pass    | The SVG has a title and a description listing every host's port; the tables have row and column headers.                                                                          |
| V     | V5  | pass    | Static figures; the disclosures open without JavaScript.                                                                                                                          |
| V     | V6  | n/a     | No widget.                                                                                                                                                                        |
| V     | V7  | pass    | Captions start "Model:" or "Recorded" and say what the columns mean.                                                                                                              |
| V     | V8  | n/a     | No figure replaced.                                                                                                                                                               |
| E     | E1  | pass    | Displayed code is `model.ts`, `example.ts` and `learning.sh`.                                                                                                                     |
| E     | E2  | pass    | `switchingExample()` is asserted with `toBe`.                                                                                                                                     |
| E     | E3  | partial | `learning.txt` is drift-checked and asserted frame by frame, but at the audited commit it did not show that spanning tree was off, which the page stated (F1, fixed here).        |
| E     | E4  | n/a     | No measurements.                                                                                                                                                                  |
| E     | E5  | n/a     | No measurements.                                                                                                                                                                  |
| E     | E6  | pass    | The runner needs unshare, iproute2 and tcpdump; the native test skips when they are absent.                                                                                       |
| E     | E7  | pass    | Every decision and count was computed or read from the recording; see Verification performed.                                                                                     |
| E     | E8  | pass    | Opened on 2026-12-24: A Systems Approach 3.2 and 2.6, RFC 7042, ip-link(8) and bridge(8).                                                                                         |
| E     | E9  | pass    | The algorithm is the book's; the `ageing_time` unit is the recording's, set against the man page's wording, and the page says so.                                                 |
| E     | E10 | n/a     | No earlier record to correct.                                                                                                                                                     |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                                                          |
| P     | P2  | pass    | Eight `unseen case` contracts; refusals expect `RangeError`.                                                                                                                      |
| P     | P3  | pass    | `pnpm lab computer-networking/ethernet-switching`: 8 of 8 failed against the starter.                                                                                             |
| P     | P4  | pass    | `practice.test.ts` runs the contracts on `solve`; the Python implementation agreed on all 1,000 inputs.                                                                           |
| P     | P5  | pass    | The README's example and card 01's frames are not hidden cases.                                                                                                                   |
| P     | P6  | pass    | README titled "Independent practice".                                                                                                                                             |
| P     | P7  | n/a     | No problem fits; the proposal lists none.                                                                                                                                         |
| W     | W1  | pass    | Draft status.                                                                                                                                                                     |
| W     | W2  | pass    | "Ethernet and switches: Frames that find their port" was planned on main.                                                                                                         |
| W     | W3  | pass    | One lesson in the commit.                                                                                                                                                         |
| W     | W4  | pass    | Recording and model with tests, contracts and cross-check, figures, then prose.                                                                                                   |
| W     | W5  | pass    | Full gate and screenshot review (VERIFICATION.md), and the gate rerun after F1's fix.                                                                                             |
| W     | W6  | pass    | VERIFICATION.md entries.                                                                                                                                                          |
| W     | W7  | pass    | Conventional commit.                                                                                                                                                              |
| W     | W8  | pass    | Owner items listed in VERIFICATION.md, below and in the pull request.                                                                                                             |
| W     | W9  | pass    | The path was updated with the lesson; no e2e count depends on it.                                                                                                                 |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                                             |

## Findings

### F1 · P2. "Runs without spanning tree" was not in the recording (E3, E9) — fixed

The page said the recorded bridge runs without spanning tree, but the
recording printed only the ageing time. `learning.sh` now prints `stp_state`
first, the artifact was re-recorded (and is `same` on rerun), a test asserts
`stp_state 0`, and the page cites it.

### F2 · P3. The hook asserted a container habit without a source (E9) — fixed

"Containers … often reach each other through a Linux bridge" had no
evidence. The hook now says network namespaces, which the namespaces lesson
shows containers are built from, can reach each other through a bridge, as
the recording's three do, and links that lesson.

### F3 · P3. The spanning tree algorithm is named, not taught (C1)

The page says what spanning tree achieves and shows why loops need it, but
not how switches elect a root and choose ports. Smallest fix: a short
follow-up lesson or section, from A Systems Approach 3.2.3, with a model of
the election on the loop figures.

## Factual errors

None found at the audited commit. Every decision and count is asserted by
`labs/computer-networking/ethernet-switching/model.test.ts`. Recording the
evidence caught a missing datagram (tcpdump's block delivery, fixed with
immediate mode), and hand-checking caught a wrong contract case, both before
the draft was committed and recorded in VERIFICATION.md.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

1. F1 and F2 are fixed in this commit.
2. F3 is a possible later addition the owner can choose.

## Verification performed

`pnpm subject:report computer-networking/ethernet-switching` (no flags),
`pnpm lab computer-networking/ethernet-switching` (8 of 8 failed),
`pnpm exec vitest run labs/computer-networking/ethernet-switching/` (20
passed), the Python cross-check (1,000 of 1,000 agree),
`node labs/computer-networking/native/registry.ts --record --only learning`
and a rerun showing `same`, the full gate recorded in `docs/VERIFICATION.md`
and its rerun after F1's fix, `pnpm shots
computer-networking/ethernet-switching` plus a Playwright capture with every
disclosure open at 1280 and 390 px in both themes and the page without
JavaScript (every image opened), and the cited pages opened. Not checked: a
real-device keyboard and screen-reader pass.
