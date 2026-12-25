---
title: Computer Networking, Backlog and port reuse lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-25
auditedCommit: 742c450
scope: lesson computer-networking/socket-backlog
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: Backlog and port reuse lesson audit

## Verdict

The lesson meets the standard for an agent draft. A recording shows a stopped
program whose kernel goes on accepting clients until the queue is full, a tested
model explains the seconds that the others lose, and a C program settles which
option frees which port. Nothing blocks the owner's review.
**P0 0, P1 0, P2 0, P3 3.**

## What is present

From `pnpm subject:report computer-networking/socket-backlog` at the audited commit: no
flags.

| Lesson         | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Model disclosure | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| -------------- | --: | --: | --: | ------: | ----------------- | ----------: | ---------------- | ----: | ------------------: | ------------------: | --------: | -------: |
| socket-backlog |  24 |   3 |   5 |       4 | 2 (0)             |           4 | yes              |     2 |               3 (3) |               1 (1) |         8 |        0 |

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                     |
| ----- | --- | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | Accept queue, overflow, `somaxconn`, `SO_REUSEADDR` and `SO_REUSEPORT`, as the proposal lists.                             |
| C     | C2  | pass    | Closing and deadlines belong to the next page, and load balancers to a later chapter.                                      |
| C     | C3  | pass    | `socket-framing`, `tcp-connections` and `tcp-reliability` come earlier in the path.                                        |
| C     | C4  | pass    | 24 minutes. The two halves share one object, the listening socket.                                                         |
| C     | C5  | pass    | TIME-WAIT stays in `tcp-connections` and SYN timeouts in `tcp-reliability`; both are linked.                               |
| C     | C6  | pass    | The server is `relay`, now with a backlog argument.                                                                        |
| C     | C7  | n/a     | judged in the chapter audit.                                                                                               |
| C     | C8  | pass    | The topic moved from `planned` to `lessons`.                                                                               |
| L     | L1  | pass    | Concrete summary, three demonstrable objectives, `draft` and `agent`.                                                      |
| L     | L2  | pass    | Five reasoning questions, two with a follow-up.                                                                            |
| L     | L3  | pass    | A pause that costs some clients two seconds, a waiting room, and "The analogy stops at the door". No other lesson uses it. |
| L     | L4  | partial | The three main sections have a figure; the pitfall on SYN cookies is text (F1).                                            |
| L     | L5  | pass    | Two predictions, both gated.                                                                                               |
| L     | L6  | pass    | The recorded queue and the port table are shown only inside their disclosures.                                             |
| L     | L7  | pass    | Five clients through a pause of 1.5 seconds, with each SYN.                                                                |
| L     | L8  | pass    | A connection check that finds a hung server healthy, a cap that is silent, and an option set too late.                     |
| L     | L9  | pass    | Model disclosure, then "The tests check".                                                                                  |
| L     | L10 | pass    | `01 /` is the lab; `02 /` estimates a backlog and tests it with the model.                                                 |
| L     | L11 | pass    | One ConceptCheck with three explained options.                                                                             |
| L     | L12 | pass    | Five bullets.                                                                                                              |
| L     | L13 | pass    | The framing, connection, reliability and flow control lessons are linked for what they teach.                              |
| V     | V1  | pass    | The queue, the pause on a time axis, and who may reuse a port.                                                             |
| V     | V2  | pass    | The recordings and the tested model.                                                                                       |
| V     | V3  | pass    | No overflow at 390 or 1280 px in either theme or without JavaScript.                                                       |
| V     | V4  | pass    | Marks differ by shape, and table cells carry words.                                                                        |
| V     | V5  | pass    | No widget; every figure is static.                                                                                         |
| V     | V6  | n/a     | no widget.                                                                                                                 |
| V     | V7  | pass    | The arrivals and the pause are labelled illustrative.                                                                      |
| V     | V8  | n/a     | nothing replaced.                                                                                                          |
| E     | E1  | pass    | Model, example, scripts and the C program are imported.                                                                    |
| E     | E2  | pass    | The output is asserted exactly.                                                                                            |
| E     | E3  | pass    | `backlog.txt` and `bind.txt` are compared on every native check.                                                           |
| E     | E4  | n/a     | no measurement of time beyond whole seconds.                                                                               |
| E     | E5  | pass    | The page names one Linux machine with two namespaces.                                                                      |
| E     | E6  | pass    | The runner needs unshare, iproute2, tcpdump and GCC, and skips without them.                                               |
| E     | E7  | pass    | Every number comes from a recording, the model or a cited page.                                                            |
| E     | E8  | pass    | listen(2), accept(2), bind(2), socket(7), tcp(7) and the IP sysctl page were opened.                                       |
| E     | E9  | partial | What happens to a queue when one of several listeners closes is cited, not recorded (F2).                                  |
| E     | E10 | n/a     | nothing to correct.                                                                                                        |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                   |
| P     | P2  | pass    | Eight cases with refusals.                                                                                                 |
| P     | P3  | pass    | 8 of 8 failed against the starter.                                                                                         |
| P     | P4  | pass    | `practice.test.ts`, the recorded queue, and a second implementation in Python on 2,000 random cases.                       |
| P     | P5  | pass    | Neither card is a hidden case.                                                                                             |
| P     | P6  | pass    | Titled "Independent practice".                                                                                             |
| P     | P7  | n/a     | no problem fits.                                                                                                           |
| W     | W1  | pass    | Draft.                                                                                                                     |
| W     | W2  | pass    | Planned on main.                                                                                                           |
| W     | W3  | pass    | One lesson in the commit.                                                                                                  |
| W     | W4  | pass    | Lab and recordings, figures, then prose.                                                                                   |
| W     | W5  | pass    | Full gate and screenshot review.                                                                                           |
| W     | W6  | pass    | VERIFICATION.md entry.                                                                                                     |
| W     | W7  | pass    | Conventional commit.                                                                                                       |
| W     | W8  | pass    | Owner items below and in VERIFICATION.md.                                                                                  |
| W     | W9  | pass    | Path updated.                                                                                                              |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                      |

## Findings

### F1 · P3. SYN cookies have no evidence of their own (L4)

The pitfall separates unfinished handshakes from the accept queue in text only. A
capture of SYNs without an ACK, with `tcp_max_syn_backlog` made small, would show
that the accept queue stays empty. Skill: enhance-lesson.

### F2 · P3. Several listeners are only tested for sharing (E9)

`bind.c` shows that two `SO_REUSEPORT` sockets each get connections. That the queue
of a closed one is reset comes from the kernel's page; for a single listener it is
recorded.

### F3 · P3. Lasting overload is only in a practice card (L8)

The prose says that a longer queue does not help a program that is too slow all the
time. Only card 02 lets the learner see it. A second timeline would make it visible.

## Factual errors

None found.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

F3 first, because interviews ask about it, then F2 and F1.

## Verification performed

`pnpm subject:report computer-networking/socket-backlog` (no flags),
`pnpm lab computer-networking/socket-backlog` (8 of 8 failed), the lab's 19
tests, the Python cross-check, repeats of the recording under load, the full gate
recorded in `docs/VERIFICATION.md` and its rerun with this audit, captures of every
figure with every disclosure open at 1280 and 390 px in both themes, and the cited
pages opened. Not checked: a real-device keyboard and screen-reader pass.
