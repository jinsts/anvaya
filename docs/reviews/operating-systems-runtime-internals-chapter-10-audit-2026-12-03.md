---
title: Operating Systems & Runtime Internals, Chapter 10, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-03
auditedCommit: 8353ae6
scope: chapter os-go-runtime
standard: docs/SUBJECT_STANDARD.md
---

# Operating Systems & Runtime Internals: Chapter 10 audit

## Verdict

Chapter 10, "Go and choosing a runtime", meets the standard for an agent
draft after one fix made during this audit. All four planned pages are
drafted, each with an attempt lab of nine hidden cases, figures computed from
its model or recordings, Go evidence through the shared runner (a
drift-checked escape-analysis listing and recordings through a new `go`
measurement kind), and a verification record. `work.go` completes the
proposal's `work` service, so the capstone compares one load across Node.js,
the JVM and Go. One P1 was found and fixed: the capstone's hook reused the
parcel-delivery analogy of architecture's I/O mechanisms lesson. No factual
error was found. **P0 0, P1 0 after the fix (1 found), P2 0, P3 4.**

## What is present

From `pnpm subject:report operating-systems-runtime-internals#os-go-runtime`
at 8353ae6: one chapter, four lessons, no planned topics, no flags.

| Lesson             | Min | Obj |  IQ | Sources | Predict | Check-after | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ------------------ | --: | --: | --: | ------: | ------: | ----------: | ----: | ------------------: | ------------------: | --------: | -------: |
| go-scheduler       |  30 |   3 |   3 |       3 |       2 |           4 |     2 |               3 (3) |               1 (1) |         9 |        0 |
| go-gc              |  25 |   3 |   3 |       2 |       1 |           3 |     2 |               2 (2) |               1 (1) |         9 |        0 |
| go-concurrency     |  25 |   3 |   3 |       2 |       2 |           4 |     2 |               2 (2) |               1 (1) |         9 |        0 |
| choosing-a-runtime |  30 |   3 |   3 |       4 |       1 |           3 |     2 |               3 (3) |               1 (1) |         9 |        0 |

