---
title: Operating Systems & Runtime Internals, Chapter 8, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-02
auditedCommit: bcd5a03
scope: chapter os-nodejs
standard: docs/SUBJECT_STANDARD.md
---

# Operating Systems & Runtime Internals: Chapter 8 audit

## Verdict

Chapter 8, "Node.js and V8", meets the standard for an agent draft. All three
planned pages are drafted, each with an attempt lab, figures computed from
its model or recordings, evidence from real Node, and a verification record.
As the proposal planned, real Node checks the ordering lessons on every gate
run: the event-loop page's documented-fixed orderings are asserted by the
runner's parser, and every microtasks hidden case is run in Node and must
print the expected order. No factual error or learner-blocking gap was found.
**P0 0, P1 0, P2 0, P3 4.**

## What is present

From `pnpm subject:report operating-systems-runtime-internals#os-nodejs` at
bcd5a03: one chapter, three lessons, no planned topics, no flags.

| Lesson            | Min | Obj |  IQ | Sources | Predict | Check-after | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ----------------- | --: | --: | --: | ------: | ------: | ----------: | ----: | ------------------: | ------------------: | --------: | -------: |
| event-loop        |  25 |   3 |   3 |       3 |       2 |           4 |     2 |               3 (3) |               1 (1) |         9 |        0 |
| microtasks        |  25 |   3 |   3 |       2 |       1 |           3 |     2 |               2 (2) |               1 (1) |        10 |        0 |
| blocking-the-loop |  25 |   3 |   3 |       4 |       1 |           3 |     2 |               2 (2) |               1 (1) |         9 |        0 |

