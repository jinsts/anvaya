---
title: Computer Networking, Closing and timing out lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-25
auditedCommit: fc7caa8
scope: lesson computer-networking/socket-timeouts
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: Closing and timing out lesson audit

## Verdict

The lesson meets the standard for an agent draft. Recorded calls and packets show
how a connection ends well, late or with a reset, a recording shows that nothing in
the kernel ends a wait for an answer, and the model agrees with the kernel on
thousands of random scripts. Nothing blocks the owner's review.
**P0 0, P1 0, P2 0, P3 3.**

## What is present

From `pnpm subject:report computer-networking/socket-timeouts` at the audited commit: no
flags.

| Lesson          | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Model disclosure | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| --------------- | --: | --: | --: | ------: | ----------------- | ----------: | ---------------- | ----: | ------------------: | ------------------: | --------: | -------: |
| socket-timeouts |  27 |   3 |   5 |       6 | 2 (0)             |           4 | yes              |     2 |               2 (2) |               1 (1) |         8 |        0 |

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                  |
| ----- | --- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | Half-close, resets, `ECONNRESET` and `EPIPE`, and a limit for each phase of a call, as the proposal lists.                                              |
| C     | C2  | pass    | Idle timeouts between pools and proxies belong to page 25, and retry protocols to Distributed Systems.                                                  |
| C     | C3  | pass    | `socket-framing`, `tcp-connections` and `tcp-reliability` come earlier in the path.                                                                     |
| C     | C4  | pass    | 27 minutes. Closing and waiting are the two ways a call ends.                                                                                           |
| C     | C5  | pass    | The FIN, TIME-WAIT, keepalive and the retransmission limit stay in their lessons and are linked.                                                        |
| C     | C6  | pass    | `relay` is the server that hangs.                                                                                                                       |
| C     | C7  | n/a     | judged in the chapter audit.                                                                                                                            |
| C     | C8  | pass    | The topic moved from `planned` to `lessons`.                                                                                                            |
| L     | L1  | pass    | Concrete summary, three demonstrable objectives, `draft` and `agent`.                                                                                   |
| L     | L2  | pass    | Five reasoning questions, three with a follow-up.                                                                                                       |
| L     | L3  | pass    | An error message that only large uploads lose, two pen friends, and "The analogy stops at the letters that were never opened". No other lesson uses it. |
| L     | L4  | partial | The three sections on closing and the one on limits have a figure; the phases of a call are a table of cited values (F1).                               |
| L     | L5  | pass    | Two predictions, both gated.                                                                                                                            |
| L     | L6  | pass    | The ladder of the late write and the two limits are shown only inside their disclosures.                                                                |
| L     | L7  | pass    | A half-closed connection call by call, with every packet.                                                                                               |
| L     | L8  | pass    | An answer lost by closing too early, a connection reused after a timeout, and a request sent twice.                                                     |
| L     | L9  | pass    | Model disclosure, then "The tests check".                                                                                                               |
| L     | L10 | pass    | `01 /` is the lab; `02 /` works out two limits and tests them.                                                                                          |
| L     | L11 | pass    | One ConceptCheck with three explained options.                                                                                                          |
| L     | L12 | pass    | Five bullets.                                                                                                                                           |
| L     | L13 | pass    | The framing, backlog, connection, reliability and connection tracking lessons are linked for what they teach.                                           |
| V     | V1  | pass    | Three ladders of calls and packets, and two limits on a time axis.                                                                                      |
| V     | V2  | pass    | The recorded calls with the tested model, and the tested `wait`.                                                                                        |
| V     | V3  | pass    | No overflow at 390 or 1280 px in either theme or without JavaScript.                                                                                    |
| V     | V4  | pass    | Failed calls and resets are dashed and named; each row says which end acts.                                                                             |
| V     | V5  | pass    | No widget; every figure is static.                                                                                                                      |
| V     | V6  | n/a     | no widget.                                                                                                                                              |
| V     | V7  | pass    | The arrival times are labelled illustrative.                                                                                                            |
| V     | V8  | n/a     | nothing replaced.                                                                                                                                       |
| E     | E1  | pass    | Models, example, the C program and scripts are imported.                                                                                                |
| E     | E2  | pass    | The output is asserted exactly.                                                                                                                         |
| E     | E3  | pass    | `calls.txt` and `closing.txt` are compared on every native check.                                                                                       |
| E     | E4  | n/a     | no measurement of time.                                                                                                                                 |
| E     | E5  | pass    | The page names Linux, one machine, and what the model leaves out.                                                                                       |
| E     | E6  | pass    | The runner needs unshare, iproute2, tcpdump and GCC, and skips without them.                                                                            |
| E     | E7  | pass    | Every number comes from a recording, the model or a cited page.                                                                                         |
| E     | E8  | pass    | shutdown(2), send(2), socket(7), the IP sysctl page, RFC 9293 and RFC 9112 were opened.                                                                 |
| E     | E9  | partial | What many client libraries do is experience, not evidence (F2).                                                                                         |
| E     | E10 | n/a     | nothing to correct.                                                                                                                                     |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                                |
| P     | P2  | pass    | Eight cases with refusals.                                                                                                                              |
| P     | P3  | pass    | 8 of 8 failed against the starter.                                                                                                                      |
| P     | P4  | pass    | `practice.test.ts`, and the Linux kernel itself: 15,000 random scripts of calls and the packets of 1,500.                                               |
| P     | P5  | pass    | Neither card is a hidden case.                                                                                                                          |
| P     | P6  | pass    | Titled "Independent practice".                                                                                                                          |
| P     | P7  | n/a     | no problem fits.                                                                                                                                        |
| W     | W1  | pass    | Draft.                                                                                                                                                  |
| W     | W2  | pass    | Planned on main.                                                                                                                                        |
| W     | W3  | pass    | One lesson in the commit.                                                                                                                               |
| W     | W4  | pass    | Lab and recordings, figures, then prose.                                                                                                                |
| W     | W5  | pass    | Full gate and screenshot review.                                                                                                                        |
| W     | W6  | pass    | VERIFICATION.md entry.                                                                                                                                  |
| W     | W7  | pass    | Conventional commit.                                                                                                                                    |
| W     | W8  | pass    | Owner items below and in VERIFICATION.md.                                                                                                               |
| W     | W9  | pass    | Path updated.                                                                                                                                           |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                   |

