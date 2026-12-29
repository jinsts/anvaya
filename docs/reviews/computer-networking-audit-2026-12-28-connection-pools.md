---
title: Computer Networking, Connection pools lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-28
auditedCommit: 977bdf7
scope: lesson computer-networking/connection-pools
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: Connection pools lesson audit

## Verdict

The lesson meets the standard for an agent draft. The model agrees with a second implementation, which moves packets step by step, on 39,921 distinct random cases. The race was recorded with real programs and a capture of the reset. Nothing blocks the owner's review. **P0 0, P1 0, P2 0, P3 3.**

## What is present

From `pnpm subject:report computer-networking/connection-pools` at the audited commit: no flags.

| Lesson           | Min | Obj |  IQ | Src | Predict (ungated) | Check-after | Model disclosure | Cards | Checks | Recap | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ---------------- | --: | --: | --: | --: | ----------------- | ----------: | ---------------- | ----: | -----: | ----: | ------------------- | ------------------- | --------: | -------: |
| connection-pools |  25 |   3 |   5 |   4 | 3 (0)             |           4 | yes              |     2 |      1 |     5 | 2 (2)               | 1 (1)               |         8 |        0 |

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                           |
| ----- | --- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | Reuse, two idle limits, the race, the order of limits along a chain, repeating, and the size of a pool, as the proposal lists.                                   |
| C     | C2  | pass    | Deadlines of one socket stay with the sockets chapter, and retry protocols with Distributed Systems.                                                             |
| C     | C3  | pass    | Needs socket timeouts and load balancing, both earlier.                                                                                                          |
| C     | C4  | pass    | 25 minutes. The size of a pool is a second, small idea on the page; the outline asks for both.                                                                   |
| C     | C5  | pass    | TCP keepalive is only told apart in an interview answer. Little's law has one line and will link to its own page when that is written.                           |
| C     | C6  | pass    | The shop calls its payment service, and `relay` returns.                                                                                                         |
| C     | C7  | n/a     | judged in the chapter audit.                                                                                                                                     |
| C     | C8  | pass    | The topic moved from `planned` to `lessons`.                                                                                                                     |
| L     | L1  | pass    | Concrete summary, three demonstrable objectives, `draft` and `agent`.                                                                                            |
| L     | L2  | pass    | Five reasoning questions, two with follow-ups.                                                                                                                   |
| L     | L3  | pass    | An error that comes when it is quiet, taxis at a rank, and "The analogy stops at the moment of leaving".                                                         |
| L     | L4  | partial | The chain of limits has a table and no drawing (F1).                                                                                                             |
| L     | L5  | pass    | Two predictions with a disclosure, and two in the scene.                                                                                                         |
| L     | L6  | pass    | The recorded race and the pool of five are only inside disclosures. A first draft of the scene drew the reset while it asked for it; that was fixed.             |
| L     | L7  | pass    | A limit of 5 s and a round trip of 80 ms, and eight requests on two sizes of pool.                                                                               |
| L     | L8  | pass    | Repeating a request, a balancer that blames the wrong side, and a wait that looks like a slow server.                                                            |
| L     | L9  | pass    | Model disclosure, then "The tests check".                                                                                                                        |
| L     | L10 | pass    | `01 /` is the lab; `02 /` changes one limit of a chain.                                                                                                          |
| L     | L11 | pass    | One ConceptCheck with three explained options.                                                                                                                   |
| L     | L12 | pass    | Five bullets.                                                                                                                                                    |
| L     | L13 | pass    | Links back to latency, TLS, framing, HTTP/1.1 and draining.                                                                                                      |
| V     | V1  | pass    | A scene for the crossing, lanes for the pool, a table for the chain.                                                                                             |
| V     | V2  | pass    | All compute their values from the tested model.                                                                                                                  |
| V     | V3  | pass    | No overflow at 390 or 1280 px, checked in both themes.                                                                                                           |
| V     | V4  | pass    | Requests that waited have a dashed border as well as another colour, and every packet carries its name.                                                          |
| V     | V5  | pass    | One scene; the lanes are static.                                                                                                                                 |
| V     | V6  | pass    | The scene is the shared player: buttons, keys and a text version of every step.                                                                                  |
| V     | V7  | pass    | The times are said to be examples.                                                                                                                               |
| V     | V8  | n/a     | nothing replaced.                                                                                                                                                |
| E     | E1  | pass    | Model, example, script and programs are imported.                                                                                                                |
| E     | E2  | pass    | The output is asserted exactly.                                                                                                                                  |
| E     | E3  | pass    | `pools.txt` is compared on every native check.                                                                                                                   |
| E     | E4  | n/a     | no measurement of time.                                                                                                                                          |
| E     | E5  | pass    | The page says that a firewall rule holds back the FIN, and why.                                                                                                  |
| E     | E6  | pass    | The runner needs unshare, iproute2, nft and tcpdump, and skips without them.                                                                                     |
| E     | E7  | pass    | Every recorded result is compared with the model in a test.                                                                                                      |
| E     | E8  | pass    | RFC 9110, RFC 9112, the MDN guide and the Node.js page were opened.                                                                                              |
| E     | E9  | partial | That libraries repeat GET by themselves, and the limits in the table, are general experience (F2).                                                               |
| E     | E10 | n/a     | nothing to correct.                                                                                                                                              |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                                         |
| P     | P2  | pass    | Eight cases, one with two refusals.                                                                                                                              |
| P     | P3  | pass    | 8 of 8 failed against the starter.                                                                                                                               |
| P     | P4  | pass    | `practice.test.ts`, and a second implementation in Python that steps through time and moves packets between two sides.                                           |
| P     | P5  | pass    | The limits of 5 and 4 s, the README example and the pools of the figure are in no hidden case. Equal limits are asked on the card and tested with other numbers. |
| P     | P6  | pass    | Titled "Independent practice".                                                                                                                                   |
| P     | P7  | n/a     | no problem fits.                                                                                                                                                 |
| W     | W1  | pass    | Draft.                                                                                                                                                           |
| W     | W2  | pass    | Planned on main.                                                                                                                                                 |
| W     | W3  | pass    | One lesson in the commit.                                                                                                                                        |
| W     | W4  | pass    | Lab and recording, figures, then prose.                                                                                                                          |
| W     | W5  | pass    | Full gate and screenshot review.                                                                                                                                 |
| W     | W6  | pass    | VERIFICATION.md entry.                                                                                                                                           |
| W     | W7  | pass    | Conventional commit.                                                                                                                                             |
| W     | W8  | pass    | Owner items below and in VERIFICATION.md.                                                                                                                        |
| W     | W9  | pass    | Path updated.                                                                                                                                                    |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                            |

## Findings

### F1 · P3. No drawing of the chain (L4)

Browser, balancer, backend and payment service with both limits at every step. Skill: enhance-lesson.

### F2 · P3. Defaults of products are not cited (E9)

Only the default of Node.js is. The limits of common balancers would need their documentation, which is not registered.

### F3 · P3. The race happens on request (E3)

The rule that drops the FIN makes a rare event certain. How often it happens on a real network was not measured.

## Factual errors

None left.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

F1, then F2 with an approved source.

## Verification performed

`pnpm subject:report computer-networking/connection-pools` (no flags), `pnpm lab computer-networking/connection-pools` (8 of 8
failed), the lab's 19 tests, two runs of 20,000 random cases against a second implementation (39,921 distinct, none different), 36 repeats of the recording beside five busy
loops, the full gate recorded in `docs/VERIFICATION.md`, which included this file, and captures of every figure
and several scene steps at 1280 and 390 px in both themes. The cited pages were opened. Not checked: a real-device
keyboard and screen-reader pass.
