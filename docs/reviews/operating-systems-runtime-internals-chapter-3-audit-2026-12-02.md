---
title: Operating Systems & Runtime Internals, Chapter 3, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-02
auditedCommit: aac0d69
scope: chapter os-concurrency
standard: docs/SUBJECT_STANDARD.md
---

# Operating Systems & Runtime Internals: Chapter 3 audit

## Verdict

Chapter 3, "Concurrency and synchronization", meets the standard for an agent
draft. All five planned pages are drafted, each with an attempt lab of 9–11
hidden cases, figures computed from its model or recordings, evidence through
the shared native runner (four C recordings and one drift-checked JVM
artifact), and a verification record. No factual error or learner-blocking
gap was found. The main gaps are outside the lessons' control: the LeetCode
problems the proposal named could not be checked from this container, and all
evidence comes from a cloud VM. **P0 0, P1 0, P2 0, P3 5.**

## What is present

From `pnpm subject:report operating-systems-runtime-internals#os-concurrency`
at aac0d69: one chapter, five lessons, no planned topics, no flags.

| Lesson              | Min | Obj |  IQ | Sources | Predict | Check-after | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ------------------- | --: | --: | --: | ------: | ------: | ----------: | ----: | ------------------: | ------------------: | --------: | -------: |
| race-conditions     |  25 |   3 |   4 |       4 |       2 |           4 |     2 |               4 (4) |               1 (1) |        11 |        0 |
| mutexes             |  30 |   3 |   4 |       6 |       2 |           4 |     2 |               3 (3) |               1 (1) |         9 |        0 |
| condition-variables |  25 |   3 |   4 |       3 |       2 |           4 |     2 |               4 (4) |               1 (1) |         9 |        0 |
| semaphores          |  20 |   3 |   3 |       5 |       2 |           4 |     2 |               3 (3) |               1 (1) |         9 |        0 |
| deadlock            |  25 |   3 |   4 |       2 |       1 |           3 |     2 |               1 (1) |               1 (1) |        10 |        0 |

