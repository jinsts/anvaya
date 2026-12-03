---
title: Operating Systems & Runtime Internals, Chapter 6, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-02
auditedCommit: f3937d7
scope: chapter os-diagnostics
standard: docs/SUBJECT_STANDARD.md
---

# Operating Systems & Runtime Internals: Chapter 6 audit

## Verdict

Chapter 6, "Linux diagnostics", meets the standard for an agent draft. All
three planned pages are drafted, each with an attempt lab of nine hidden
cases, figures computed from its model or recordings, recordings through the
shared native runner, and a verification record. Every recorded relationship
the pages state is asserted. No factual error or learner-blocking gap was
found. The gaps are adaptations of the proposal's evidence, one explanation
stated as a hypothesis, and a runner and source change that need the owner's
review. **P0 0, P1 0, P2 0, P3 5.**

## What is present

From `pnpm subject:report operating-systems-runtime-internals#os-diagnostics`
at f3937d7: one chapter, three lessons, no planned topics, no flags.

| Lesson          | Min | Obj |  IQ | Sources | Predict | Check-after | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| --------------- | --: | --: | --: | ------: | ------: | ----------: | ----: | ------------------: | ------------------: | --------: | -------: |
| use-method      |  20 |   3 |   3 |       4 |       2 |           4 |     2 |               2 (2) |               1 (1) |         9 |        0 |
| stuck-processes |  25 |   3 |   3 |       6 |       2 |           4 |     2 |               2 (2) |               1 (1) |         9 |        0 |
| flame-graphs    |  25 |   3 |   3 |       5 |       2 |           4 |     2 |               1 (1) |               1 (1) |         9 |        0 |

Total 70 minutes, 27 hidden contract cases. Recordings, all measurements and
all without root: `use.json` (CPU utilization, run queue and pressure at
three loads), `stuck.json` (five processes stuck on purpose, read from
`/proc`), `profile-default.json` and `profile-interpreted.json` (V8 CPU
profiles of `work.mjs`). The flame-graph component is drawn four times from
three data sets (example, default, interpreted).

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                                  |
| ----- | --- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | The proposal's units are covered: utilization, saturation and errors; process states, `wchan` and the blocked call; sampling, flame graphs, on- and off-CPU time.       |
| C     | C2  | pass    | Mechanisms stay with their lessons (scheduling, mutexes, file descriptors, cgroups) and are linked; this chapter owns the methods for finding them.                     |
| C     | C3  | pass    | Prerequisites come earlier; each page builds on the one before.                                                                                                         |
| C     | C4  | pass    | 20–25 minutes, one method per page.                                                                                                                                     |
| C     | C5  | pass    | Links both ways: use-method ↔ cgroups-cpu and stuck-processes, stuck-processes ↔ mutexes and flame-graphs; architecture's measuring-performance linked from use-method. |
| C     | C6  | pass    | All three pages follow `serve`: slow with fine graphs, alive but not answering, busy doing what.                                                                        |
| C     | C7  | pass    | The overview's diagnosis competency is taught; it lists no experiment for this chapter that was not run.                                                                |
| C     | C8  | pass    | Path section equals the outline; nothing left planned.                                                                                                                  |
| L     | L1  | pass    | Three objectives each; registered tags and skills.                                                                                                                      |
| L     | L2  | pass    | Three questions per page with assumptions.                                                                                                                              |
| L     | L3  | pass    | New analogies: an inspection sheet, a stalled assembly line, a teacher glancing up.                                                                                     |
| L     | L4  | pass    | Each method has a figure; models state their limits (no software resources, no threads, no colours or zoom).                                                            |
| L     | L5  | pass    | Two predictions per page, each before a disclosure.                                                                                                                     |
| L     | L6  | pass    | Visible figures show readings, threads or the example graph; verdicts, diagnoses and self time sit behind predictions.                                                  |
| L     | L7  | pass    | Worked examples from recordings, each run through the model.                                                                                                            |
| L     | L8  | pass    | Common mistakes: stopping at utilization, a silent `strace -p`, reading a profile as the source, trusting a CPU profile for latency.                                    |
| L     | L9  | pass    | Tested-model disclosure and "The tests check …" on every page.                                                                                                          |
| L     | L10 | pass    | `01 /` is `pnpm lab`; `02 /` paper tasks carry no command.                                                                                                              |
| L     | L11 | pass    | One ConceptCheck with three explained options each.                                                                                                                     |
| L     | L12 | pass    | Four recap points each.                                                                                                                                                 |
| L     | L13 | pass    | Link text names what the target teaches; the build validated every link.                                                                                                |
| V     | V1  | pass    | Real figures of state on every page.                                                                                                                                    |
| V     | V2  | pass    | Every figure imports its values from `labs/` (report: all computed).                                                                                                    |
| V     | V3  | pass    | Captures at 390 and 1280 px in both themes; the USE checklist became a list after the screenshot check flagged a wide table.                                            |
| V     | V4  | pass    | Axe scans pass; the flame graph's drawing is hidden from assistive technology and its widths are given as text.                                                         |
| V     | V5  | pass    | No widget; every page reads fully without JavaScript.                                                                                                                   |
| V     | V6  | pass    | The proposal planned no widget for this chapter.                                                                                                                        |
| V     | V7  | pass    | Example readings, threads and stacks are labelled illustrative.                                                                                                         |
| V     | V8  | n/a     | No figure replaced.                                                                                                                                                     |
| E     | E1  | pass    | All code shown is imported from `labs/` with `?raw`.                                                                                                                    |
| E     | E2  | pass    | Every verified output is asserted.                                                                                                                                      |
| E     | E3  | pass    | Recordings are measurements because their values (load, `wchan` names, profiles) vary by machine; their relationships are asserted.                                     |
| E     | E4  | pass    | Full provenance, recorded at idle; no timing thresholds beyond the ratios and shares the pages state.                                                                   |
| E     | E5  | pass    | Every recording names the cloud VM.                                                                                                                                     |
| E     | E6  | n/a     | No owner-only tool; `perf` was not needed.                                                                                                                              |
| E     | E7  | partial | The default profile's shape is explained by inlining as the likeliest reading, not from an opened source (F2).                                                          |
| E     | E8  | pass    | Every citation an opened page; the Node.js source gained the `nodejs.org/api/` prefix so its options page could be cited (F4).                                          |
| E     | E9  | pass    | Hypotheses and adaptations labelled on the pages.                                                                                                                       |
| E     | E10 | pass    | Earlier records untouched; earlier lessons gained links only.                                                                                                           |
| P     | P1  | pass    | Three labs, folders match slugs.                                                                                                                                        |
| P     | P2  | pass    | Nine `unseen case` contracts each, refusals with `RangeError`.                                                                                                          |
| P     | P3  | pass    | `pnpm lab` fails every case in all three labs.                                                                                                                          |
| P     | P4  | pass    | A Python implementation per lab agreed with every hidden case.                                                                                                          |
| P     | P5  | pass    | Card answers differ from hidden cases and are asserted in model tests.                                                                                                  |
| P     | P6  | pass    | Each README is "Independent practice" with contract, command and provenance.                                                                                            |
| P     | P7  | pass    | No problem linked; none in the registered bank applies.                                                                                                                 |
| W     | W1  | pass    | Drafts only.                                                                                                                                                            |
| W     | W2  | pass    | Every page was planned in the approved planning change.                                                                                                                 |
| W     | W3  | pass    | One lesson per commit (e10d6bc, 49e8b07, f3937d7).                                                                                                                      |
| W     | W4  | pass    | Program, recording and model before figures and prose.                                                                                                                  |
| W     | W5  | pass    | Full `pnpm verify` before every commit; screenshots reviewed.                                                                                                           |
| W     | W6  | pass    | One dated VERIFICATION entry per change.                                                                                                                                |
| W     | W7  | pass    | Conventional commits with bodies.                                                                                                                                       |
| W     | W8  | pass    | Owner items listed in every record.                                                                                                                                     |
| W     | W9  | pass    | Path entries, cross-links and the catalog sidebar list updated.                                                                                                         |
| W     | W10 | pass    | Pushes only to this session's branches; no root needed.                                                                                                                 |

