---
title: Computer Networking, Congestion control lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-25
auditedCommit: ce3a8ef
scope: lesson computer-networking/tcp-congestion-control
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: Congestion control lesson audit

## Verdict

The lesson meets the standard for an agent draft. The rules for growth and loss
come from tested models, and three real algorithms on one slow link show the
same sawtooth and what it costs in delay. Nothing blocks the owner's review.
**P0 0, P1 0, P2 0, P3 3.**

## What is present

From `pnpm subject:report computer-networking/tcp-congestion-control` at the audited commit: no
flags.

| Lesson                 | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Model disclosure | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ---------------------- | --: | --: | --: | ------: | ----------------- | ----------: | ---------------- | ----: | ------------------: | ------------------: | --------: | -------: |
| tcp-congestion-control |  30 |   3 |   5 |       7 | 2 (0)             |           4 | yes              |     2 |               3 (3) |               1 (1) |         8 |        0 |

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                               |
| ----- | --- | ------- | -------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | Slow start, congestion avoidance, loss and timeout, CUBIC, bufferbloat and BBR, as the proposal lists.               |
| C     | C2  | pass    | The model names what it leaves out: delayed ACKs, the details of recovery, HyStart and other traffic.                |
| C     | C3  | pass    | Prerequisites `tcp-reliability` and `tcp-flow-control` come earlier in the path.                                     |
| C     | C4  | pass    | 30 minutes, one mechanism: the sender's guess and what it reacts to. It is the densest page of the chapter.          |
| C     | C5  | pass    | Slow start is taught here, as planned; the latency lesson keeps the count of rounds and links here.                  |
| C     | C6  | pass    | The latency lesson's 1 Gbps over 100 ms, and client, router and server as in the routing lesson.                     |
| C     | C7  | n/a     | judged in the chapter audit.                                                                                         |
| C     | C8  | pass    | The topic moved from `planned` to `lessons`.                                                                         |
| L     | L1  | pass    | Concrete summary, three demonstrable objectives, `draft` and `agent`.                                                |
| L     | L2  | pass    | Five reasoning questions, two with a follow-up.                                                                      |
| L     | L3  | pass    | A second download that is faster, unknown ice, and "The analogy stops at the crack". No other lesson uses it.        |
| L     | L4  | partial | Each section has a figure, but how BBR finds its rate is only described (F1).                                        |
| L     | L5  | pass    | Two predictions, both gated.                                                                                         |
| L     | L6  | pass    | The timeout and the long queue are drawn only inside their disclosures.                                              |
| L     | L7  | pass    | Growth, one loss and a timeout, round trip by round trip.                                                            |
| L     | L8  | pass    | An idle connection that loses its window, and a loss that is not congestion.                                         |
| L     | L9  | pass    | Model disclosure, then "The tests check".                                                                            |
| L     | L10 | pass    | `01 /` is the lab; `02 /` uses the model.                                                                            |
| L     | L11 | pass    | One ConceptCheck with three explained options.                                                                       |
| L     | L12 | pass    | Five bullets.                                                                                                        |
| L     | L13 | pass    | The latency and flow control lessons link here, and this page links both and the timer of the reliability lesson.    |
| V     | V1  | pass    | Windows per round trip, recorded sawteeth and round trips, and recovery on a long path.                              |
| V     | V2  | pass    | All from the tested models or the measurement.                                                                       |
| V     | V3  | pass    | No overflow at 390 or 1280 px in either theme or without JavaScript.                                                 |
| V     | V4  | pass    | Titles and descriptions give the values; phases have a key, and lines have names and dashes.                         |
| V     | V5  | pass    | No widget; every figure is static.                                                                                   |
| V     | V6  | n/a     | no widget.                                                                                                           |
| V     | V7  | pass    | Captions say computed or recorded.                                                                                   |
| V     | V8  | n/a     | nothing replaced.                                                                                                    |
| E     | E1  | pass    | Model, example, the client and the script are imported.                                                              |
| E     | E2  | pass    | The output is asserted exactly.                                                                                      |
| E     | E3  | n/a     | the recording is a measurement; its script runs in a quick form in every native test.                                |
| E     | E4  | pass    | Date, kernel, CPU, tools and command are stored; algorithms take turns over two rounds, and both rounds are kept.    |
| E     | E5  | pass    | The page says one machine, one transfer at a time and no distance, and that the numbers belong to this setup.        |
| E     | E6  | pass    | The runner needs unshare, iproute2 with tc, and skips without them.                                                  |
| E     | E7  | pass    | Every number comes from the measurement, the models or a cited page.                                                 |
| E     | E8  | pass    | RFC 5681, 9438 and 9406, A Systems Approach 6.3 and 6.4, HPBN chapter 1 and the kernel's IP sysctl page were opened. |
| E     | E9  | partial | BBR's behaviour beside other flows is cited, not measured (F2).                                                      |
| E     | E10 | n/a     | nothing to correct.                                                                                                  |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                             |
| P     | P2  | pass    | Eight cases with refusals.                                                                                           |
| P     | P3  | pass    | 8 of 8 failed against the starter.                                                                                   |
| P     | P4  | pass    | `practice.test.ts`, the measurement, and Python counting ACK by ACK on 3,000 random histories.                       |
| P     | P5  | pass    | Card 01's window of 50 is not a hidden case.                                                                         |
| P     | P6  | pass    | Titled "Independent practice".                                                                                       |
| P     | P7  | n/a     | none fits; the proposal lists none.                                                                                  |
| W     | W1  | pass    | Draft.                                                                                                               |
| W     | W2  | pass    | Planned on main.                                                                                                     |
| W     | W3  | pass    | One lesson in the commit.                                                                                            |
| W     | W4  | pass    | Lab and recording, figures, then prose.                                                                              |
| W     | W5  | pass    | Full gate and screenshot review.                                                                                     |
| W     | W6  | pass    | VERIFICATION.md entry.                                                                                               |
| W     | W7  | pass    | Conventional commit.                                                                                                 |
| W     | W8  | pass    | Owner items below and in VERIFICATION.md.                                                                            |
| W     | W9  | pass    | Path, latency and flow control lessons updated.                                                                      |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                |

