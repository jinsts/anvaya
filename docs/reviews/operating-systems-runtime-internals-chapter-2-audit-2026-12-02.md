---
title: Operating Systems & Runtime Internals, Chapter 2, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-02
auditedCommit: d9b10a4
scope: chapter os-memory
standard: docs/SUBJECT_STANDARD.md
---

# Operating Systems & Runtime Internals: Chapter 2 audit

## Verdict

Chapter 2, "Memory", meets the standard for an agent draft. All four planned
pages are drafted, each with an attempt lab of 9–11 hidden cases, figures
computed from its model or recordings, evidence recorded through the shared
native runner, and a verification record. In three of the four pages the
kernel's own counters equal the model's numbers exactly (page-table memory,
fault counts, RSS and PSS), which makes these recordings unusually strong
cross-checks. No factual error or learner-blocking gap was found. The
weaknesses are a running thread that loosens on the last page, a planned lab
case (coalescing) the allocator model does not have, and evidence from a
cloud VM rather than the owner's WSL2 machine. **P0 0, P1 0, P2 0, P3 4.**

## What is present

From `pnpm subject:report operating-systems-runtime-internals#os-memory` at
d9b10a4: one chapter, four lessons, no planned topics, no flags.

| Lesson          | Min | Obj |  IQ | Sources | Predict | Check-after | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| --------------- | --: | --: | --: | ------: | ------: | ----------: | ----: | ------------------: | ------------------: | --------: | -------: |
| page-tables     |  25 |   3 |   4 |       9 |       2 |           4 |     2 |               4 (4) |               1 (1) |        10 |        0 |
| page-faults     |  25 |   3 |   4 |      11 |       2 |           4 |     2 |               3 (3) |               1 (1) |        11 |        0 |
| resident-memory |  25 |   3 |   4 |       6 |       2 |           4 |     2 |               3 (3) |               1 (1) |         9 |        0 |
| allocators      |  25 |   3 |   4 |       5 |       2 |           4 |     2 |               4 (4) |               1 (1) |        10 |        0 |

