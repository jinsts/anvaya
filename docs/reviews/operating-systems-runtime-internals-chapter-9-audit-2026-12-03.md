---
title: Operating Systems & Runtime Internals, Chapter 9, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-03
auditedCommit: e61cfaf
scope: chapter os-jvm
standard: docs/SUBJECT_STANDARD.md
---

# Operating Systems & Runtime Internals: Chapter 9 audit

## Verdict

Chapter 9, "The JVM", meets the standard for an agent draft. All four
planned pages are drafted, each with an attempt lab of nine hidden cases,
figures computed from its model or recordings, JVM evidence through the
shared runner (a drift-checked `javap` listing and five recordings through a
new `java` measurement kind), and a verification record. The G1 and ZGC pages
record the same program, the first piece of the proposal's `work` service.
No factual error or learner-blocking gap was found. **P0 0, P1 0, P2 0,
P3 4.**

## What is present

From `pnpm subject:report operating-systems-runtime-internals#os-jvm` at
e61cfaf: one chapter, four lessons, no planned topics, no flags.

| Lesson        | Min | Obj |  IQ | Sources | Predict | Check-after | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ------------- | --: | --: | --: | ------: | ------: | ----------: | ----: | ------------------: | ------------------: | --------: | -------: |
| jvm-execution |  25 |   3 |   3 |       4 |       1 |           3 |     2 |               2 (2) |               1 (1) |         9 |        0 |
| jvm-g1        |  30 |   3 |   3 |       2 |       1 |           3 |     2 |               2 (2) |               1 (1) |         9 |        0 |
| jvm-zgc       |  25 |   3 |   3 |       3 |       1 |           3 |     2 |               2 (2) |               1 (1) |         9 |        0 |
| jvm-threads   |  30 |   3 |   3 |       2 |       1 |           3 |     2 |               2 (2) |               1 (1) |         9 |        0 |

Total 110 minutes, 36 hidden contract cases. Evidence: `hot-javap.txt`
(drift-checked), `hot-jit.json` and `hot-interpreted.json`, `work-g1.json`
and `work-zgc.json` (the same `Work.java`), and `threads.json` (timings and a
`jcmd` JSON thread dump).

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                     |
| ----- | --- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | The proposal's units are covered: bytecode and JIT tiers; G1's phases and logs; generational ZGC and its cost; carriers, pinning and thread dumps.         |
| C     | C2  | pass    | Collector theory stays with gc-designs and concurrency models with concurrency-models; each is linked.                                                     |
| C     | C3  | pass    | Prerequisites come earlier, including architecture's compilation-and-execution.                                                                            |
| C     | C4  | pass    | 25–30 minutes each.                                                                                                                                        |
| C     | C5  | pass    | Links both ways: flame-graphs ↔ jvm-execution, gc-designs ↔ jvm-g1, jvm-g1 ↔ jvm-zgc, concurrency-models and deadlock ↔ jvm-threads.                       |
| C     | C6  | pass    | `Work.java`, the `work` service's request handling, runs under both collectors; the other pages open from `work`'s Java version.                           |
| C     | C7  | pass    | The overview's experiment "compare pause behaviour under G1 and ZGC" is run and compared.                                                                  |
| C     | C8  | pass    | Path section equals the outline; nothing left planned.                                                                                                     |
| L     | L1  | pass    | Three objectives each; registered tags and skills.                                                                                                         |
| L     | L2  | pass    | Three questions per page with assumptions.                                                                                                                 |
| L     | L3  | pass    | New analogies: a barista, a restaurant kitchen, a road crew, a ferry (one replaced because page-tables uses a library).                                    |
| L     | L4  | pass    | Every mechanism has a figure; models state their limits (illustrative thresholds, compensating carriers left out).                                         |
| L     | L5  | pass    | Predictions before every disclosure.                                                                                                                       |
| L     | L6  | pass    | One flag (a list between a prediction and its disclosure) fixed while drafting.                                                                            |
| L     | L7  | pass    | Worked examples from recordings, each run through the model.                                                                                               |
| L     | L8  | pass    | Common mistakes: benchmarking cold code, tuning before reading the log, ZGC for throughput, `synchronized` around blocking calls, pooling virtual threads. |
| L     | L9  | pass    | Tested-model disclosure and "The tests check …" on every page.                                                                                             |
| L     | L10 | pass    | `01 /` is `pnpm lab`; `02 /` paper tasks carry no command.                                                                                                 |
| L     | L11 | pass    | One ConceptCheck with three explained options each.                                                                                                        |
| L     | L12 | pass    | Four recap points each.                                                                                                                                    |
| L     | L13 | pass    | Link text names what the target teaches; the build validated every link.                                                                                   |
| V     | V1  | pass    | Real figures of state on every page.                                                                                                                       |
| V     | V2  | pass    | Every figure imports its values from `labs/`.                                                                                                              |
| V     | V3  | pass    | Captures at 390 and 1280 px in both themes; no overflow.                                                                                                   |
| V     | V4  | pass    | Axe scans pass; charts give their values as text.                                                                                                          |
| V     | V5  | pass    | No widget; every page reads fully without JavaScript.                                                                                                      |
| V     | V6  | pass    | The proposal planned no widget for this chapter.                                                                                                           |
| V     | V7  | pass    | Illustrative values labelled.                                                                                                                              |
| V     | V8  | n/a     | No figure replaced.                                                                                                                                        |
| E     | E1  | pass    | Code shown is imported from `labs/` with `?raw`, including the drift-checked `javap` listing.                                                              |
| E     | E2  | pass    | Every verified output is asserted.                                                                                                                         |
| E     | E3  | pass    | The deterministic listing is drift-checked; JIT, GC and thread timings are measurements with asserted relationships.                                       |
| E     | E4  | pass    | Full provenance, recorded at idle; the runner removes `JAVA_TOOL_OPTIONS`, `_JAVA_OPTIONS` and `JDK_JAVA_OPTIONS`.                                         |
| E     | E5  | pass    | Every recording names the cloud VM and JDK.                                                                                                                |
| E     | E6  | n/a     | No owner-only tool.                                                                                                                                        |
| E     | E7  | partial | The JIT run shows a later spike and drop that `score`'s compile log does not explain; the page says so (F1).                                               |
| E     | E8  | partial | Every citation an opened page; the JDK 21 ZGC guide page now redirects elsewhere and is not cited (F2).                                                    |
| E     | E9  | pass    | Hypotheses and illustrative values labelled.                                                                                                               |
| E     | E10 | pass    | Earlier records untouched; earlier lessons gained links only.                                                                                              |
| P     | P1  | pass    | Four labs, folders match slugs.                                                                                                                            |
| P     | P2  | pass    | Nine `unseen case` contracts each, refusals with `RangeError`.                                                                                             |
| P     | P3  | pass    | `pnpm lab` fails every case in all four labs.                                                                                                              |
| P     | P4  | pass    | A Python implementation per lab agreed with every hidden case; the G1 and ZGC parsers also read the real logs.                                             |
| P     | P5  | pass    | Card answers differ from hidden cases and are asserted; one hand walkthrough was corrected to the model's.                                                 |
| P     | P6  | pass    | Each README is "Independent practice" with contract, command and provenance.                                                                               |
| P     | P7  | pass    | No problem linked; none in the registered bank applies.                                                                                                    |
| W     | W1  | pass    | Drafts only.                                                                                                                                               |
| W     | W2  | pass    | Every page was planned in the approved planning change.                                                                                                    |
| W     | W3  | pass    | One lesson per commit (3d1676f, 26e548c, f72ea4f, e61cfaf).                                                                                                |
| W     | W4  | pass    | Program, evidence and model before figures and prose.                                                                                                      |
| W     | W5  | pass    | Full `pnpm verify` before every commit; screenshots reviewed.                                                                                              |
| W     | W6  | pass    | One dated VERIFICATION entry per change.                                                                                                                   |
| W     | W7  | pass    | Conventional commits with bodies.                                                                                                                          |
| W     | W8  | pass    | Owner items listed in every record.                                                                                                                        |
| W     | W9  | pass    | Path entries, cross-links and the catalog sidebar list updated.                                                                                            |
| W     | W10 | pass    | Pushes only to this session's branches; no root needed.                                                                                                    |