Total 125 minutes, 48 hidden contract cases, two interactive widgets
(`InterleavingExplorer`, `QueueStepper`) with static equivalents behind "Check
after …" disclosures. The deadlock page's one figure component is drawn twice
(the transfers, and the workers behind its prediction).

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                                                                                                                                            |
| ----- | --- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | The proposal's units are covered: interleavings and critical sections, futex mutexes and contention, condition variables and bounded queues, semaphores and reader–writer locks, deadlock conditions, wait-for graphs and lock order.                                             |
| C     | C2  | pass    | Atomic instructions and the lost `counter++` stay with architecture's multicore lesson, linked from race-conditions and mutexes; JVM thread dumps beyond deadlock are left to the JVM chapter.                                                                                    |
| C     | C3  | pass    | Each page's prerequisite is the page before it; race-conditions needs architecture's multicore lesson and threads.                                                                                                                                                                |
| C     | C4  | pass    | 20–30 minutes each, one mechanism per page.                                                                                                                                                                                                                                       |
| C     | C5  | pass    | Each primitive has one home; neighbours give a sentence and a link in both directions (race-conditions → mutexes → condition-variables → semaphores → deadlock).                                                                                                                  |
| C     | C6  | pass    | Every page frames its scenario as the server's workers: booking a seat, sharing a lock, a request queue, a connection pool, two transfers.                                                                                                                                        |
| C     | C7  | pass    | This change aligns the overview's concurrency experiments with what was recorded (a seat-booking race and the mutex's cost instead of a lost-update counter, and "explain" rather than "remove" for the deadlock).                                                                |
| C     | C8  | pass    | Path sections are the outline.                                                                                                                                                                                                                                                    |
| L     | L1  | pass    | Three objectives each; existing tags and skills (one unregistered skill was caught by the build and replaced); drafts by an agent.                                                                                                                                                |
| L     | L2  | pass    | 3–4 questions per page with assumptions and follow-ups.                                                                                                                                                                                                                           |
| L     | L3  | pass    | New analogies: ticket agents, a meeting room with a waiting list, a pickup buzzer, club wristbands, a single-lane street.                                                                                                                                                         |
| L     | L4  | pass    | Each mechanism section has its figure; models state what they leave out (memory reordering, spinning, hand-off order, wake order).                                                                                                                                                |
| L     | L5  | pass    | 1–2 predictions per page, each before a disclosure or widget (report: none ungated).                                                                                                                                                                                              |
| L     | L6  | pass    | Recorded results sit behind "Check after predicting"; the explorer no longer shows how many outcomes exist before the learner finds them; card 01 cases differ from every hidden case.                                                                                            |
| L     | L7  | pass    | Worked examples from recordings (`booking.json`, `contend.json`, `buffer.json`, `permits.json`, `transfer-output.txt`) and the models.                                                                                                                                            |
| L     | L8  | pass    | Each page names a common mistake (atomic accesses as a fix, more threads behind one lock, `if` around a wait, rwlocks by default, role-based lock order).                                                                                                                         |
| L     | L9  | pass    | Every page has the tested-model disclosure followed by "The tests check …".                                                                                                                                                                                                       |
| L     | L10 | pass    | `01 /` is `pnpm lab`; `02 /` paper tasks carry no command.                                                                                                                                                                                                                        |
| L     | L11 | pass    | One ConceptCheck with three explained options each.                                                                                                                                                                                                                               |
| L     | L12 | pass    | 4–5 recap points each.                                                                                                                                                                                                                                                            |
| L     | L13 | pass    | Links name what their targets teach; the build validated them.                                                                                                                                                                                                                    |
| V     | V1  | pass    | Real figures of state on every page, including an SVG wait-for graph.                                                                                                                                                                                                             |
| V     | V2  | partial | Every figure imports its values from `labs/`; the condition-variables Mesa figure comes from a scripted scenario whose final step is computed from a queue, not from the general queue model (F4).                                                                                |
| V     | V3  | pass    | Captures at 390 and 1280 px in both themes for every figure and widget state; tables that cut off on phones became lists; the SVGs were narrowed so labels stay readable.                                                                                                         |
| V     | V4  | pass    | Axe scans pass; widgets use native buttons and selects and `role="status"`; the SVG has a title and description.                                                                                                                                                                  |
| V     | V5  | pass    | Both widgets have static equivalents; every page captured without JavaScript.                                                                                                                                                                                                     |
| V     | V6  | pass    | The explorer lets the learner be the scheduler; the queue stepper asks a prediction; keyboard tests in `tests/e2e/operating-systems.spec.ts`, component tests in `tests/unit/`.                                                                                                   |
| V     | V7  | pass    | Illustrative scenarios (workers, the pool, the four-worker graph) are named as examples of the model.                                                                                                                                                                             |
| V     | V8  | n/a     | No figure was replaced.                                                                                                                                                                                                                                                           |
| E     | E1  | pass    | All code shown is imported from `labs/` with `?raw`.                                                                                                                                                                                                                              |
| E     | E2  | pass    | Every verified output is asserted (report).                                                                                                                                                                                                                                       |
| E     | E3  | pass    | `transfer-output.txt` is drift-checked with OpenJDK 21; the C recordings are measurements because they depend on timing and the machine.                                                                                                                                          |
| E     | E4  | pass    | Every recording stores date, compiler, kernel, CPU, VM and command; programs check their own results (bookings, counters, items taken once); each was recorded after the load average fell below 0.5. Timings (mutexes only) carry no thresholds beyond the stated relationships. |
| E     | E5  | pass    | Each recorded figure names the cloud VM and says it is not the owner's WSL2 machine, and narrows claims (for example, starvation only as glibc documents it).                                                                                                                     |
| E     | E6  | n/a     | No owner-only tool in this chapter.                                                                                                                                                                                                                                               |
| E     | E7  | pass    | No result is claimed without a recording; unverified problem candidates are not linked.                                                                                                                                                                                           |
| E     | E8  | pass    | Every citation is an opened page under OSTEP, man7.org or docs.oracle.com; pthread_cond_signal(3p), which only refers onward, was replaced by pthread_cond_broadcast(3p).                                                                                                         |
| E     | E9  | pass    | Hypotheses labelled (why competing threads rarely slept, why two threads slowed as much as eight, stolen versus spurious wakeups).                                                                                                                                                |
| E     | E10 | pass    | Earlier records were not rewritten.                                                                                                                                                                                                                                               |
| P     | P1  | pass    | Five labs, folders match slugs, all files present.                                                                                                                                                                                                                                |
| P     | P2  | pass    | 9–11 `unseen case` contracts each, with refusals expecting `RangeError` or `TypeError`.                                                                                                                                                                                           |
| P     | P3  | pass    | `pnpm lab` fails every case in all five labs.                                                                                                                                                                                                                                     |
| P     | P4  | pass    | A separate Python implementation per lab agreed with every hidden case; recordings are checked against the models where they correspond (the JVM's cycle equals the model's).                                                                                                     |
| P     | P5  | pass    | READMEs and lessons give the contract and one worked case, not the hidden values; one card answer that was wrong by hand was caught by its test.                                                                                                                                  |
| P     | P6  | pass    | Each README is titled "Independent practice" with contract, command and provenance.                                                                                                                                                                                               |
| P     | P7  | partial | No problem linked. The proposal named four LeetCode concurrency problems; leetcode.com is refused by this container's network policy, so they could not be checked (F1).                                                                                                          |
| W     | W1  | pass    | Drafts only.                                                                                                                                                                                                                                                                      |
| W     | W2  | pass    | Every page was planned in the approved planning change.                                                                                                                                                                                                                           |
| W     | W3  | pass    | One lesson per commit (03dad9e, a99ebcd, 921abc5, 48b8e80, aac0d69).                                                                                                                                                                                                              |
| W     | W4  | pass    | Each record describes lab, model and recording before figures and prose.                                                                                                                                                                                                          |
| W     | W5  | pass    | Full `pnpm verify` with the toolchain environment before every commit; screenshots reviewed.                                                                                                                                                                                      |
| W     | W6  | pass    | One dated VERIFICATION entry per change.                                                                                                                                                                                                                                          |
| W     | W7  | pass    | Conventional commits with bodies.                                                                                                                                                                                                                                                 |
| W     | W8  | pass    | Owner items listed in every record.                                                                                                                                                                                                                                               |
| W     | W9  | pass    | Path entries, cross-links in both directions, the catalog sidebar list and the overview updated.                                                                                                                                                                                  |
| W     | W10 | pass    | Pushes only to this session's branches, as the owner authorized.                                                                                                                                                                                                                  |

