---
title: Computer Networking, TCP connection lifecycle lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-25
auditedCommit: 53f296c
scope: lesson computer-networking/tcp-connections
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: TCP connection lifecycle lesson audit

## Verdict

The lesson meets the standard for an agent draft. Both ends of a connection
are followed by state, and the model behind every figure sends the recorded
packets, passes through the recorded states and makes exactly the changes of
RFC 9293's state diagram. The one gap that weakened teaching, a section on
resets without a figure, is fixed in this commit. **P0 0, P1 0, P2 1 (fixed),
P3 2.**

## What is present

From `pnpm subject:report computer-networking/tcp-connections` at the audited
commit: no flags.

| Lesson          | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Model disclosure | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| --------------- | --: | --: | --: | ------: | ----------------- | ----------: | ---------------- | ----: | ------------------: | ------------------: | --------: | -------: |
| tcp-connections |  30 |   3 |   6 |       4 | 2 (0)             |           4 | yes              |     2 |               3 (3) |               1 (1) |         8 |        0 |

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                          |
| ----- | --- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | Handshake, teardown, all eleven states, TIME-WAIT, running out of ports, resets and SYN floods, as the proposal lists.                          |
| C     | C2  | pass    | The model names what it leaves out: data, a clock and the check of a reset. Backlogs and half-close belong to planned pages.                    |
| C     | C3  | pass    | Prerequisite `latency-and-bandwidth`, as proposed.                                                                                              |
| C     | C4  | pass    | 30 minutes, one mechanism: the state of each end.                                                                                               |
| C     | C5  | pass    | The handshake's cost stays in the latency lesson, which is linked; keepalive stays in the connection tracking lesson.                           |
| C     | C6  | pass    | The recordings' client and server from Chapters 1 and 2.                                                                                        |
| C     | C7  | n/a     | judged in the chapter audit.                                                                                                                    |
| C     | C8  | pass    | The topic moved from `planned` to `lessons`.                                                                                                    |
| L     | L1  | pass    | Concrete summary, three demonstrable objectives, `draft` and `agent`.                                                                           |
| L     | L2  | pass    | Six reasoning questions, two with a follow-up.                                                                                                  |
| L     | L3  | pass    | A payment service that runs out of ports, two radio operators, and "The analogy stops at how the two know each other". No other lesson uses it. |
| L     | L4  | partial | The section on resets had no figure (F1, fixed here), and running out of ports has only text (F2).                                              |
| L     | L5  | pass    | Two predictions, both gated.                                                                                                                    |
| L     | L6  | pass    | The closing ladder and the crossing close are inside their disclosures.                                                                         |
| L     | L7  | pass    | The recorded connection, event by event, as the model's verified output.                                                                        |
| L     | L8  | pass    | CLOSE-WAIT as a program's leak, `tcp_fin_timeout`, `tcp_tw_reuse` and tests on localhost.                                                       |
| L     | L9  | pass    | Model disclosure, then "The tests check".                                                                                                       |
| L     | L10 | pass    | `01 /` is the lab; `02 /` extends the model.                                                                                                    |
| L     | L11 | pass    | One ConceptCheck with three explained options.                                                                                                  |
| L     | L12 | pass    | Five bullets.                                                                                                                                   |
| L     | L13 | pass    | The latency and connection tracking lessons link here, and this page links the first.                                                           |
| V     | V1  | pass    | Ladders of segments and states, the state diagram and the explorer.                                                                             |
| V     | V2  | pass    | Every ladder and the explorer run the tested model.                                                                                             |
| V     | V3  | pass    | No overflow at 390 or 1280 px in either theme or without JavaScript.                                                                            |
| V     | V4  | pass    | Labels carry the meaning; client and server paths differ by width and dashes; the explorer has a keyboard test.                                 |
| V     | V5  | pass    | The ladders and the diagram teach the same without the explorer.                                                                                |
| V     | V6  | pass    | The learner chooses the order of events, which a figure cannot offer.                                                                           |
| V     | V7  | pass    | Captions say "tested model", and which parts match the recording.                                                                               |
| V     | V8  | n/a     | nothing replaced.                                                                                                                               |
| E     | E1  | pass    | Model, example, both programs, the script and its output are imported.                                                                          |
| E     | E2  | pass    | The output is asserted exactly.                                                                                                                 |
| E     | E3  | pass    | `lifecycle.txt` is drift-checked, and its packets, states, refusal, abort and port experiment are asserted against the model.                   |
| E     | E4  | n/a     | no timing is claimed.                                                                                                                           |
| E     | E5  | n/a     | no timing is claimed.                                                                                                                           |
| E     | E6  | pass    | The runner needs unshare, iproute2, tcpdump and nft and skips without them.                                                                     |
| E     | E7  | pass    | Every state and number comes from the recording or the model.                                                                                   |
| E     | E8  | pass    | RFC 9293, RFC 4987, the kernel's IP sysctl page and ss(8) were opened.                                                                          |
| E     | E9  | pass    | The error after a clean close without TIME-WAIT is computed and listed for the owner.                                                           |
| E     | E10 | n/a     | nothing to correct.                                                                                                                             |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                        |
| P     | P2  | pass    | Eight cases with refusals.                                                                                                                      |
| P     | P3  | pass    | 8 of 8 failed against the starter.                                                                                                              |
| P     | P4  | pass    | `practice.test.ts`, RFC 9293's Figure 5, the recording, and Python on 4,000 event orders.                                                       |
| P     | P5  | pass    | Card 01's order of events is not a hidden case.                                                                                                 |
| P     | P6  | pass    | Titled "Independent practice".                                                                                                                  |
| P     | P7  | n/a     | none fits; the proposal lists none.                                                                                                             |
| W     | W1  | pass    | Draft.                                                                                                                                          |
| W     | W2  | pass    | Planned on main.                                                                                                                                |
| W     | W3  | pass    | One lesson in the commit.                                                                                                                       |
| W     | W4  | pass    | Lab and recording, figures, then prose.                                                                                                         |
| W     | W5  | pass    | Full gate and screenshot review.                                                                                                                |
| W     | W6  | pass    | VERIFICATION.md entry.                                                                                                                          |
| W     | W7  | pass    | Conventional commit.                                                                                                                            |
| W     | W8  | pass    | Owner items below and in VERIFICATION.md.                                                                                                       |
| W     | W9  | pass    | Path and the chapter list of the browser tests updated.                                                                                         |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                           |