Total 110 minutes, 36 hidden contract cases. Evidence: `sched.json`
(work stealing and system-call handoff), `escape.txt` (drift-checked),
`gogc100.json`, `gogc200.json` and `limit40.json` (gctrace under three
settings), `race.json` (a `-race` build's report and exit status) and
`work-go.json` (the `work` service's eight requests as goroutines).

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                      |
| ----- | --- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | The proposal's units are covered: G-M-P and stealing; the heap target, `GOGC` and `GOMEMLIMIT`; happens before and the race detector; the runtime choice.   |
| C     | C2  | pass    | Collector theory stays with gc-designs, races with race-conditions, pool sizing with concurrency-models; each is linked.                                    |
| C     | C3  | pass    | Prerequisites come earlier in the subject.                                                                                                                  |
| C     | C4  | pass    | 25–30 minutes each.                                                                                                                                         |
| C     | C5  | pass    | Links both ways: concurrency-models and cgroups-cpu ↔ go-scheduler, gc-designs and memory-limits ↔ go-gc, race-conditions ↔ go-concurrency, capstone ↔ all. |
| C     | C6  | pass    | `work.go` is the `work` service's Go version; the capstone compares it with the Node.js and Java recordings.                                                |
| C     | C7  | partial | The comparison covers Node.js, the JVM and Go; the proposal's note on Python free-threading is omitted without a reachable source (F1).                     |
| C     | C8  | pass    | Path section equals the outline; nothing left planned in the subject.                                                                                       |
| L     | L1  | pass    | Three objectives each; registered tags and skills.                                                                                                          |
| L     | L2  | pass    | Three questions per page with assumptions.                                                                                                                  |
| L     | L3  | pass    | New analogies: an orchard, a carpenter's workshop, a relay race, a taxi firm (the last replaced a reused parcel analogy during this audit).                 |
| L     | L4  | pass    | Every mechanism has a figure; models state their limits (no preemption or timers in G-M-P, a fixed live heap, steady arrivals).                             |
| L     | L5  | pass    | Predictions before every disclosure.                                                                                                                        |
| L     | L6  | pass    | No ungated predictions.                                                                                                                                     |
| L     | L7  | pass    | Worked examples from recordings, each compared with the model.                                                                                              |
| L     | L8  | pass    | Common mistakes: setting `GOMAXPROCS` by habit, `GOMEMLIMIT` without headroom, buffered channels as done-signals, pooling goroutines, sizing nothing.       |
| L     | L9  | pass    | Tested-model disclosure and "The tests check …" on every page.                                                                                              |
| L     | L10 | pass    | `01 /` is `pnpm lab`; `02 /` paper tasks carry no command.                                                                                                  |
| L     | L11 | pass    | One ConceptCheck with three explained options each.                                                                                                         |
| L     | L12 | pass    | Four recap points each.                                                                                                                                     |
| L     | L13 | pass    | Link text names what the target teaches; the build validated every link.                                                                                    |
| V     | V1  | pass    | Real figures of state on every page.                                                                                                                        |
| V     | V2  | pass    | Every figure imports its values from `labs/`.                                                                                                               |
| V     | V3  | pass    | Captures at 390 and 1280 px in both themes; one table overflow fixed while drafting.                                                                        |
| V     | V4  | pass    | Axe scans pass; the race figure marks races in text as well as colour.                                                                                      |
| V     | V5  | pass    | The G-M-P stepper is keyboard-operable and has a static equivalent behind "Check after predicting"; every page reads without JavaScript.                    |
| V     | V6  | pass    | The proposal's scheduler widget is built, with unit and browser tests.                                                                                      |
| V     | V7  | pass    | Illustrative values labelled.                                                                                                                               |
| V     | V8  | n/a     | `ModelFinishes` gained the goroutine recording; no figure replaced.                                                                                         |
| E     | E1  | pass    | Code shown is imported from `labs/` with `?raw`, including the drift-checked escape listing.                                                                |
| E     | E2  | pass    | Every verified output is asserted.                                                                                                                          |
| E     | E3  | pass    | The deterministic listing is drift-checked; scheduler, GC, race and `work` runs are measurements with asserted relationships only.                          |
| E     | E4  | pass    | Full provenance, recorded at idle; the runner removes `GOGC`, `GOMEMLIMIT`, `GODEBUG` and `GOMAXPROCS` from the environment.                                |
| E     | E5  | partial | Every recording names the cloud VM and Go; heaps and loads are small on purpose, and the thread count includes runtime threads (F3).                        |
| E     | E6  | n/a     | No owner-only tool.                                                                                                                                         |
| E     | E7  | pass    | Every recorded number shown is explained by the model or the cited documentation.                                                                           |
| E     | E8  | pass    | Every citation an opened page under a registered go.dev, pkg.go.dev, nodejs.org or openjdk.org prefix.                                                      |
| E     | E9  | pass    | Hypotheses and illustrative values labelled; claims without an opened source removed while drafting.                                                        |
| E     | E10 | pass    | Earlier records untouched; earlier lessons gained links and, in concurrency-models, the goroutine recording.                                                |
| P     | P1  | pass    | Four labs, folders match slugs.                                                                                                                             |
| P     | P2  | pass    | Nine `unseen case` contracts each, refusals with `RangeError`.                                                                                              |
| P     | P3  | pass    | `pnpm lab` fails every case in all four labs.                                                                                                               |
| P     | P4  | pass    | A Python implementation per lab agreed with every hidden case.                                                                                              |
| P     | P5  | pass    | Card answers differ from hidden cases and are asserted.                                                                                                     |
| P     | P6  | pass    | Each README is "Independent practice" with contract, command and provenance.                                                                                |
| P     | P7  | pass    | No problem linked; none in the registered bank applies.                                                                                                     |
| W     | W1  | pass    | Drafts only.                                                                                                                                                |
| W     | W2  | pass    | Every page was planned in the approved planning change.                                                                                                     |
| W     | W3  | pass    | One lesson per commit (7d6d3a5, cc11b51, fdff334, 8353ae6).                                                                                                 |
| W     | W4  | pass    | Program, evidence and model before figures and prose.                                                                                                       |
| W     | W5  | pass    | Full `pnpm verify` before every commit; screenshots reviewed.                                                                                               |
| W     | W6  | pass    | One dated VERIFICATION entry per change.                                                                                                                    |
| W     | W7  | pass    | Conventional commits with bodies.                                                                                                                           |
| W     | W8  | pass    | Owner items listed in every record.                                                                                                                         |
| W     | W9  | pass    | Path entries, cross-links and the catalog sidebar list updated.                                                                                             |
| W     | W10 | pass    | Pushes only to this session's branches; no root needed.                                                                                                     |

## Findings

### F0 · P1 (fixed). The capstone reused an analogy (L3)

The capstone's hook compared runtimes to a parcel company's delivery
models; architecture's I/O mechanisms lesson already uses a parcel
delivery. Replaced with a taxi firm's rota, which no other lesson uses.

### F1 · P3. Python free-threading is not covered (C7)

The proposal mentions Python's free-threaded build in the comparison.
docs.python.org returned 403 from the cloud container's proxy, so no page
could be opened and the paragraph was left out rather than written from
memory. A registered, opened Python source would let the capstone add it.

### F2 · P3. The runner gained a `go` measurement kind (W, platform)

Like the `node` and `java` kinds, it is small and unit-tested with the real
toolchain, and it now removes the Go environment variables that would change
a recording. It changes a platform file the owner reviews.

### F3 · P3. Small runs, and runtime threads in the count (E5)

The GC recordings allocate 400 MB with 20 MB live, and the scheduler's
handoff run reports five threads, which include the runtime's own. Real
services have larger heaps and more threads; the pages claim only the
comparisons, and the scheduler page now says the count covers every
thread in the process (a sentence added during this audit).

### F4 · P3. The capstone's recordings span two container boots (E5)

The Node.js models were recorded on 2026-12-02 and `work.go` on 2026-12-03
after a container restart with a newer kernel. The caption says so; a single
session re-recording all three would remove the caveat.

## Factual errors

None found.

## Report flags that are not findings

None at 8353ae6.

## Standard feedback

None new.

## Recommended sequence

1. Owner review of the four drafts, attempting each lab first.
2. Review the `go` measurement kind and its environment filtering (F2).
3. F1, F3 and F4 as enhance-lesson changes if wanted.

## Verification performed

- `pnpm subject:report operating-systems-runtime-internals#os-go-runtime` at
  8353ae6: four lessons, no flags.
- `pnpm verify` with the toolchain environment before each commit, the last
  at 8353ae6's tree: 1,164 tests passed, 1 skipped (Docker), 81 pages, 324
  browser tests; again after the F0 fix (see VERIFICATION.md).
- `pnpm lab` for each of the four labs fails every case against its starter.
- `pnpm shots` and scratch captures of every figure at 390 and 1280 px in
  both themes, plus each page without JavaScript.
- Searched every lesson for each Chapter 10 analogy. Read all four lessons,
  labs, READMEs and VERIFICATION entries. Not checked: the owner's machine,
  larger heaps and loads, and a real (non-headless) browser.
