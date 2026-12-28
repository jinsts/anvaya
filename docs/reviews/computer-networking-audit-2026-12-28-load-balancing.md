---
title: Computer Networking, Load balancing lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-28
auditedCommit: e7dcb1a
scope: lesson computer-networking/load-balancing
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: Load balancing lesson audit

## Verdict

The lesson meets the standard for an agent draft. The model agrees with a second implementation on 38,721 distinct random cases, and every choice of a real small balancer was recorded and compared with it. Nothing blocks the owner's review. **P0 0, P1 0, P2 0, P3 3.**

## What is present

From `pnpm subject:report computer-networking/load-balancing` at the audited commit: no flags.

| Lesson         | Min | Obj |  IQ | Src | Predict (ungated) | Check-after | Model disclosure | Cards | Checks | Recap | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| -------------- | --: | --: | --: | --: | ----------------- | ----------: | ---------------- | ----: | -----: | ----: | ------------------- | ------------------- | --------: | -------: |
| load-balancing |  25 |   3 |   6 |   4 | 2 (0)             |           3 | yes              |     2 |      1 |     5 | 2 (2)               | 1 (1)               |         8 |        0 |

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                                                                        |
| ----- | --- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | What each layer sees, two ways to choose, weights, sessions, the client address and the end of TLS, as the proposal lists. Consistent hashing is only named, because the distributed systems subject owns it. |
| C     | C2  | pass    | Failures belong to the next page, idle connections to the page on pools.                                                                                                                                      |
| C     | C3  | pass    | Needs HTTP/1.1 and connection tracking, both earlier.                                                                                                                                                         |
| C     | C4  | pass    | 25 minutes. One idea: a balancer can be fair only to what it sees.                                                                                                                                            |
| C     | C5  | pass    | HTTP/2, layers and certificates are linked, not repeated.                                                                                                                                                     |
| C     | C6  | pass    | The shop of the chapters before, now with three copies.                                                                                                                                                       |
| C     | C7  | n/a     | judged in the chapter audit.                                                                                                                                                                                  |
| C     | C8  | pass    | The topic moved from `planned` to `lessons`.                                                                                                                                                                  |
| L     | L1  | pass    | Concrete summary, three demonstrable objectives, `draft` and `agent`.                                                                                                                                         |
| L     | L2  | pass    | Six reasoning questions, two with a follow-up.                                                                                                                                                                |
| L     | L3  | pass    | Three backends of which one works, a restaurant, and "The analogy stops at a waiter who faints".                                                                                                              |
| L     | L4  | partial | The end of TLS and the address of the client have a table and a recording, but no drawing (F1).                                                                                                               |
| L     | L5  | pass    | One prediction with a disclosure, and two in the scene.                                                                                                                                                       |
| L     | L6  | pass    | The second figure and the recorded choices are only inside the disclosure.                                                                                                                                    |
| L     | L7  | pass    | Nine requests on three connections, on both layers.                                                                                                                                                           |
| L     | L8  | pass    | A new backend that gets nothing, a field that anybody can write, and a broken backend that looks idle.                                                                                                        |
| L     | L9  | pass    | Model disclosure, then "The tests check".                                                                                                                                                                     |
| L     | L10 | pass    | `01 /` is the lab; `02 /` finds the trap of "least busy".                                                                                                                                                     |
| L     | L11 | pass    | One ConceptCheck with three explained options.                                                                                                                                                                |
| L     | L12 | pass    | Five bullets.                                                                                                                                                                                                 |
| L     | L13 | pass    | Links back to HTTP/1.1, HTTP/2, layers and certificates.                                                                                                                                                      |
| V     | V1  | pass    | A scene for the choice, lanes for waiting, a table for the comparison.                                                                                                                                        |
| V     | V2  | pass    | Both compute their values from the tested model.                                                                                                                                                              |
| V     | V3  | pass    | No overflow at 390 or 1280 px, checked in both themes.                                                                                                                                                        |
| V     | V4  | pass    | A request that waited has a dashed border as well as another colour, and cubes carry the number of their connection.                                                                                          |
| V     | V5  | pass    | One scene; the lanes are static.                                                                                                                                                                              |
| V     | V6  | pass    | The scene is the shared player: buttons, keys and a text version of every step.                                                                                                                               |
| V     | V7  | pass    | The slots are labelled illustrative.                                                                                                                                                                          |
| V     | V8  | n/a     | nothing replaced.                                                                                                                                                                                             |
| E     | E1  | pass    | Model, example, script and programs are imported.                                                                                                                                                             |
| E     | E2  | pass    | The output is asserted exactly.                                                                                                                                                                               |
| E     | E3  | pass    | `balancer.txt` is compared on every native check.                                                                                                                                                             |
| E     | E4  | n/a     | no measurement of time.                                                                                                                                                                                       |
| E     | E5  | pass    | The page names curl 8.18, Node.js 24 and one machine, and says what real balancers do in addition.                                                                                                            |
| E     | E6  | pass    | The runner needs unshare, iproute2 and curl, and skips without them.                                                                                                                                          |
| E     | E7  | pass    | Every recorded choice is compared with the model in a test.                                                                                                                                                   |
| E     | E8  | pass    | RFC 9110, RFC 7239, the System Design Primer and the Systems Approach chapter were opened.                                                                                                                    |
| E     | E9  | partial | How gRPC clients and pairs of balancers behave is general experience (F2).                                                                                                                                    |
| E     | E10 | n/a     | nothing to correct.                                                                                                                                                                                           |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                                                                                      |
| P     | P2  | pass    | Eight cases, one with four refusals.                                                                                                                                                                          |
| P     | P3  | pass    | 8 of 8 failed against the starter.                                                                                                                                                                            |
| P     | P4  | pass    | `practice.test.ts`, and a second implementation in Python that derives every state from the history.                                                                                                          |
| P     | P5  | pass    | The worked requests, the README example and the predictions of the cards are in no hidden case.                                                                                                               |
| P     | P6  | pass    | Titled "Independent practice".                                                                                                                                                                                |
| P     | P7  | n/a     | no problem fits.                                                                                                                                                                                              |
| W     | W1  | pass    | Draft.                                                                                                                                                                                                        |
| W     | W2  | pass    | Planned on main.                                                                                                                                                                                              |
| W     | W3  | pass    | One lesson in the commit.                                                                                                                                                                                     |
| W     | W4  | pass    | Lab and recording, figures, then prose.                                                                                                                                                                       |
| W     | W5  | pass    | Full gate and screenshot review.                                                                                                                                                                              |
| W     | W6  | pass    | VERIFICATION.md entry.                                                                                                                                                                                        |
| W     | W7  | pass    | Conventional commit.                                                                                                                                                                                          |
| W     | W8  | pass    | Owner items below and in VERIFICATION.md.                                                                                                                                                                     |
| W     | W9  | pass    | Path updated.                                                                                                                                                                                                 |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                                                                         |

## Findings

### F1 · P3. No drawing of the connections (L4)

Two connections, client to balancer and balancer to backend, with the place where TLS ends, would make the last two
sections easier. Skill: enhance-lesson.

### F2 · P3. Two statements rest on experience (E9)

That gRPC clients keep one connection for hours, and how two balancers replace each other. The SRE book, which is
registered, covers both, but its site could not be opened from this environment.

### F3 · P3. Only one real balancer (E3)

The recorded one is our own. The owner had decided to add no tool. Nothing on the page depends on a product.

## Factual errors

None left. One hidden case had a wrong expected value at first; working it by hand showed that the model was right.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

F2 when the site can be opened, then F1.

## Verification performed

`pnpm subject:report computer-networking/load-balancing` (no flags), `pnpm lab computer-networking/load-balancing` (8 of 8
failed), the lab's 17 tests, two runs of 20,000 random cases against a second implementation (38,721 distinct, none different), 75 repeats of the recording beside five busy
loops, the full gate recorded in `docs/VERIFICATION.md`, which included this file, and captures of every figure
and several scene steps at 1280 and 390 px in both themes. The cited pages were opened. Not checked: a real-device
keyboard and screen-reader pass.