Total 100 minutes, 40 hidden contract cases, two interactive steppers
(`PageWalkStepper`, `HeapStepper`), each with a static table behind a "Check
after stepping" disclosure, and six recordings: `tables.json`, `faults.json`,
`overcommit.json`, `rss.json`, `cache.json` and `heap.json`.

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                                                                                                                                    |
| ----- | --- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | The proposal's Chapter 2 units are covered: the four-level walk and sparse tables, minor and major faults, copy-on-write and overcommit, RSS, PSS and the page cache, size classes and retention. Each proposal interview theme appears as an interview question.         |
| C     | C2  | pass    | The TLB and its cost stay with architecture (linked from page-tables); fragmentation's definitions stay with stack-and-heap (linked from allocators); `fsync` and memory limits are deferred to named later chapters.                                                     |
| C     | C3  | pass    | Each lesson's prerequisites come earlier in the path: page-tables needs architecture's translation lesson and context-switches; each later page needs the one before it.                                                                                                  |
| C     | C4  | pass    | 25 minutes each, one mechanism per page.                                                                                                                                                                                                                                  |
| C     | C5  | pass    | The walk is taught only in page-tables, faults only in page-faults, RSS and PSS only in resident-memory; the others give a sentence and a link, in both directions.                                                                                                       |
| C     | C6  | partial | page-tables opens from `serve`, page-faults and resident-memory from the launcher and its workers, but allocators opens on an unnamed service (F1).                                                                                                                       |
| C     | C7  | pass    | The overview's memory experiment named `mmap` and `vmstat`, which no lesson used; this audit's change aligns it with what was recorded (`getrusage` through a fork, a file read into the page cache in `/proc/meminfo`).                                                  |
| C     | C8  | pass    | Path sections are the outline.                                                                                                                                                                                                                                            |
| L     | L1  | pass    | Three objectives each; existing tags and skills; `status: draft`, `drafter: agent`.                                                                                                                                                                                       |
| L     | L2  | pass    | Four questions per lesson, each stating its assumptions; follow-ups where an interviewer would push.                                                                                                                                                                      |
| L     | L3  | pass    | Four new analogies: a library catalogue, a recipe binder photocopied on first scribble, a shared flat's bill, a car park renting floors. The page-tables analogy was changed from a company desk in d9b10a4 to avoid Chapter 1's desks.                                   |
| L     | L4  | pass    | Each mechanism section has its figure; each model states what it leaves out (TLB, fault-around, per-thread caches).                                                                                                                                                       |
| L     | L5  | pass    | Two predictions per lesson, each followed by a disclosure or a stepper (report: no ungated predictions).                                                                                                                                                                  |
| L     | L6  | pass    | Recorded figures sit in "Check after predicting" disclosures; steppers show results only after stepping (the page-walk stepper was changed to show all four levels, so a walk's length no longer hints at its end); card 01's worked cases differ from every hidden case. |
| L     | L7  | pass    | Worked examples come from recordings (`tables.json`, `faults.json`, `rss.json`, `heap.json`) and the tested models.                                                                                                                                                       |
| L     | L8  | pass    | Each lesson names a common mistake (VSZ read as memory, minor faults read as a problem, RSS summed, a plateau called a leak) and states its model's limits beside the figure.                                                                                             |
| L     | L9  | pass    | Every lesson has the tested-model disclosure followed by "The tests check …".                                                                                                                                                                                             |
| L     | L10 | pass    | `01 /` is the attempt lab with `pnpm lab`; `02 /` paper tasks carry no command.                                                                                                                                                                                           |
| L     | L11 | pass    | One ConceptCheck with three explained options each.                                                                                                                                                                                                                       |
| L     | L12 | pass    | 4–5 recap points each.                                                                                                                                                                                                                                                    |
| L     | L13 | pass    | Links name what their targets teach; the build validated every link.                                                                                                                                                                                                      |
| V     | V1  | pass    | 3–4 figures per lesson, each of real state; allocators gained a visible size-class figure when its first gate found none outside a disclosure.                                                                                                                            |
| V     | V2  | pass    | Every figure imports its values from `labs/` (report: all figures computed).                                                                                                                                                                                              |
| V     | V3  | pass    | `pnpm shots` and scratch captures at 390 and 1280 px in both themes for every figure and stepper state; no overflow. Tables that wrapped badly on phones were rebuilt as lists or given scrolling regions.                                                                |
| V     | V4  | pass    | Axe scans pass in the browser suite; steppers use native controls and `role="status"`; bars carry their numbers as text.                                                                                                                                                  |
| V     | V5  | pass    | Both steppers have static tables; every page is captured without JavaScript.                                                                                                                                                                                              |
| V     | V6  | pass    | Both steppers are manual and ask for a prediction; keyboard tests in `tests/e2e/operating-systems.spec.ts`, component tests in `tests/unit/`.                                                                                                                             |
| V     | V7  | pass    | The page-walk address space, the launcher-and-workers pages and the allocator's rules are labelled illustrative or "chosen for teaching".                                                                                                                                 |
| V     | V8  | n/a     | No figure was replaced.                                                                                                                                                                                                                                                   |
| E     | E1  | pass    | All code shown is imported from `labs/` with `?raw`.                                                                                                                                                                                                                      |
| E     | E2  | pass    | Every verified output is asserted (report).                                                                                                                                                                                                                               |
| E     | E3  | pass    | The chapter's programs are recorded through the shared runner; they are measurements, because their counts depend on the kernel and C library, not deterministic artifacts.                                                                                               |
| E     | E4  | pass    | Every recording stores date, compiler, kernel, CPU, VM, root and command; the programs read counters and time nothing, so the timing parts of E4 do not arise. Each program checks the bytes it reads back. Recordings were made after the load average fell below 0.5.   |
| E     | E5  | pass    | Every recorded figure and paragraph names the cloud VM and says it is not the owner's WSL2 machine.                                                                                                                                                                       |
| E     | E6  | n/a     | No owner-only tool is used in this chapter.                                                                                                                                                                                                                               |
| E     | E7  | pass    | Results come from committed recordings; the ConceptChecks' scenarios are described, not claimed as measured.                                                                                                                                                              |
| E     | E8  | pass    | Every citation is a page under a registered source (OSTEP, docs.kernel.org, man7.org) that the verification records list as opened; two allocator names without an opened source were removed.                                                                            |
| E     | E9  | pass    | Hypotheses are labelled (why glibc returned nothing until the trim) and listed for the owner in each record.                                                                                                                                                              |
| E     | E10 | pass    | The page-tables record was left as written; the analogy change has its own entry.                                                                                                                                                                                         |
| P     | P1  | pass    | Four labs, folders match slugs, all files present.                                                                                                                                                                                                                        |
| P     | P2  | partial | 9–11 `unseen case` contracts each, with refusals expecting `RangeError` or `TypeError`; the allocator lab has no coalescing case, which the proposal listed (F2).                                                                                                         |
| P     | P3  | pass    | `pnpm lab` fails every case in all four labs (run before each commit).                                                                                                                                                                                                    |
| P     | P4  | pass    | Independent checks: the kernel's own counters equal the models' numbers (VmPTE, getrusage, smaps), and a Python implementation written from each contract's wording agreed with every hidden case.                                                                        |
| P     | P5  | pass    | READMEs and lessons give the contract and one worked case, not the hidden values.                                                                                                                                                                                         |
| P     | P6  | pass    | Each README is titled "Independent practice" with contract, command and provenance.                                                                                                                                                                                       |
| P     | P7  | pass    | No problem is linked; none in the registered bank fits these pages.                                                                                                                                                                                                       |
| W     | W1  | pass    | Drafts only.                                                                                                                                                                                                                                                              |
| W     | W2  | pass    | Every page was planned in the approved planning change.                                                                                                                                                                                                                   |
| W     | W3  | pass    | One lesson per commit (647b5ac, bea79a7, c43e624, 1bdd769), and the analogy fix alone (d9b10a4).                                                                                                                                                                          |
| W     | W4  | pass    | Each record describes the lab, model and recording before figures and prose.                                                                                                                                                                                              |
| W     | W5  | pass    | Full `pnpm verify` with the toolchain environment before every commit; screenshots reviewed.                                                                                                                                                                              |
| W     | W6  | pass    | One dated VERIFICATION entry per change.                                                                                                                                                                                                                                  |
| W     | W7  | pass    | Conventional commits with bodies.                                                                                                                                                                                                                                         |
| W     | W8  | pass    | Owner items listed in every record.                                                                                                                                                                                                                                       |
| W     | W9  | pass    | Path entries, cross-links in both directions, the catalog sidebar list and two search tests were updated with the lessons; this change aligns the overview.                                                                                                               |
| W     | W10 | pass    | Pushes only to the session branch, as the owner authorized.                                                                                                                                                                                                               |

## Findings

### F1 · P3. The running thread loosens on the allocators page (C6)

[Allocators](../../src/content/lessons/operating-systems-runtime-internals/allocators.mdx#L82)
opens on "a service" after a burst, not on `serve` or the launcher's workers
that carry the other three pages. Smallest fix: frame the burst as the
launcher's workers building request objects, so the retained memory is the
workers' RSS from the resident-memory page. enhance-lesson.

### F2 · P3. The allocator lab has no coalescing case (P2, proposal)

The proposal's lab plan for allocators named "reuse, coalescing and
exhaustion". The size-class model reuses and exhausts but never coalesces,
because segregated size classes have nothing to merge; the lesson says real
heaps merge neighbouring free blocks. The judgment call is listed for the
owner. If coalescing should be practised, a second lab card with a first-fit
free list would cover it; this is a planning question, not a defect.

### F3 · P3. A file-page detail rests on an exploratory run (E9)

The page-faults model assumes that fork does not copy a parent's file-page
entries, so a child faults them in again; an exploratory run showed this
(a child took minor faults reading cached pages its parent had mapped), but it
is not in the committed recording or a cited page. The record lists it for the
owner. Smallest fix: add a child file read to `faults.c` and the model's
recorded steps.

### F4 · P3. Owner-machine recordings are still to do (E5)

Every recording comes from the cloud VM, and each figure says so. WSL2's
kernel may differ in transparent huge pages, overcommit settings and its C
library. Rerun `node labs/operating-systems-runtime-internals/native/registry.ts
--record-measurements --only <lesson>` there with `ANVAYA_ENVIRONMENT` set,
and compare; the tests will say whether each stated relationship still holds.

## Factual errors

None found. Claims were checked against the cited pages opened for each
lesson (listed in each VERIFICATION entry), the recorded artifacts, and the lab
tests that assert the relationships the prose states.

## Report flags that are not findings

The report raised no flags.

## Standard feedback

None new. Chapter 1's E4 feedback (accept an asserted result in place of a
checksum) applies again: these programs read counters, check the bytes they
read back and time nothing.

## Recommended sequence

1. Owner review of the four drafts, attempting each lab first.
2. Owner-run recordings on WSL2 (F4).
3. F1 and F3 as small enhance-lesson changes; decide F2.

## Verification performed

- `pnpm subject:report operating-systems-runtime-internals#os-memory` at
  d9b10a4: four lessons, no flags.
- `pnpm verify` with the toolchain environment before each commit, the last at
  d9b10a4's tree: 709 tests passed, 1 skipped (Docker), 52 pages, 200 browser
  tests.
- `pnpm lab` for each of the four labs fails every case against its starter.
- `pnpm shots` and scratch captures of every figure and stepper state at 390
  and 1280 px in both themes, plus each page without JavaScript.
- Read all four lessons, labs, READMEs and VERIFICATION entries for this
  audit. Not checked: the owner's machine, Docker, and a real (non-headless)
  browser.