## Findings

### F1 · P3. Proposal problems are unchecked and unlinked (P7)

The proposal named Print FooBar Alternately and Print Zero Even Odd
(condition variables), Building H2O (semaphores) and The Dining Philosophers
(deadlock). add-problem.md requires checking title, difficulty and paid-only
status against the bank; this container's network policy refuses
leetcode.com, so none was checked or linked. Smallest fix: the owner, or a
session that can reach LeetCode, checks them and adds the free ones with
`pnpm new:problem`.

### F2 · P3. The semaphores recording shows passing, not starvation (E5)

At idle, glibc's default reader-preferring lock let up to 6,931 reads pass a
waiting writer, but the writer always got the lock before the readers stopped
at 300 ms. The lesson claims starvation only as glibc's manual states it. A
longer run with more readers would likely show it; worth an owner-machine
recording.

### F3 · P3. One race recording is rare by design (E5)

`booking.c`'s adjacent variant oversold 13 times in 100,000 trials. The tests
assert only the relationships the lesson states, but a recording on another
machine may differ by an order of magnitude; the lesson says so.

### F4 · P3. The Mesa figure is a scripted scenario (V2)

`mesa()` in the condition-variables lab narrates one fixed scenario and
computes only its last step from a queue. A fuller model would interleave a
signalled waiter with other threads under Mesa rules. Acceptable for a
two-column contrast; noted for a later enhance-lesson.

### F5 · P3. Owner-machine recordings are still to do (E5)

All four C recordings come from the cloud VM. Rerun them on WSL2 with
`ANVAYA_ENVIRONMENT` set; the JVM artifact is drift-checked and should match
wherever OpenJDK 21.0.13.1 runs.

## Factual errors

None found. Claims were checked against the cited pages opened for each
lesson, the recordings, and the lab tests that assert the stated
relationships.

## Report flags that are not findings

The report raised no flags.

## Standard feedback

None new.

## Recommended sequence

1. Owner review of the five drafts, attempting each lab first.
2. Check and link the four candidate problems (F1).
3. Owner-run recordings on WSL2 (F2, F3, F5).

## Verification performed

- `pnpm subject:report operating-systems-runtime-internals#os-concurrency` at
  aac0d69: five lessons, no flags.
- `pnpm verify` with the toolchain environment before each commit, the last
  at aac0d69's tree: 804 tests passed, 1 skipped (Docker), 57 pages, 224
  browser tests.
- `pnpm lab` for each of the five labs fails every case against its starter.
- `pnpm shots` and scratch captures of every figure and widget state at 390
  and 1280 px in both themes, plus each page without JavaScript.
- Read all five lessons, labs, READMEs and VERIFICATION entries. Not checked:
  the owner's machine, Docker, LeetCode, and a real (non-headless) browser.
