---
title: Operating Systems & Runtime Internals, Chapter 7, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-02
auditedCommit: a148d5c
scope: chapter os-runtime-models
standard: docs/SUBJECT_STANDARD.md
---

# Operating Systems & Runtime Internals: Chapter 7 audit

## Verdict

Chapter 7, "Runtime models", meets the standard for an agent draft once the
one report flag found during this audit is fixed (a prediction followed by a
figure rather than the stepper it asks about; the figure now comes first).
Both planned pages are drafted, each with an attempt lab of nine hidden
cases, figures computed from the model or recordings, a Node.js recording
through the runner's `node` kind, and a verification record; the GC page has
the planned tricolor-marking stepper. No factual error or learner-blocking
gap was found. **P0 0, P1 0, P2 0, P3 4.**

## What is present

From `pnpm subject:report operating-systems-runtime-internals#os-runtime-models`
after the fix: one chapter, two lessons, no planned topics, no flags (one L6
flag before the fix).

| Lesson             | Min | Obj |  IQ | Sources | Predict | Check-after | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ------------------ | --: | --: | --: | ------: | ------: | ----------: | ----: | ------------------: | ------------------: | --------: | -------: |
| concurrency-models |  30 |   3 |   3 |       4 |       1 |           3 |     2 |               1 (1) |               1 (1) |         9 |        0 |
| gc-designs         |  30 |   3 |   3 |       3 |       2 |           4 |     2 |               4 (4) |               1 (1) |         9 |        0 |

Total 60 minutes, 18 hidden contract cases. Recordings: `models.json`
(eight requests on an event loop with timer waits, with blocking waits, and
on four worker threads) and `gc.json` (a `--trace-gc` run). One interactive
widget, the marking stepper, with unit and keyboard browser tests.

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                    |
| ----- | --- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | The proposal's units are covered: where a wait goes under each model and pool sizing; tracing, tricolor marking, write barriers, generations and pauses.  |
| C     | C2  | pass    | Runtime specifics stay with Chapters 8–10 (named as where goroutines and JVM collectors are recorded); readiness stays with epoll, heaps with allocators. |
| C     | C3  | pass    | Prerequisites come earlier, including architecture's stack-and-heap.                                                                                      |
| C     | C4  | pass    | 30 minutes each, as planned.                                                                                                                              |
| C     | C5  | pass    | Links both ways: epoll ↔ concurrency-models, allocators ↔ gc-designs; architecture's stack-and-heap linked from gc-designs.                               |
| C     | C6  | pass    | Both pages open from the planned `work` service, and say it is built in later chapters.                                                                   |
| C     | C7  | pass    | The overview's competencies are taught; its runtime experiments belong to Chapters 8–10.                                                                  |
| C     | C8  | pass    | Path section equals the outline; nothing left planned.                                                                                                    |
| L     | L1  | pass    | Three objectives each; registered tags and skills (an unregistered skill caught by lint was replaced).                                                    |
| L     | L2  | pass    | Three questions per page with assumptions.                                                                                                                |
| L     | L3  | pass    | New analogies: a call centre, a warehouse audit (two earlier choices were replaced because other lessons used them).                                      |
| L     | L4  | pass    | Every mechanism has a figure; models state their simplifications (no time slicing; FIFO worklist, no allocation during marking).                          |
| L     | L5  | pass    | Predictions before every disclosure and before the stepper.                                                                                               |
| L     | L6  | pass    | Fixed during this audit: the heap figure now precedes the stepper's prediction.                                                                           |
| L     | L7  | pass    | Worked examples from both recordings, each compared with the model.                                                                                       |
| L     | L8  | pass    | Common mistakes: one blocking call on an event loop, pools sized by cores, pauses as the whole GC cost, large caches under generational collection.       |
| L     | L9  | pass    | Tested-model disclosure and "The tests check …" on both pages.                                                                                            |
| L     | L10 | pass    | `01 /` is `pnpm lab`; `02 /` paper tasks carry no command.                                                                                                |
| L     | L11 | pass    | One ConceptCheck with three explained options each.                                                                                                       |
| L     | L12 | pass    | Four recap points each.                                                                                                                                   |
| L     | L13 | pass    | Link text names what the target teaches; the build validated every link.                                                                                  |
| V     | V1  | pass    | Real figures of state on both pages.                                                                                                                      |
| V     | V2  | pass    | Every figure and the stepper import their values from `labs/`.                                                                                            |
| V     | V3  | pass    | Captures at 390 and 1280 px in both themes; the stepper's checkbox and the GC table were fixed for 390 px.                                                |
| V     | V4  | pass    | Axe scans pass; the stepper announces each step in a live region and keeps focus on its button.                                                           |
| V     | V5  | pass    | The stepper has a no-JS equivalent (both runs as lists) behind "Check after stepping".                                                                    |
| V     | V6  | pass    | The planned tricolor-marking stepper and computed latency chart are present.                                                                              |
| V     | V7  | pass    | Illustrative values are labelled.                                                                                                                         |
| V     | V8  | n/a     | No figure replaced.                                                                                                                                       |
| E     | E1  | pass    | All code shown is imported from `labs/` with `?raw`.                                                                                                      |
| E     | E2  | pass    | Every verified output is asserted.                                                                                                                        |
| E     | E3  | pass    | Both recordings are measurements with asserted relationships.                                                                                             |
| E     | E4  | pass    | Full provenance, recorded at idle; timing claims are bounds and ratios.                                                                                   |
| E     | E5  | pass    | Both recordings name the cloud VM.                                                                                                                        |
| E     | E6  | n/a     | No owner-only tool.                                                                                                                                       |
| E     | E7  | partial | Goroutines are modelled, not recorded (F1); thread-per-request is recorded with Node worker threads (F2).                                                 |
| E     | E8  | pass    | Every citation an opened page on nodejs.org, go.dev or v8.dev; the pool-sizing formula is derived from the model, not cited (F3).                         |
| E     | E9  | pass    | Simplifications and stand-ins labelled.                                                                                                                   |
| E     | E10 | pass    | Earlier records untouched; earlier lessons gained links only.                                                                                             |
| P     | P1  | pass    | Two labs, folders match slugs.                                                                                                                            |
| P     | P2  | pass    | Nine `unseen case` contracts each, refusals with `RangeError`.                                                                                            |
| P     | P3  | pass    | `pnpm lab` fails every case in both labs.                                                                                                                 |
| P     | P4  | pass    | A Python implementation per lab agreed with every hidden case.                                                                                            |
| P     | P5  | pass    | Card answers differ from hidden cases and are asserted.                                                                                                   |
| P     | P6  | pass    | Each README is "Independent practice" with contract, command and provenance.                                                                              |
| P     | P7  | pass    | No problem linked; none in the registered bank applies.                                                                                                   |
| W     | W1  | pass    | Drafts only.                                                                                                                                              |
| W     | W2  | pass    | Both pages were planned in the approved planning change.                                                                                                  |
| W     | W3  | pass    | One lesson per commit (e1952fa, a148d5c).                                                                                                                 |
| W     | W4  | pass    | Program, recording and model before figures and prose.                                                                                                    |
| W     | W5  | pass    | Full `pnpm verify` before every commit; screenshots reviewed.                                                                                             |
| W     | W6  | pass    | One dated VERIFICATION entry per change.                                                                                                                  |
| W     | W7  | pass    | Conventional commits with bodies.                                                                                                                         |
| W     | W8  | pass    | Owner items listed in every record.                                                                                                                       |
| W     | W9  | pass    | Path entries, cross-links and the catalog sidebar list updated.                                                                                           |
| W     | W10 | pass    | Pushes only to this session's branches; no root needed.                                                                                                   |

