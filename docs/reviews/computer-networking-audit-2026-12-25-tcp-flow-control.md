---
title: Computer Networking, Flow control lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-25
auditedCommit: f6cc678
scope: lesson computer-networking/tcp-flow-control
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: Flow control lesson audit

## Verdict

The lesson meets the standard for an agent draft. A learner sees the window
close and open by two rules, and then the same rules in a stalled transfer
recorded on Linux, including the probe that repairs a lost window update.
Nothing blocks the owner's review. **P0 0, P1 0, P2 0, P3 3.**

## What is present

From `pnpm subject:report computer-networking/tcp-flow-control` at the audited commit: no
flags.

| Lesson           | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Model disclosure | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ---------------- | --: | --: | --: | ------: | ----------------- | ----------: | ---------------- | ----: | ------------------: | ------------------: | --------: | -------: |
| tcp-flow-control |  25 |   3 |   5 |       6 | 1 (0)             |           3 | yes              |     2 |               3 (3) |               1 (1) |         8 |        0 |

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                      |
| ----- | --- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | The window, a stalled reader, zero windows and probes, silly windows, scaling and the two queues, as the proposal lists.                    |
| C     | C2  | pass    | The model names what it leaves out: congestion control and delayed ACKs. The network's limit belongs to the next planned page.              |
| C     | C3  | pass    | Prerequisites `tcp-reliability` and `latency-and-bandwidth` come earlier in the path.                                                       |
| C     | C4  | pass    | 25 minutes, one mechanism: the receiver's window.                                                                                           |
| C     | C5  | pass    | The bandwidth-delay product stays in the latency lesson, which now links here for scaling.                                                  |
| C     | C6  | pass    | The recordings' client and server, and the latency lesson's 1 Gbps over 100 ms.                                                             |
| C     | C7  | n/a     | judged in the chapter audit.                                                                                                                |
| C     | C8  | pass    | The topic moved from `planned` to `lessons`.                                                                                                |
| L     | L1  | pass    | Concrete summary, three demonstrable objectives, `draft` and `agent`.                                                                       |
| L     | L2  | pass    | Five reasoning questions, two with a follow-up.                                                                                             |
| L     | L3  | pass    | A service that hangs because its log collector is slow, a sink and its drain, and "The analogy stops at the pipe". No other lesson uses it. |
| L     | L4  | partial | Every mechanism has a figure except scaling, which has a computed table (F1).                                                               |
| L     | L5  | pass    | One prediction, gated, about the lost window update.                                                                                        |
| L     | L6  | pass    | The second half of the recording is drawn only inside its disclosure.                                                                       |
| L     | L7  | pass    | A buffer of 4,000 bytes through seven events, the same as the verified output.                                                              |
| L     | L8  | pass    | A large Send-Q that is blamed on the network, and a fixed `SO_RCVBUF`.                                                                      |
| L     | L9  | pass    | Model disclosure, then "The tests check".                                                                                                   |
| L     | L10 | pass    | `01 /` is the lab; `02 /` changes the model.                                                                                                |
| L     | L11 | pass    | One ConceptCheck with three explained options.                                                                                              |
| L     | L12 | pass    | Five bullets.                                                                                                                               |
| L     | L13 | pass    | The latency lesson does teach the bandwidth-delay product and links back; the previous lesson's backoff is used as it was taught.           |
| V     | V1  | pass    | The buffer step by step, the slow reader over time, and the recorded queues.                                                                |
| V     | V2  | pass    | Two from the tested model, one from the recording; the scaling table is computed.                                                           |
| V     | V3  | pass    | No overflow at 390 or 1280 px in either theme or without JavaScript.                                                                        |
| V     | V4  | pass    | Row labels carry the numbers; every part of a queue is listed below its bar in the same order, with name and number.                        |
| V     | V5  | pass    | No widget; every figure is static.                                                                                                          |
| V     | V6  | n/a     | no widget.                                                                                                                                  |
| V     | V7  | pass    | Captions say "tested model" or "Recorded".                                                                                                  |
| V     | V8  | n/a     | nothing replaced.                                                                                                                           |
| E     | E1  | pass    | Model, example, both programs, the script and its output are imported.                                                                      |
| E     | E2  | pass    | The output is asserted exactly.                                                                                                             |
| E     | E3  | pass    | `window.txt` is drift-checked, and its queues, windows, small read and probe are asserted.                                                  |
| E     | E4  | n/a     | no timing is claimed.                                                                                                                       |
| E     | E5  | pass    | The page names the one machine, the buffer limit and the packet size.                                                                       |
| E     | E6  | pass    | The runner needs unshare, iproute2, tcpdump and nft and skips without them.                                                                 |
| E     | E7  | pass    | Every number comes from the recording, the model or a cited page.                                                                           |
| E     | E8  | pass    | RFC 9293, RFC 7323, the kernel's IP sysctl page, ss(8), netstat(8) and send(2) were opened.                                                 |
| E     | E9  | partial | Why the server announces a shift of 7 is inferred (F2), and the blocked `write` is cited, not recorded (F3).                                |
| E     | E10 | n/a     | nothing to correct.                                                                                                                         |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                    |
| P     | P2  | pass    | Eight cases with refusals.                                                                                                                  |
| P     | P3  | pass    | 8 of 8 failed against the starter.                                                                                                          |
| P     | P4  | pass    | `practice.test.ts`, the recording, and Python on 4,000 random histories.                                                                    |
| P     | P5  | pass    | Card 01's buffer is not a hidden case.                                                                                                      |
| P     | P6  | pass    | Titled "Independent practice".                                                                                                              |
| P     | P7  | n/a     | none fits; the proposal lists none.                                                                                                         |
| W     | W1  | pass    | Draft.                                                                                                                                      |
| W     | W2  | pass    | Planned on main.                                                                                                                            |
| W     | W3  | pass    | One lesson in the commit.                                                                                                                   |
| W     | W4  | pass    | Lab and recording, figures, then prose.                                                                                                     |
| W     | W5  | pass    | Full gate and screenshot review.                                                                                                            |
| W     | W6  | pass    | VERIFICATION.md entry.                                                                                                                      |
| W     | W7  | pass    | Conventional commit.                                                                                                                        |
| W     | W8  | pass    | Owner items below and in VERIFICATION.md.                                                                                                   |
| W     | W9  | pass    | Path and the latency lesson updated.                                                                                                        |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                       |

