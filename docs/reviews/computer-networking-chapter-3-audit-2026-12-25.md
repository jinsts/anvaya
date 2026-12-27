---
title: Computer Networking, Chapter 3, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-25
auditedCommit: d9fbbde
scope: chapter net-transport
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: Chapter 3 audit

## Verdict

Chapter 3, "Transport", meets the standard for an agent draft. All four planned
pages are drafted, each with an attempt lab of eight hidden cases, figures
computed from its model or a recording, a single-lesson audit and a verification
record. The pages follow one question: what does each end know about the other
and about the network between them, and what does it do when it hears nothing.
No factual error was found. **P0 0, P1 0, P2 0, P3 5.**

## What is present

From `pnpm subject:report computer-networking#net-transport` at the audited
commit: one chapter, four lessons, no planned topics, no flags.

| Lesson                 | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ---------------------- | --: | --: | --: | ------: | ----------------- | ----------: | ----: | ------------------: | ------------------: | --------: | -------: |
| tcp-connections        |  30 |   3 |   6 |       4 | 2 (0)             |           4 |     2 |               3 (3) |               1 (1) |         8 |        0 |
| tcp-reliability        |  28 |   3 |   5 |       6 | 2 (0)             |           4 |     2 |               3 (3) |               1 (1) |         8 |        0 |
| tcp-flow-control       |  25 |   3 |   5 |       6 | 1 (0)             |           3 |     2 |               3 (3) |               1 (1) |         8 |        0 |
| tcp-congestion-control |  30 |   3 |   5 |       7 | 2 (0)             |           4 |     2 |               3 (3) |               1 (1) |         8 |        0 |

Total 113 minutes and 32 hidden contract cases. Evidence, from
`labs/computer-networking/native/registry.ts`:

- `lifecycle.txt`: seven packets of one connection with both ends' states, a refusal, an abort, an unanswered SYN, and three connections from one port;
- `loss.txt`: a segment lost in the middle, at the end and four times in a row, and a lost SYN;
- `window.txt`: the queues of a stalled transfer at five moments, and the probe that revives it;
- `bottleneck.json`: eight transfers with three algorithms through a slow link with a short and a long queue.