## Findings

### F1 · P3. How BBR finds its rate is not drawn (L4)

The page says that BBR estimates the bottleneck's rate and the shortest round
trip, and shows the result. A drawing of delivered rate and round trip against
the data in flight, with the point where the queue begins, would show what it
looks for. A small model of one link would compute it. Skill: enhance-lesson.

### F2 · P3. Fairness is cited and not measured (E9)

The page says that CUBIC can get far less than its share next to BBR, from A
Systems Approach. `bottleneck.sh` could run two transfers at once. The result
depends on the size of the queue, so it would need several sizes to be fair to
both.

### F3 · P3. Random loss is only computed (L8)

The pitfall about losses without congestion rests on card 02's model and the
RFC's formula. The machine's kernel has no `netem`, but nftables could drop every
thousandth packet. Skill: enhance-lesson.

## Factual errors

None found. The recorded windows after a loss, 28 or 29 and 39 or 40 segments,
were compared with half and 0.7 of 57.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

F1 first, because objective 3 asks for BBR's signal, then F2 and F3 in one recording.

## Verification performed

`pnpm subject:report computer-networking/tcp-congestion-control` (no flags),
`pnpm lab computer-networking/tcp-congestion-control` (8 of 8 failed), the lab's
21 tests, the Python cross-check, the quick form of the measurement, the full
gate recorded in `docs/VERIFICATION.md` and its rerun with this audit, captures
of every figure with every disclosure open at 1280 and 390 px in both themes,
and the cited pages opened. Not checked: a real-device keyboard and
screen-reader pass.
