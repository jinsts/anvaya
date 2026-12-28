---
title: Computer Networking, TCP reliability lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-25
auditedCommit: 84ea0c0
scope: lesson computer-networking/tcp-reliability
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: TCP reliability lesson audit

## Verdict

The lesson meets the standard for an agent draft. It follows one lost segment
in the middle and one at the end, and the same model that draws both sends the
recorded segments and ACK numbers in the recorded order. The timeouts on the
page are those the kernel reported. Nothing blocks the owner's review. **P0 0,
P1 0, P2 0, P3 3.**

## What is present

From `pnpm subject:report computer-networking/tcp-reliability` at the audited
commit: no flags.

| Lesson          | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Model disclosure | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| --------------- | --: | --: | --: | ------: | ----------------- | ----------: | ---------------- | ----: | ------------------: | ------------------: | --------: | -------: |
| tcp-reliability |  28 |   3 |   5 |       6 | 2 (0)             |           4 | yes              |     2 |               3 (3) |               1 (1) |         8 |        0 |

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                           |
| ----- | --- | ------- | -------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | Sequence and ACK numbers, fast retransmit, SACK, the timeout, backing off, Karn's rule and tail loss, as the proposal lists.     |
| C     | C2  | pass    | The model names what it leaves out: windows, SACK, RACK and probes. Windows and congestion belong to the next two planned pages. |
| C     | C3  | pass    | Prerequisite `tcp-connections`, the lesson before it.                                                                            |
| C     | C4  | pass    | 28 minutes, one mechanism: finding a loss and repeating.                                                                         |
| C     | C5  | pass    | The handshake and TIME-WAIT are linked, and the size of a window is left to flow control.                                        |
| C     | C6  | pass    | The two services of earlier lessons and the recordings' client and server.                                                       |
| C     | C7  | n/a     | judged in the chapter audit.                                                                                                     |
| C     | C8  | pass    | The topic moved from `planned` to `lessons`.                                                                                     |
| L     | L1  | pass    | Concrete summary, three demonstrable objectives, `draft` and `agent`.                                                            |
| L     | L2  | pass    | Five reasoning questions, one with a follow-up.                                                                                  |
| L     | L3  | pass    | Requests that are slow in two sizes, numbered fax pages, and "The analogy stops at silence". No other lesson uses it.            |
| L     | L4  | partial | Each section has a figure, but selective acknowledgements are only described (F1).                                               |
| L     | L5  | pass    | Two predictions, both gated.                                                                                                     |
| L     | L6  | pass    | The loss at the end is drawn only inside its disclosure.                                                                         |
| L     | L7  | pass    | Round trips of 80, 80 and 160 ms, the first three lines of the verified output.                                                  |
| L     | L8  | pass    | The 200 ms minimum in a data center, a long outage, and an ACK that is taken for an answer.                                      |
| L     | L9  | pass    | Model disclosure, then "The tests check".                                                                                        |
| L     | L10 | pass    | `01 /` is the lab; `02 /` extends the model.                                                                                     |
| L     | L11 | pass    | One ConceptCheck with three explained options.                                                                                   |
| L     | L12 | pass    | Five bullets.                                                                                                                    |
| L     | L13 | pass    | The previous lesson does show the numbers of SYN and FIN and a repeated FIN; connection tracking links here.                     |
| V     | V1  | pass    | Two ladders, a chart of the timeout and a time line of repeats.                                                                  |
| V     | V2  | pass    | All of them run the tested model.                                                                                                |
| V     | V3  | pass    | No overflow at 390 or 1280 px in either theme or without JavaScript.                                                             |
| V     | V4  | pass    | Titles and descriptions list the events; the lost segment has a mark and a label besides its colour.                             |
| V     | V5  | pass    | No widget; every figure is static.                                                                                               |
| V     | V6  | n/a     | no widget.                                                                                                                       |
| V     | V7  | pass    | The path of the ladders is called illustrative.                                                                                  |
| V     | V8  | n/a     | nothing replaced.                                                                                                                |
| E     | E1  | pass    | Model, example, the client, the script and its output are imported.                                                              |
| E     | E2  | pass    | The output is asserted exactly.                                                                                                  |
| E     | E3  | pass    | `loss.txt` is drift-checked, and its segments, ACK numbers, timeouts and the wait for a SYN are asserted against the model.      |
| E     | E4  | n/a     | times are rounded to a tenth of a second and compared with timers, not measured as performance.                                  |
| E     | E5  | pass    | The page says that both ends are on one machine.                                                                                 |
| E     | E6  | pass    | The runner needs unshare, iproute2, tcpdump and nft and skips without them.                                                      |
| E     | E7  | pass    | Every number comes from the recording, the model or a cited page.                                                                |
| E     | E8  | pass    | RFC 6298, 5681, 9293, 2018 and 8985 and the kernel's IP sysctl page were opened.                                                 |
| E     | E9  | partial | Why a lone segment waits 0.2 seconds is an inference, worded as probable (F2).                                                   |
| E     | E10 | n/a     | nothing to correct.                                                                                                              |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                         |
| P     | P2  | pass    | Eight cases with refusals.                                                                                                       |
| P     | P3  | pass    | 8 of 8 failed against the starter.                                                                                               |
| P     | P4  | pass    | `practice.test.ts`, the recording, and Python on 2,000 timer histories and 1,500 transfers.                                      |
| P     | P5  | pass    | Card 01's round trips are not a hidden case.                                                                                     |
| P     | P6  | pass    | Titled "Independent practice".                                                                                                   |
| P     | P7  | n/a     | none fits; the proposal lists none.                                                                                              |
| W     | W1  | pass    | Draft.                                                                                                                           |
| W     | W2  | pass    | Planned on main.                                                                                                                 |
| W     | W3  | pass    | One lesson in the commit.                                                                                                        |
| W     | W4  | pass    | Lab and recording, figures, then prose.                                                                                          |
| W     | W5  | pass    | Full gate and screenshot review.                                                                                                 |
| W     | W6  | pass    | VERIFICATION.md entry.                                                                                                           |
| W     | W7  | pass    | Conventional commit.                                                                                                             |
| W     | W8  | pass    | Owner items below and in VERIFICATION.md.                                                                                        |
| W     | W9  | pass    | Path and the connection tracking lesson updated.                                                                                 |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                            |