## Findings

### F1 · P2. Resets were explained without a figure (L4, V1) — fixed

The page draws every opening and closing, but a reset, which is the exception
to all of them, was only described. The page now shows an aborted connection
with the same ladder, computed from the model that is compared with the
recorded abort.

### F2 · P3. Running out of ports has no figure (L4)

The arithmetic, 28,232 ports held for 60 seconds, and the recorded experiment
with one port are in the text. A chart of ports in use against connections per
second would show when the limit is reached. Skill: enhance-lesson.

### F3 · P3. The error after a clean close is not recorded (E9)

The page says that without TIME-WAIT a repeated FIN would be answered with a
reset. The model computes it. Linux cannot be told to skip TIME-WAIT, so a
recording would have to drop the last ACK and remove the client's socket.

## Factual errors

None found.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

1. F1 is fixed in this commit.
2. F2, then F3 if the owner wants the recording.

## Verification performed

`pnpm subject:report computer-networking/tcp-connections` (no flags),
`pnpm lab computer-networking/tcp-connections` (8 of 8 failed), the lab's 21
tests and the widget's 2, the Python cross-check (4,000 of 4,000 agree), the
recording and five reruns showing `same`, the full gate recorded in
`docs/VERIFICATION.md` and its rerun with this audit, captures of every figure
with every disclosure open at 1280 and 390 px in both themes, and the cited
pages opened. Not checked: a real-device keyboard and screen-reader pass.