## Findings

### F1 · P3. Evidence adapted from the proposal (E7, proposal)

The proposal planned "recorded traces of `serve` in each state" and "a
recorded Node `--cpu-prof` profile of `work`". The stuck-processes page
records five purpose-built processes, which reach each state without timing
races, and reads the blocked call from `/proc/<pid>/syscall` rather than
recording `strace -p`. The flame-graphs page profiles `work.mjs`, a stand-in
for the `work` service's handler, which later chapters have not built yet.
Both pages say so.

### F2 · P3. Inlining as a hypothesis (E7)

The default Node profile charges most busy samples to `main`, `handle` and
the module frame and contains a `main` to `renderPage` stack the source never
calls. The page explains this as V8 folding small functions into their
callers, the likeliest reading, and says it is not confirmed from V8's
documentation here. A V8 post or doc that states it, registered and opened,
would let the page say it plainly.

### F3 · P3. The USE recording covers only the CPU (C1)

`use.c` records the CPU's utilization and saturation; memory, disk and
network appear only in the illustrative example and the paper task, and CPU
errors have no counter here. A recording of disk saturation (for example,
`iostat`-style counters from `/proc/diskstats` under a write load) would
widen it.

### F4 · P3. Runner and source changes need review (W, E8)

The shared runner gained a `node` measurement kind (with a unit test) and the
Node.js documentation source gained the `https://nodejs.org/api/` prefix.
Both are small and visible, but they change platform files the owner
reviews.

### F5 · P3. The interpreter-only profile changes the costs (L7)

The page uses the interpreter-only profile to show structure, and says that
its proportions are the interpreter's (`checksum` dominates because an
interpreted byte loop is slow). A learner could still take its widths as the
real costs; the page's wording is the only guard.

## Factual errors

None found.

## Report flags that are not findings

The report raised no flags.

## Standard feedback

None new.

## Recommended sequence

1. Owner review of the three drafts, attempting each lab first.
2. Review the runner and source changes (F4).
3. F2 and F3 as enhance-lesson changes if wanted; replace `work.mjs` with the
   `work` service once Chapter 8 builds it (F1).

## Verification performed

- `pnpm subject:report operating-systems-runtime-internals#os-diagnostics` at
  f3937d7: three lessons, no flags.
- `pnpm verify` with the toolchain environment before each commit, the last
  at f3937d7's tree: 973 tests passed, 1 skipped (Docker), 68 pages, 268
  browser tests.
- `pnpm lab` for each of the three labs fails every case against its starter.
- `stuck.c` and `use.c` need no root; `stuck.c` gave the same states and calls
  as `nobody`.
- `pnpm shots` and scratch captures of every figure at 390 and 1280 px in
  both themes, plus each page without JavaScript.
- Read all three lessons, labs, READMEs and VERIFICATION entries. Not checked:
  the owner's machine, `perf`, and a real (non-headless) browser.