Total 75 minutes, 28 hidden contract cases. Evidence: `loop.json` (fixed
orders, the main-module race in 50 processes, thread-pool sizes 4 and 8),
real-Node runs of every microtasks case in the gate, and `blocking.json`
(event-loop delay idle, inline and offloaded, under `--trace-gc`).

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                             |
| ----- | --- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| C     | C1  | pass    | The proposal's units are covered: phases and the worker pool; nextTick, promise jobs and macrotasks; event-loop delay, offloading to workers and collector pauses. |
| C     | C2  | pass    | The loop's readiness mechanism stays with epoll, collector design with gc-designs, profiling with flame-graphs; each is linked.                                    |
| C     | C3  | pass    | Each page builds on the one before and on Chapter 7.                                                                                                               |
| C     | C4  | pass    | 25 minutes each.                                                                                                                                                   |
| C     | C5  | pass    | Links both ways: concurrency-models ↔ event-loop, event-loop ↔ microtasks and blocking-the-loop; blocking-the-loop links gc-designs and flame-graphs.              |
| C     | C6  | partial | The pages open from the planned `work` service but record stand-in scripts, because `work` is not built yet (F3).                                                  |
| C     | C7  | pass    | The overview's experiment "Block the Node.js event loop with a CPU-heavy function and measure the delay it adds to timers" is now run; nothing listed was skipped. |
| C     | C8  | pass    | Path section equals the outline; nothing left planned.                                                                                                             |
| L     | L1  | pass    | Three objectives each; registered tags and skills.                                                                                                                 |
| L     | L2  | pass    | Three questions per page with assumptions.                                                                                                                         |
| L     | L3  | pass    | New analogies: a museum guard's round, an editor's sticky notes, a level crossing (one replaced because the SIMD lesson used a cashier).                           |
| L     | L4  | pass    | Every mechanism has a figure; models state what they leave out (pending and idle phases, await's extra steps, timer jitter).                                       |
| L     | L5  | pass    | Predictions before every disclosure.                                                                                                                               |
| L     | L6  | pass    | Visible figures show phases, queue contents and the model's samples; orders and recordings sit behind predictions.                                                 |
| L     | L7  | pass    | Worked examples from recordings and real-Node runs.                                                                                                                |
| L     | L8  | pass    | Common mistakes: relying on the main-module race, assuming pool work is free, recursive ticks, watching medians.                                                   |
| L     | L9  | pass    | Tested-model disclosure and "The tests check …" on every page.                                                                                                     |
| L     | L10 | pass    | `01 /` is `pnpm lab`; `02 /` paper tasks carry no command.                                                                                                         |
| L     | L11 | pass    | One ConceptCheck with three explained options each.                                                                                                                |
| L     | L12 | pass    | Four recap points each.                                                                                                                                            |
| L     | L13 | pass    | Link text names what the target teaches; the build validated every link.                                                                                           |
| V     | V1  | pass    | Real figures of state on every page.                                                                                                                               |
| V     | V2  | pass    | Every figure imports its values from `labs/`.                                                                                                                      |
| V     | V3  | pass    | Captures at 390 and 1280 px in both themes; no overflow.                                                                                                           |
| V     | V4  | pass    | Axe scans pass; charts give their values as text.                                                                                                                  |
| V     | V5  | pass    | No widget; every page reads fully without JavaScript.                                                                                                              |
| V     | V6  | pass    | The proposal planned no widget for this chapter.                                                                                                                   |
| V     | V7  | pass    | Illustrative values labelled.                                                                                                                                      |
| V     | V8  | n/a     | No figure replaced.                                                                                                                                                |
| E     | E1  | pass    | Code shown is imported from `labs/` with `?raw`; `example.cjs` is checked to equal the tested model's rendering.                                                   |
| E     | E2  | pass    | Every verified output is asserted.                                                                                                                                 |
| E     | E3  | pass    | Fixed orders are asserted against real Node on every gate run; timing-dependent results are measurements with asserted relationships.                              |
| E     | E4  | pass    | Full provenance, recorded at idle.                                                                                                                                 |
| E     | E5  | pass    | Every recording names the cloud VM and Node version.                                                                                                               |
| E     | E6  | n/a     | No owner-only tool.                                                                                                                                                |
| E     | E7  | pass    | No result without a run; the thread attribution of collections is described as the parser's inference (F4).                                                        |
| E     | E8  | partial | Every citation an opened page; ECMA-262, which the proposal named for microtasks, could not be opened here and is not cited (F2).                                  |
| E     | E9  | pass    | Simplifications labelled.                                                                                                                                          |
| E     | E10 | pass    | Earlier records untouched; earlier lessons gained links only.                                                                                                      |
| P     | P1  | pass    | Three labs, folders match slugs.                                                                                                                                   |
| P     | P2  | pass    | 9–10 `unseen case` contracts each, refusals with `RangeError`.                                                                                                     |
| P     | P3  | pass    | `pnpm lab` fails every case in all three labs.                                                                                                                     |
| P     | P4  | pass    | Python implementations agreed for event-loop and blocking-the-loop; real Node is the cross-check for microtasks.                                                   |
| P     | P5  | pass    | Card answers differ from hidden cases and are asserted (the microtasks card in real Node too); one wrong hand answer was caught by its test.                       |
| P     | P6  | pass    | Each README is "Independent practice" with contract, command and provenance.                                                                                       |
| P     | P7  | pass    | No problem linked; none in the registered bank applies.                                                                                                            |
| W     | W1  | pass    | Drafts only.                                                                                                                                                       |
| W     | W2  | pass    | Every page was planned in the approved planning change.                                                                                                            |
| W     | W3  | pass    | One lesson per commit (f7a48d5, fc754ab, bcd5a03).                                                                                                                 |
| W     | W4  | pass    | Program, evidence and model before figures and prose.                                                                                                              |
| W     | W5  | pass    | Full `pnpm verify` before every commit; screenshots reviewed.                                                                                                      |
| W     | W6  | pass    | One dated VERIFICATION entry per change.                                                                                                                           |
| W     | W7  | pass    | Conventional commits with bodies.                                                                                                                                  |
| W     | W8  | pass    | Owner items listed in every record.                                                                                                                                |
| W     | W9  | pass    | Path entries, cross-links and the catalog sidebar list updated.                                                                                                    |
| W     | W10 | pass    | Pushes only to this session's branches; no root needed.                                                                                                            |

## Findings

### F1 · P3. The phase model is Node's guide's, simplified (L4)

The event-loop model runs timers, poll, check and close; it leaves out the
pending and idle phases and the thread pool's queueing, which the page
records instead. libuv's design notes also describe due timers being run
again at the end of an iteration; the model follows the order in Node's own
guide, and every ordering the page states is checked in real Node.

### F2 · P3. ECMA-262 not cited (E8)

The proposal named ECMA-262's job queues for the microtasks page. tc39.es was
refused by this environment's network policy, so the page cites Node's
`process` documentation, which states the rules it uses. `await`'s extra
steps are left out of the model.

### F3 · P3. Stand-in scripts instead of `work` (C6)

The proposal's `work` service (the same service in Node, Java and Go) is not
built yet; the pages say so and record small scripts that isolate each
mechanism. Building `work` before the comparison lesson (38) would let later
chapters, and these pages, record the same service.

### F4 · P3. Collections attributed to threads by isolate (E7)

The blocking-the-loop parser assigns `--trace-gc` lines to the main thread or
the worker by V8's isolate address, taking the main thread's to be the one
collecting during the inline phase. It is consistent with the program's
structure (no main-thread collections when the work is offloaded) but is an
inference, stated in the record.

## Factual errors

None found.

## Report flags that are not findings

The report raised no flags. During drafting it flagged the microtasks
contracts as having no `unseen case` titles because a loop generated them;
they are now written out.

## Standard feedback

The report counts `unseen case` titles literally, so contracts generated in a
loop from a case table read as having none. Worth a note in the authoring
guide.

## Recommended sequence

1. Owner review of the three drafts, attempting each lab first.
2. Build the `work` service in Node, Java and Go before the comparison lesson
   (F3).
3. F1, F2 and F4 as enhance-lesson changes if wanted.

## Verification performed

- `pnpm subject:report operating-systems-runtime-internals#os-nodejs` at
  bcd5a03: three lessons, no flags.
- `pnpm verify` with the toolchain environment before each commit, the last
  at bcd5a03's tree: 1,051 tests passed, 1 skipped (Docker), 73 pages, 290
  browser tests.
- `pnpm lab` for each of the three labs fails every case against its starter.
- `pnpm shots` and scratch captures of every figure at 390 and 1280 px in
  both themes, plus each page without JavaScript.
- Read all three lessons, labs, READMEs and VERIFICATION entries. Not checked:
  the owner's machine and a real (non-headless) browser.