## Findings

### F1 · P3. Window scaling has a table and no figure (L4)

The table is computed and shows the shift, the field and its step. A drawing of
the 16 bits and where the shift puts them would show why the last bytes of a
window are lost. Skill: enhance-lesson.

### F2 · P3. Why the shift is 7 is inferred (E9)

The page says that a shift of 7 fits this machine's largest buffer of 4 MiB. The
kernel page and RFC 7323 fit that reading, and the model computes the same
shift, but the kernel's source was not read.

### F3 · P3. The blocked `write` is not recorded (E9)

The hook's service hangs in `write`. The recording shows the sender's full
queue, but its client is a Node program, which does not block. send(2) is cited
for it. A small C or Python client under strace would show the call that does not
return. Skill: enhance-lesson.

## Factual errors

None found. The window after each event of the first figure, card 01's answer and
the three parts of the recorded queues were added up by hand.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

F3 first, because it ties the hook to evidence, then F1.

## Verification performed

`pnpm subject:report computer-networking/tcp-flow-control` (no flags),
`pnpm lab computer-networking/tcp-flow-control` (8 of 8 failed), the lab's 19
tests, the Python cross-check, the recording and its comparisons showing `same`,
the full gate recorded in `docs/VERIFICATION.md` and its rerun with this audit,
captures of every figure with every disclosure open at 1280 and 390 px in both
themes, and the cited pages opened. Not checked: a real-device keyboard and
screen-reader pass.
