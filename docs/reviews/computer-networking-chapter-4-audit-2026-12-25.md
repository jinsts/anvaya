---
title: Computer Networking, Chapter 4, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-25
auditedCommit: 04c73ac
scope: chapter net-sockets
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: Chapter 4 audit

## Verdict

Chapter 4, "Sockets", meets the standard for an agent draft. All three planned
pages are drafted, each with an attempt lab of eight hidden cases, figures
computed from its model or a recording, a single-lesson audit and a verification
record. The pages follow one connection as a program sees it: messages in it, how
it reaches the program, and how it ends. Their shared theme is that the kernel's
view and the program's view differ. One incomplete statement was found and corrected.
**P0 0, P1 0, P2 0, P3 4.**

## What is present

From `pnpm subject:report computer-networking#net-sockets` at the audited
commit: one chapter, three lessons, no planned topics, no flags.

| Lesson          | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| --------------- | --: | --: | --: | ------: | ----------------- | ----------: | ----: | ------------------: | ------------------: | --------: | -------: |
| socket-framing  |  26 |   3 |   5 |       6 | 2 (0)             |           4 |     2 |               4 (4) |               1 (1) |         8 |        0 |
| socket-backlog  |  24 |   3 |   5 |       4 | 2 (0)             |           4 |     2 |               3 (3) |               1 (1) |         8 |        0 |
| socket-timeouts |  27 |   3 |   5 |       6 | 2 (0)             |           4 |     2 |               2 (2) |               1 (1) |         8 |        0 |

Total 77 minutes and 24 hidden contract cases. Evidence, from
`labs/computer-networking/native/registry.ts`:

- `cuts.txt`: four messages as segments, reads and datagrams, and a write that is only partly taken;
- `exchange.json`: requests in one write and in two, with and without `TCP_NODELAY`;
- `backlog.txt`: a full accept queue, the clients in it and those kept out, and what they see when the server is killed;
- `bind.txt`: which option lets a new server listen after an old one;
- `calls.txt` and `closing.txt`: what each call returns and sends while a connection ends, an early answer, and clients that wait.

All but `exchange.json` are compared on every check. The models of pages 1 and 2 agree
with a second implementation in Python on 3,000 and 2,000 random inputs. The model of
page 3 agrees with Linux on 15,000 random scripts of calls and on the packets of 1,500.

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                                                                          |
| ----- | --- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | The proposal's units 13 to 15 are covered: streams, partial reads and writes, framing and Nagle; accept queue, `somaxconn`, `SO_REUSEADDR` and `SO_REUSEPORT`; half-close, resets, idle timeouts and deadlines. |
| C     | C2  | pass    | Readiness stays with the operating systems subject, idle timeouts between pools and proxies with page 25, and retry protocols with Distributed Systems.                                                         |
| C     | C3  | pass    | Each page's prerequisites are earlier pages of the path. The build validated them.                                                                                                                              |
| C     | C4  | pass    | 26, 24 and 27 minutes, one stage in the life of a socket each.                                                                                                                                                  |
| C     | C5  | pass    | TIME-WAIT, keepalive, SYN timeouts and Send-Q stay in Chapters 2 and 3 and are linked.                                                                                                                          |
| C     | C6  | pass    | `relay` appears on all three pages: it echoes messages, stops accepting, and leaves a client waiting.                                                                                                           |
| C     | C7  | partial | One planned experiment, a small echo server watched with `ss`, is what `relay` does, but the overview's list of mechanisms does not name sockets (F1).                                                          |
| C     | C8  | pass    | The path section equals the outline; nothing is left planned in the chapter.                                                                                                                                    |
| L     | L1  | pass    | Three objectives each; registered tags; `draft` / `agent`.                                                                                                                                                      |
| L     | L2  | pass    | Five reasoning questions per page.                                                                                                                                                                              |
| L     | L3  | pass    | A strip of paper, a waiting room and two pen friends. None repeats in the subject.                                                                                                                              |
| L     | L4  | partial | Every main section has a figure or a table. Three ideas are only described (F3).                                                                                                                                |
| L     | L5  | pass    | Two predictions per page.                                                                                                                                                                                       |
| L     | L6  | pass    | No ungated predictions.                                                                                                                                                                                         |
| L     | L7  | pass    | Three messages through a reader, five clients through a pause, and a half-closed connection call by call.                                                                                                       |
| L     | L8  | pass    | A length that cannot be trusted, a health check that a hung server passes, an answer lost by closing too early, and a connection reused after a timeout.                                                        |
| L     | L9  | pass    | Tested-model disclosure and "The tests check …" on every page.                                                                                                                                                  |
| L     | L10 | pass    | `01 /` is `pnpm lab`; `02 /` runs the lab's tests where the learner extends them.                                                                                                                               |
| L     | L11 | pass    | One ConceptCheck with three explained options each.                                                                                                                                                             |
| L     | L12 | pass    | Five recap points each.                                                                                                                                                                                         |
| L     | L13 | pass    | Each page links the one before it. The connection and reliability pages link to the last one where they mention resets and deadlines.                                                                           |
| V     | V1  | pass    | Real figures of state on every page.                                                                                                                                                                            |
| V     | V2  | pass    | Every figure imports its values from `labs/`.                                                                                                                                                                   |
| V     | V3  | pass    | Captures at 390 and 1280 px in both themes and without JavaScript.                                                                                                                                              |
| V     | V4  | pass    | Titles, descriptions or real text list what each figure shows; marks differ by shape or words.                                                                                                                  |
| V     | V5  | pass    | No widget in the chapter.                                                                                                                                                                                       |
| V     | V6  | n/a     | no widget.                                                                                                                                                                                                      |
| V     | V7  | pass    | Captions say computed or recorded, and invented times are called illustrative.                                                                                                                                  |
| V     | V8  | n/a     | no figure replaced.                                                                                                                                                                                             |
| E     | E1  | pass    | Code shown is imported from `labs/` with `?raw`.                                                                                                                                                                |
| E     | E2  | pass    | Every verified output is asserted.                                                                                                                                                                              |
| E     | E3  | pass    | Five recordings are compared on every check.                                                                                                                                                                    |
| E     | E4  | pass    | `exchange.json` carries its date, kernel, CPU, tools and command, and every answer.                                                                                                                             |
| E     | E5  | pass    | Every page says that both ends share one machine.                                                                                                                                                               |
| E     | E6  | pass    | The runner needs its declared tools and refuses others; the native test skips when they are absent.                                                                                                             |
| E     | E7  | pass    | The single-lesson audits checked the numbers against the tests and recordings.                                                                                                                                  |
| E     | E8  | pass    | Every cited page was opened while drafting.                                                                                                                                                                     |
| E     | E9  | partial | Four statements are cited, inferred or general experience, and not recorded (F4).                                                                                                                               |
| E     | E10 | n/a     | nothing to correct.                                                                                                                                                                                             |
| P     | P1  | pass    | Every lab has contracts, starter, attempt test, practice test, model tests and README.                                                                                                                          |
| P     | P2  | pass    | Eight `unseen case` contracts each, with refusals.                                                                                                                                                              |
| P     | P3  | pass    | `pnpm lab` failed 8 of 8 against each starter.                                                                                                                                                                  |
| P     | P4  | pass    | Each `practice.test.ts` runs the contracts on the model. Pages 1 and 2 have a second implementation in Python, and page 3 was compared with the kernel.                                                         |
| P     | P5  | pass    | README examples and card answers are not hidden cases.                                                                                                                                                          |
| P     | P6  | pass    | Every README is titled "Independent practice".                                                                                                                                                                  |
| P     | P7  | n/a     | the one problem that fits, on encoding strings, is for paying members only.                                                                                                                                     |
| W     | W1  | pass    | Draft status throughout.                                                                                                                                                                                        |
| W     | W2  | pass    | All three topics were planned on main.                                                                                                                                                                          |
| W     | W3  | pass    | One lesson per commit, each followed by its audit commit.                                                                                                                                                       |
| W     | W4  | pass    | Recordings and models first, then figures, then prose.                                                                                                                                                          |
| W     | W5  | pass    | Full gate on every lesson and audit; screenshot review on every page.                                                                                                                                           |
| W     | W6  | pass    | VERIFICATION.md entries for every draft and audit.                                                                                                                                                              |
| W     | W7  | pass    | Conventional commits.                                                                                                                                                                                           |
| W     | W8  | pass    | Owner items are listed in each entry and in the pull request.                                                                                                                                                   |
| W     | W9  | pass    | The path, the catalog test and two transport lessons were updated with the lesson that needed it.                                                                                                               |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                                                                           |