## Findings

### F1 · P3. The phases of a call are cited, not recorded (L4)

The table gives 131 seconds for a connection attempt and more than 15 minutes for
sending. Both come from the kernel's documentation and an earlier lesson's model. A
recording with `tcp_syn_retries` made small would show the first one ending.

### F2 · P3. What libraries call a timeout is not shown (E9)

The interview answers say that many libraries limit only the silence, and that many
programs stop at a failed write. A small table with cited pages for some common clients
would back this. Those pages would have to be registered as sources first.

### F3 · P3. The remaining time is only described (L4)

That a service should pass on the time that is left has no example. Page 25, on
connection pools, could use three services and one deadline.

## Factual errors

None left. The gate of this audit's first run failed, because one line of `calls.txt` depends on
timing: a client whose upload is cut off gets `ECONNRESET` if data was unread at the
`close`, and `EPIPE` if the rest arrives only after it. The lesson had named only the first. The program now
makes sure that data is unread, and the lesson explains both. This was corrected in a
commit of its own before this audit.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

F3 with page 25, then F2 and F1 when the owner studies this page.

## Verification performed

`pnpm subject:report computer-networking/socket-timeouts` (no flags),
`pnpm lab computer-networking/socket-timeouts` (8 of 8 failed), the lab's 26
tests, the comparison with the kernel, repeats of both recordings under load (1,200 of `calls.c` after the correction), the full
gate recorded in `docs/VERIFICATION.md` and its rerun with this audit, captures of every
figure with every disclosure open at 1280 and 390 px in both themes, and the cited
pages opened. Not checked: a real-device keyboard and screen-reader pass.