## Findings

### F1 · P3. Selective acknowledgements are not drawn (L4)

The page quotes one recorded SACK block and says what it is for, but the
ladders show only cumulative ACKs. A learner who meets SACK in a capture would
gain from a ladder with two losses, one drawn with SACK and one without. The
model would need SACK first. Skill: enhance-lesson.

### F2 · P3. Why a lone segment waits 0.2 seconds is inferred (E9)

RFC 8985 allows a probe for a single segment extra time for a delayed ACK. The
page says that this is "probably" why the recorded one was repeated after 0.2
seconds. The kernel's own reason was not looked up in its source.

### F3 · P3. Reordering is only mentioned (L4)

The page says that a segment may only have been overtaken, which is why three
duplicates are needed, and a follow-up question asks about it. No figure shows
segments that arrive in another order. The model's `transfer` could draw it if
a delay per segment were added. Skill: enhance-lesson.

## Factual errors

None found. The times in the text were computed again by hand: repeats after
0.2, 0.6, 1.4, 3.0 and 6.2 seconds, and the worked example's 240, 200 and 260 ms.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

F1 and F3 together, since both extend the same model, if the owner wants them.

## Verification performed

`pnpm subject:report computer-networking/tcp-reliability` (no flags),
`pnpm lab computer-networking/tcp-reliability` (8 of 8 failed), the lab's tests,
the Python cross-check, the recording and five reruns showing `same`, the full
gate recorded in `docs/VERIFICATION.md` and its rerun with this audit, captures
of every figure with every disclosure open at 1280 and 390 px in both themes,
and the cited pages opened. Not checked: a real-device keyboard and
screen-reader pass.