The first three are compared on every check. Each model has an independent
Python cross-check, recorded in VERIFICATION.md. Two of 1,500 random transfers on
page 2 differed in how they ordered simultaneous arrivals; all other inputs
agreed.

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                                                                                                          |
| ----- | --- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | The proposal's units 9 to 12 are covered: states, teardown, TIME-WAIT and resets; loss, timers and tail loss; windows, zero windows and scaling; slow start, CUBIC, bufferbloat and BBR. UDP is left out by the owner's decision of 2026-12-16. |
| C     | C2  | pass    | Backlogs, half-close, message framing and Nagle belong to Chapter 4, and each model names what it leaves out.                                                                                                                                   |
| C     | C3  | pass    | Each page's prerequisites are earlier pages of the path. The build validated them.                                                                                                                                                              |
| C     | C4  | pass    | 30, 28, 25 and 30 minutes, one mechanism each.                                                                                                                                                                                                  |
| C     | C5  | pass    | Slow start moved to page 4 of the chapter, as planned on 2026-12-25. The bandwidth-delay product and keepalive stay in Chapters 1 and 2 and are linked.                                                                                         |
| C     | C6  | partial | The recordings share one client and one server, and 1 Gbps over 100 ms returns from Chapter 1, but the planned `relay` program is not used (F2).                                                                                                |
| C     | C7  | partial | The overview names this chapter's mechanisms, but none of its experiments uses its recordings (F3).                                                                                                                                             |
| C     | C8  | pass    | The path section equals the outline; nothing is left planned in the chapter.                                                                                                                                                                    |
| L     | L1  | pass    | Three objectives each; registered tags; `draft` / `agent`.                                                                                                                                                                                      |
| L     | L2  | pass    | Five or six reasoning questions per page.                                                                                                                                                                                                       |
| L     | L3  | pass    | Radio operators, fax pages, a sink and unknown ice. None repeats in the subject.                                                                                                                                                                |
| L     | L4  | partial | Every section has a figure or a table. Selective acknowledgements and BBR's search for its rate are only described (F4).                                                                                                                        |
| L     | L5  | pass    | One or two predictions per page.                                                                                                                                                                                                                |
| L     | L6  | pass    | No ungated predictions.                                                                                                                                                                                                                         |
| L     | L7  | pass    | A recorded connection, three round trips, a buffer of 4,000 bytes, and a window through a loss and a timeout.                                                                                                                                   |
| L     | L8  | pass    | CLOSE-WAIT, an ACK taken for an answer, a full queue blamed on the network, idle connections, and loss without congestion.                                                                                                                      |
| L     | L9  | pass    | Tested-model disclosure and "The tests check …" on every page.                                                                                                                                                                                  |
| L     | L10 | pass    | `01 /` is `pnpm lab`; `02 /` runs the lab's tests where the learner extends the model.                                                                                                                                                          |
| L     | L11 | pass    | One ConceptCheck with three explained options each.                                                                                                                                                                                             |
| L     | L12 | pass    | Five recap points each.                                                                                                                                                                                                                         |
| L     | L13 | pass    | Each page links the one before it, and the pages of Chapters 1 and 2 that hand over a topic link here.                                                                                                                                          |
| V     | V1  | pass    | Real figures of state on every page.                                                                                                                                                                                                            |
| V     | V2  | pass    | Every figure imports its values from `labs/`.                                                                                                                                                                                                   |
| V     | V3  | pass    | Captures at 390 and 1280 px in both themes and without JavaScript.                                                                                                                                                                              |
| V     | V4  | pass    | Titles and descriptions list what each figure shows; the explorer has a keyboard test.                                                                                                                                                          |
| V     | V5  | pass    | The one widget, on page 1, has static ladders for the same transitions.                                                                                                                                                                         |
| V     | V6  | pass    | The explorer lets the learner choose the order of events; the other pages have no widget.                                                                                                                                                       |
| V     | V7  | pass    | Captions say computed or recorded, and the invented path is called illustrative.                                                                                                                                                                |
| V     | V8  | n/a     | no figure replaced.                                                                                                                                                                                                                             |
| E     | E1  | pass    | Code shown is imported from `labs/` with `?raw`.                                                                                                                                                                                                |
| E     | E2  | pass    | Every verified output is asserted.                                                                                                                                                                                                              |
| E     | E3  | pass    | Three recordings are compared on every check, and the fourth page's script runs in a quick form.                                                                                                                                                |
| E     | E4  | pass    | `bottleneck.json` carries its date, kernel, CPU, tools and command, and all eight transfers.                                                                                                                                                    |
| E     | E5  | pass    | Every page says that both ends share one machine; page 4 says that its numbers belong to its setup.                                                                                                                                             |
| E     | E6  | pass    | The runner needs its declared tools and refuses others; the native test skips when they are absent.                                                                                                                                             |
| E     | E7  | pass    | The single-lesson audits checked the numbers against the tests and recordings.                                                                                                                                                                  |
| E     | E8  | pass    | Every cited page was opened while drafting.                                                                                                                                                                                                     |
| E     | E9  | partial | Four statements about Linux are inferred or cited and not recorded, and are worded so (F5).                                                                                                                                                     |
| E     | E10 | n/a     | nothing to correct.                                                                                                                                                                                                                             |
| P     | P1  | pass    | Every lab has contracts, starter, attempt test, practice test, model tests and README.                                                                                                                                                          |
| P     | P2  | pass    | Eight `unseen case` contracts each, with refusals.                                                                                                                                                                                              |
| P     | P3  | pass    | `pnpm lab` failed 8 of 8 against each starter.                                                                                                                                                                                                  |
| P     | P4  | pass    | Each `practice.test.ts` runs the contracts on the model, and each model has a second implementation in Python.                                                                                                                                  |
| P     | P5  | pass    | README examples and card answers are not hidden cases.                                                                                                                                                                                          |
| P     | P6  | pass    | Every README is titled "Independent practice".                                                                                                                                                                                                  |
| P     | P7  | n/a     | the proposal found no fitting problem, and none was found while drafting.                                                                                                                                                                       |
| W     | W1  | pass    | Draft status throughout.                                                                                                                                                                                                                        |
| W     | W2  | pass    | All four topics were planned on main.                                                                                                                                                                                                           |
| W     | W3  | pass    | One lesson per commit, each followed by its audit commit.                                                                                                                                                                                       |
| W     | W4  | pass    | Recordings and models first, then figures, then prose.                                                                                                                                                                                          |
| W     | W5  | pass    | Full gate on every lesson and audit; screenshot review on every page.                                                                                                                                                                           |
| W     | W6  | pass    | VERIFICATION.md entries for every draft and audit.                                                                                                                                                                                              |
| W     | W7  | pass    | Conventional commits.                                                                                                                                                                                                                           |
| W     | W8  | pass    | Owner items are listed in each entry and in the pull request.                                                                                                                                                                                   |
| W     | W9  | pass    | The path, the latency lesson and the connection tracking lesson were updated with the lesson that needed it.                                                                                                                                    |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                                                                                                           |