## Findings

### F1 · P3. Unexplained steps in the JIT run (E7)

`hot-jit.json` has one later batch as slow as the first and a second drop
near batch 24 that `Hot::score`'s compile events do not explain. The page
claims only what the log supports. Logging all compilations, or using JFR,
would show what else the JIT did.

### F2 · P3. The ZGC guide page is not cited (E8)

The JDK 21 tuning guide's ZGC chapter redirected to another release when
opened, so the ZGC page cites JEP 439 and the guide's available-collectors
page. A stable ZGC documentation page, opened and registered, would add
detail on tuning.

### F3 · P3. Small heaps exaggerate collector activity (E5)

Both collectors ran in a 64 MB heap so cycles happen within seconds; real
services use far larger heaps, where G1's pauses grow and ZGC works less
often. The pages say the heap was chosen small on purpose and claim only the
comparisons.

### F4 · P3. The runner gained a `java` measurement kind (W, platform)

Like Chapter 6's `node` kind, it is small and unit-tested with the real JDK,
but changes a platform file the owner reviews.

## Factual errors

None found.

## Report flags that are not findings

None at e61cfaf.

## Standard feedback

None new.

## Recommended sequence

1. Owner review of the four drafts, attempting each lab first.
2. Review the `java` measurement kind (F4).
3. F1–F3 as enhance-lesson changes if wanted.

## Verification performed

- `pnpm subject:report operating-systems-runtime-internals#os-jvm` at e61cfaf:
  four lessons, no flags.
- `pnpm verify` with the toolchain environment before each commit, the last
  at e61cfaf's tree: 1,107 tests passed, 1 skipped (Docker), 77 pages, 306
  browser tests.
- `pnpm lab` for each of the four labs fails every case against its starter.
- `pnpm shots` and scratch captures of every figure at 390 and 1280 px in
  both themes, plus each page without JavaScript.
- Read all four lessons, labs, READMEs and VERIFICATION entries. Not checked:
  the owner's machine, heaps larger than 64 MB, and a real (non-headless)
  browser.
