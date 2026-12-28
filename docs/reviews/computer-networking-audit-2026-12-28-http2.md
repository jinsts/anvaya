---
title: Computer Networking, HTTP/2 lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-28
auditedCommit: 4bd2730
scope: lesson computer-networking/http2
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: HTTP/2 lesson audit

## Verdict

The lesson meets the standard for an agent draft. The model agrees with Node's own HTTP/2 client on about 4,300 distinct frame sequences, and the claims about frames, header sizes and connections were recorded. Nothing blocks the owner's review. **P0 0, P1 0, P2 0, P3 3.**

## What is present

From `pnpm subject:report computer-networking/http2` at the audited commit: no flags.

| Lesson | Min | Obj |  IQ | Src | Predict (ungated) | Check-after | Model disclosure | Cards | Checks | Recap | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ------ | --: | --: | --: | --: | ----------------- | ----------: | ---------------- | ----: | -----: | ----: | ------------------- | ------------------- | --------: | -------: |
| http2  |  25 |   3 |   6 |   7 | 2 (0)             |           3 | yes              |     2 |      1 |     5 | 2 (2)               | 1 (1)               |         8 |        0 |

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                     |
| ----- | --- | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | Streams, frames, header compression in outline and the blocking that remains in TCP, as the proposal lists.                |
| C     | C2  | pass    | The cure for the remaining blocking belongs to the next page, balancing of long connections to the page on load balancing. |
| C     | C3  | pass    | Needs HTTP/1.1 and TCP reliability, both earlier.                                                                          |
| C     | C4  | pass    | 25 minutes. One idea: numbered pieces share one connection.                                                                |
| C     | C5  | pass    | Blocking in HTTP, receive windows and TLS are linked, not repeated.                                                        |
| C     | C6  | pass    | The start page of the shop, as on the page before.                                                                         |
| C     | C7  | n/a     | judged in the chapter audit.                                                                                               |
| C     | C8  | pass    | The topic moved from `planned` to `lessons`.                                                                               |
| L     | L1  | pass    | Concrete summary, three demonstrable objectives, `draft` and `agent`.                                                      |
| L     | L2  | pass    | Six reasoning questions, three with a follow-up.                                                                           |
| L     | L3  | pass    | The photos of the last page with one connection, a shared phone line, and "The analogy stops at noise on the line".        |
| L     | L4  | partial | Cancelling a stream has a worked example, but no figure (F1).                                                              |
| L     | L5  | pass    | One prediction with a disclosure, and two in the scene.                                                                    |
| L     | L6  | pass    | The HTTP/2 order is drawn only inside its disclosure.                                                                      |
| L     | L7  | pass    | One page for both orders, and the same photos in the scene.                                                                |
| L     | L8  | pass    | Limits of streams, the shared window, and a queue that only the client sees.                                               |
| L     | L9  | pass    | Model disclosure, then "The tests check".                                                                                  |
| L     | L10 | pass    | `01 /` is the lab; `02 /` loses another packet on paper.                                                                   |
| L     | L11 | pass    | One ConceptCheck with three explained options.                                                                             |
| L     | L12 | pass    | Five bullets.                                                                                                              |
| L     | L13 | pass    | Links back to HTTP/1.1, TCP, flow control and TLS.                                                                         |
| V     | V1  | pass    | Lanes for order, a scene for the gap, recorded text for frames.                                                            |
| V     | V2  | pass    | Both compute their values from the tested models.                                                                          |
| V     | V3  | pass    | No overflow at 390 or 1280 px, checked in both themes.                                                                     |
| V     | V4  | pass    | Every packet carries a letter or a number as well as a colour.                                                             |
| V     | V5  | pass    | One scene; the lanes are static.                                                                                           |
| V     | V6  | pass    | The scene is the shared player: buttons, keys and a text version of every step.                                            |
| V     | V7  | pass    | The slots are labelled illustrative.                                                                                       |
| V     | V8  | n/a     | nothing replaced.                                                                                                          |
| E     | E1  | pass    | Model, example, script and programs are imported.                                                                          |
| E     | E2  | pass    | The output is asserted exactly.                                                                                            |
| E     | E3  | pass    | `http2.txt` is compared on every native check.                                                                             |
| E     | E4  | n/a     | no measurement of time.                                                                                                    |
| E     | E5  | pass    | The page names curl 8.18, Node.js 24 and one machine, and says that the order of the photos is a choice of the server.     |
| E     | E6  | pass    | The runner needs unshare, iproute2, curl and openssl, and skips without them.                                              |
| E     | E7  | pass    | The recorded frames go through the model in a test.                                                                        |
| E     | E8  | pass    | RFC 9113, RFC 7541, the HPBN chapter and the MDN page were opened. The proposal had no newer RFC to replace.               |
| E     | E9  | partial | That HTTP/2 can be slower than six connections on a poor network is not measured here (F2).                                |
| E     | E10 | n/a     | nothing to correct.                                                                                                        |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                   |
| P     | P2  | pass    | Eight cases, five of them with refusals.                                                                                   |
| P     | P3  | pass    | 8 of 8 failed against the starter.                                                                                         |
| P     | P4  | pass    | `practice.test.ts`, and Node's HTTP/2 client on 12,000 random sequences, about 4,300 of them distinct.                     |
| P     | P5  | pass    | The worked frames and the prediction of card 01 are in no hidden case.                                                     |
| P     | P6  | pass    | Titled "Independent practice".                                                                                             |
| P     | P7  | n/a     | no problem fits.                                                                                                           |
| W     | W1  | pass    | Draft.                                                                                                                     |
| W     | W2  | pass    | Planned on main.                                                                                                           |
| W     | W3  | pass    | One lesson in the commit.                                                                                                  |
| W     | W4  | pass    | Lab and recording, figures, then prose.                                                                                    |
| W     | W5  | pass    | Full gate and screenshot review.                                                                                           |
| W     | W6  | pass    | VERIFICATION.md entry.                                                                                                     |
| W     | W7  | pass    | Conventional commit.                                                                                                       |
| W     | W8  | pass    | Owner items below and in VERIFICATION.md.                                                                                  |
| W     | W9  | pass    | Path updated.                                                                                                              |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                      |

## Findings

### F1 · P3. Cancelling has no figure (L4)

Two lines, client and server, with the late `DATA` frame crossing the `RST_STREAM`, would show why late frames are normal.

### F2 · P3. The comparison under loss is not measured (E9)

The kernel here has no netem. The page says "can be slower" and rests on HPBN and on the model. A recorded
run with loss on another machine could settle by how much.

### F3 · P3. Stream limits are described, not recorded (E7)

The queue in the client above the limit of open streams is taken from RFC 9113, section 5.1.2. A recording with a limit of two would be easy to add.

## Factual errors

None found.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

F3, then F1, then F2 on a machine with netem.

## Verification performed

`pnpm subject:report computer-networking/http2` (no flags), `pnpm lab computer-networking/http2` (8 of 8
failed), the lab's 19 tests, the comparison with Node's client, 90 repeats of the recording beside five busy loops after the `date` field
was found to change it, the full gate recorded in `docs/VERIFICATION.md`, which included this file, and captures of every figure
and several scene steps at 1280 and 390 px in both themes. The cited pages were opened. Not checked: a real-device
keyboard and screen-reader pass.