## Findings

### F1 · P3. No page puts the three limits side by side (C6)

A sender waits because of its timer, the receiver's window or its congestion
window. Pages 2, 3 and 4 each teach one, and page 3's pitfall separates the
receiver from the rest. A learner with a slow transfer still has to join them.
Page 28, "Diagnosing timeouts, resets and slow requests", is the natural home
for one decision table, using `ss` output from these recordings. Record it in
that page's plan, so that it is not taught twice. Skill: a planning change.

### F2 · P3. The planned `relay` program does not appear (C6)

The proposal lets one small service carry the transport and socket pages. Each
page here has its own few lines of client and server, because each needs a
different fault. Chapter 4 is about programs, and could introduce `relay` there.
Smallest fix: one line in the proposal. Skill: a planning change.

### F3 · P3. The overview has no experiment from this chapter (C7)

`overview.experiments` could name one of the recordings, for example dropping
the last segment of a transfer and timing its repeat. It joins F4 of the Chapter
1 audit and F3 of the Chapter 2 audit on the same file. Skill: a subject change
under add-subject-or-path.

### F4 · P3. Two mechanisms are described and not drawn (L4)

Selective acknowledgements on page 2 and how BBR finds its rate on page 4. The
second matters more, because an objective of page 4 asks for the signal each
algorithm reacts to. Skill: enhance-lesson for each page.

### F5 · P3. Four statements about Linux are not recorded (E9)

An error after a clean close without TIME-WAIT, the reason for the 0.2 seconds of
a lone segment, the reason for a window shift of 7, and why CUBIC leaves slow
start early. Each is worded as computed, probable or cited, and listed in
VERIFICATION.md. Reading the kernel's source, as a registered source, would
settle the last three.

The lesson audits also list smaller figures and recordings, such as a blocked
`write`, reordering, and two algorithms that share a link.

## Factual errors

None found at the audited commit.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

1. F1 and F2 in one planning change before Chapter 4 is drafted.
2. F4's second half, with enhance-lesson.
3. F3 with the two older findings on the overview.
4. F5 when the owner decides whether kernel source may be cited.

## Verification performed

`pnpm subject:report computer-networking#net-transport` (no flags). Every
lesson, lab, figure and VERIFICATION.md entry in the chapter was read, and the
four pages were compared with the proposal's entries, its duplication table and
the subject overview. Each lab's tests and `pnpm lab` were run during its draft
and audit, and the networking native registry reported every recording as
`same`. The full gate was run with this audit, as VERIFICATION.md records. Not
checked: a real-device keyboard and screen-reader pass.
