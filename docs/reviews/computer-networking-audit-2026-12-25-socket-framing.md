---
title: Computer Networking, Socket framing lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-25
auditedCommit: 7a63125
scope: lesson computer-networking/socket-framing
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: Socket framing lesson audit

## Verdict

The lesson meets the standard for an agent draft. A recording shows that writes,
segments and reads cut the same bytes differently, a tested reader finds the
messages again for every cut, and a measurement shows what a message in two
writes costs. Nothing blocks the owner's review.
**P0 0, P1 0, P2 0, P3 3.**

## What is present

From `pnpm subject:report computer-networking/socket-framing` at the audited commit: no
flags.

| Lesson         | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Model disclosure | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| -------------- | --: | --: | --: | ------: | ----------------- | ----------: | ---------------- | ----: | ------------------: | ------------------: | --------: | -------: |
| socket-framing |  26 |   3 |   5 |       6 | 2 (0)             |           4 | yes              |     2 |               4 (4) |               1 (1) |         8 |        0 |

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                 |
| ----- | --- | ------- | ---------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | Partial reads and writes, framing by length and by delimiter, and Nagle with delayed ACKs, as the proposal lists.      |
| C     | C2  | pass    | The backlog, ways to close and deadlines belong to the next two pages.                                                 |
| C     | C3  | pass    | `tcp-connections`, `tcp-flow-control` and OS `epoll` come earlier in the path.                                         |
| C     | C4  | pass    | 26 minutes, one idea: the stream has no boundaries, so the program has to add and find them.                           |
| C     | C5  | pass    | Readiness and `EAGAIN` stay in `epoll`, and the send buffer in the flow control lesson; delayed ACKs are taught here.  |
| C     | C6  | pass    | `relay` starts here, as planned on 2026-12-25; client and server are those of the transport chapter.                   |
| C     | C7  | n/a     | judged in the chapter audit.                                                                                           |
| C     | C8  | pass    | The topic moved from `planned` to `lessons`.                                                                           |
| L     | L1  | pass    | Concrete summary, three demonstrable objectives, `draft` and `agent`.                                                  |
| L     | L2  | pass    | Five reasoning questions, three with a follow-up.                                                                      |
| L     | L3  | pass    | Orders that fail to parse on busy days, a strip of paper, and "The analogy stops at reading". No other lesson uses it. |
| L     | L4  | partial | Each section has a figure, but framing by a delimiter is only described (F1).                                          |
| L     | L5  | pass    | Two predictions, both gated.                                                                                           |
| L     | L6  | pass    | The recorded cuts and the times are shown only inside their disclosures.                                               |
| L     | L7  | pass    | Three messages through the reader, read by read.                                                                       |
| L     | L8  | pass    | A length that cannot be trusted, a letter cut in two, and a write whose result is ignored.                             |
| L     | L9  | pass    | Model disclosure, then "The tests check".                                                                              |
| L     | L10 | pass    | `01 /` is the lab; `02 /` changes the model and predicts the effect.                                                   |
| L     | L11 | pass    | One ConceptCheck with three explained options.                                                                         |
| L     | L12 | pass    | Five bullets.                                                                                                          |
| L     | L13 | pass    | The transport chapter is linked where the hook builds on it.                                                           |
| V     | V1  | pass    | The cuts, the reader, the misread stream and a request in time.                                                        |
| V     | V2  | pass    | All from the tested reader or the recordings.                                                                          |
| V     | V3  | pass    | No overflow at 390 or 1280 px in either theme or without JavaScript.                                                   |
| V     | V4  | pass    | The rows name their sizes in text; shaded cells also differ by position and label.                                     |
| V     | V5  | pass    | No widget; every figure is static.                                                                                     |
| V     | V6  | n/a     | no widget.                                                                                                             |
| V     | V7  | pass    | The illustrative reads are labelled.                                                                                   |
| V     | V8  | n/a     | nothing replaced.                                                                                                      |
| E     | E1  | pass    | Model, example, relay, clients and scripts are imported.                                                               |
| E     | E2  | pass    | The output is asserted exactly.                                                                                        |
| E     | E3  | pass    | `cuts.txt` is compared on every native check.                                                                          |
| E     | E4  | pass    | `exchange.json` stores date, kernel, CPU, tools and command; the three clients take turns, and every answer is kept.   |
| E     | E5  | pass    | The page names the machine, the number of requests and the excluded first one.                                         |
| E     | E6  | pass    | The runner needs unshare, iproute2 and tcpdump, and skips without them.                                                |
| E     | E7  | pass    | Every number comes from a recording, the model or a cited page.                                                        |
| E     | E8  | pass    | tcp(7), socket(2), recv(2), send(2), write(2), udp(7), RFC 9293 and the Node.js `net` page were opened.                |
| E     | E9  | partial | That a signal can interrupt a blocking write is cited, not recorded (F2).                                              |
| E     | E10 | n/a     | nothing to correct.                                                                                                    |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                               |
| P     | P2  | pass    | Eight cases with refusals.                                                                                             |
| P     | P3  | pass    | 8 of 8 failed against the starter.                                                                                     |
| P     | P4  | pass    | `practice.test.ts`, real sockets, and a second reader in Python on 3,000 random streams.                               |
| P     | P5  | pass    | Card 01's chunks are not a hidden case.                                                                                |
| P     | P6  | pass    | Titled "Independent practice".                                                                                         |
| P     | P7  | n/a     | the one problem that fits is paid only.                                                                                |
| W     | W1  | pass    | Draft.                                                                                                                 |
| W     | W2  | pass    | Planned on main.                                                                                                       |
| W     | W3  | pass    | One lesson in the commit.                                                                                              |
| W     | W4  | pass    | Lab and recordings, figures, then prose.                                                                               |
| W     | W5  | pass    | Full gate and screenshot review.                                                                                       |
| W     | W6  | pass    | VERIFICATION.md entry.                                                                                                 |
| W     | W7  | pass    | Conventional commit.                                                                                                   |
| W     | W8  | pass    | Owner items below and in VERIFICATION.md.                                                                              |
| W     | W9  | pass    | Path and the catalog test updated.                                                                                     |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                  |

## Findings

### F1 · P3. Framing by a delimiter has no model (L4)

The page compares a delimiter with a length and builds only the reader for
lengths. A small reader for lines, with an escaped delimiter, would show why the
search and the escaping are needed. Skill: enhance-lesson.

### F2 · P3. The interrupted blocking write is only cited (E9)

The recording shows a non-blocking socket. That a signal can interrupt a blocking
write halfway comes from write(2). A C or Go program with a timer could record it.

### F3 · P3. A stream that ends inside a message is only in the code (L8)

`FrameReader.end()` refuses leftover bytes, and a test covers it, but `relay` and
the prose do not use it. The page on closing connections is the better place to
show it.

## Factual errors

None found. The first draft said that a test cut every length of the stream. It did
not, and the test was changed before the commit.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

F3 with the page on closing and timing out, then F1 and F2 when the owner studies this page.

## Verification performed

`pnpm subject:report computer-networking/socket-framing` (no flags),
`pnpm lab computer-networking/socket-framing` (8 of 8 failed), the lab's 26
tests, the Python cross-check, 60 repeats of the recording under load, card 02's
change in a copy of the lab, the full gate recorded in `docs/VERIFICATION.md` and
its rerun with this audit, captures of every figure with every disclosure open at
1280 and 390 px in both themes, and the cited pages opened. Not checked: a
real-device keyboard and screen-reader pass.