## Findings

### F1 · P3. The overview does not name what this chapter teaches (C7)

`overview.mechanisms` goes from TCP to DNS without message framing, the accept queue or
closing. The introduction only says "sockets". One line would do. It joins the older
findings on the same file from the audits of Chapters 1, 2 and 3. Skill: a subject change
under add-subject-or-path.

### F2 · P3. No task asks for code on real sockets (P1)

The three labs ask for a reader, a queue and two ends of a connection as pure functions,
because hidden cases have to be exact. The learner reads `relay.ts` but does not have to
change it. A third practice card could: give `relay` a deadline, and let it drain a
refused message before it closes. Its tests can use loopback sockets, as those of page 1
do. Skill: enhance-lesson for page 3.

### F3 · P3. Three ideas are described and not drawn (L4)

Framing by a delimiter on page 1, lasting overload on page 2, and passing on the time
that is left on page 3. Overload matters most, because interviews ask why a longer queue
does not help. Skill: enhance-lesson for each page.

### F4 · P3. Four statements are not recorded (E9)

SYN cookies, the queue of a closed `SO_REUSEPORT` listener, and the 131 seconds of a
connection attempt are cited from the kernel's documentation. What client libraries call
a timeout is general experience. Each is listed in VERIFICATION.md. The first three can
be recorded with the present runner.

## Factual errors

None found at the audited commit. Page 3 had said that a client whose upload is cut off gets
`ECONNRESET`. Depending on timing it can also be `EPIPE`, which a failed gate brought to light. The
lesson, its program and a test were corrected before its audit.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

1. F1 together with the three older findings on the overview, as one small change.
2. F2 and the overload figure of F3, with enhance-lesson.
3. F4 when the owner studies these pages.

## Verification performed

`pnpm subject:report computer-networking#net-sockets` (no flags). Every
lesson, lab, figure and VERIFICATION.md entry in the chapter was read, and the
three pages were compared with the proposal's entries, its duplication table and
the subject overview. Each lab's tests and `pnpm lab` were run during its draft
and audit, and the networking native registry reported every recording as
`same`. The full gate was run with this audit, as VERIFICATION.md records. Not
checked: a real-device keyboard and screen-reader pass.