## Findings

### F1 · P3. Goroutines modelled, not recorded (E7)

The concurrency-models page predicts goroutines' finish times from the model
and says the Go chapter records them. Until then the third model has no
recording beside it.

### F2 · P3. Threads recorded with Node worker threads (E7)

The thread-pool run uses four Node.js worker threads that block in
`Atomics.wait`, which behaves like thread-per-request for this load. A Java
or C thread pool would be the more direct recording; the JVM chapter can add
one.

### F3 · P3. Pool sizing derived, not cited (E8)

The formula cores × (CPU + wait) / CPU follows from the model's definition of
utilization and is presented as such. A registered source that states it
would let the page cite it.

### F4 · P3. One barrier design (C1)

The GC page teaches the Dijkstra-style insertion barrier V8 documents.
Deletion (snapshot-at-the-beginning) barriers, used by other collectors, are
not covered; the JVM and Go chapters may need them.

## Factual errors

None found.

## Report flags that are not findings

The L6 flag on gc-designs was fixed during this audit (see the verdict).

## Standard feedback

None new.

## Recommended sequence

1. Owner review of the two drafts, attempting each lab and the stepper.
2. F1 and F2 in the Go and JVM chapters; F3 and F4 as enhance-lesson changes
   if wanted.

## Verification performed

- `pnpm subject:report operating-systems-runtime-internals#os-runtime-models`
  at a148d5c (one L6 flag) and after the fix (none).
- `pnpm verify` with the toolchain environment before each commit; results in
  the chapter's VERIFICATION entries.
- `pnpm lab` for both labs fails every case against its starter.
- `pnpm shots` (with `--select` for the stepper) and scratch captures of every
  figure at 390 and 1280 px in both themes, plus each page without
  JavaScript.
- Read both lessons, labs, READMEs and VERIFICATION entries. Not checked: the
  owner's machine and a real (non-headless) browser.
