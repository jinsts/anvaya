---
title: Operating Systems & Runtime Internals, Chapter 4, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-02
auditedCommit: 51df0e3
scope: chapter os-files-io
standard: docs/SUBJECT_STANDARD.md
---

# Operating Systems & Runtime Internals: Chapter 4 audit

## Verdict

Chapter 4, "Files and I/O for services", meets the standard for an agent
draft. All four planned pages are drafted, each with an attempt lab of 9–10
hidden cases, figures computed from its model or recordings, evidence through
the shared native runner, and a verification record. Three of its recordings
are drift-checked artifacts whose every number the model reproduces
(`fds.c`, `ready.c`, `save.c`'s trace). No factual error or learner-blocking
gap was found. The gaps are an interactive figure the proposal planned and a
static one replaced, durability claims that rest on documentation because no
crash was performed, and evidence from a cloud VM. **P0 0, P1 0, P2 0, P3 4.**

## What is present

From `pnpm subject:report operating-systems-runtime-internals#os-files-io` at
51df0e3: one chapter, four lessons, no planned topics, no flags.

| Lesson           | Min | Obj |  IQ | Sources | Predict | Check-after | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ---------------- | --: | --: | --: | ------: | ------: | ----------: | ----: | ------------------: | ------------------: | --------: | -------: |
| file-descriptors |  20 |   3 |   4 |       5 |       1 |           3 |     2 |               1 (1) |               1 (1) |        10 |        0 |
| epoll            |  30 |   3 |   4 |       3 |       1 |           3 |     2 |               1 (1) |               1 (1) |         9 |        0 |
| io-uring         |  20 |   3 |   3 |       4 |       1 |           3 |     2 |               2 (2) |               1 (1) |         9 |        0 |
| fsync            |  25 |   3 |   4 |       5 |       2 |           4 |     2 |               2 (2) |               1 (1) |        10 |        0 |

Total 95 minutes, 38 hidden contract cases. Recordings: `fds-output.txt`,
`ready-output.txt` and `save-trace.txt` (drift-checked), `ring.json` and
`cost.json` (measurements). The epoll and fsync figure components are each
drawn twice, once in view and once behind a prediction.

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                                                                                                  |
| ----- | --- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | The proposal's units are covered: descriptors and open-file descriptions with dup, fork, exec and limits; blocking, non-blocking and level/edge readiness; io_uring's rings; write-back, fsync, directory fsync and atomic replacement. |
| C     | C2  | pass    | Socket semantics stay with networking and storage engines' WAL with databases, both named where relevant; this chapter owns readiness, completion and what fsync promises, as the proposal's table says.                                |
| C     | C3  | pass    | Each page's prerequisites come earlier; fsync builds on resident-memory (the page cache) and file-descriptors.                                                                                                                          |
| C     | C4  | pass    | 20–30 minutes, one mechanism per page.                                                                                                                                                                                                  |
| C     | C5  | pass    | Each concept has one home with links both ways (file-descriptors ↔ threads, epoll ↔ file-descriptors and io-uring, fsync ↔ resident-memory).                                                                                            |
| C     | C6  | partial | file-descriptors opens from `serve`'s descriptor 3, epoll from the server's connections, fsync from the server's config file; io_uring opens on reading files per request without naming the running programs (F4).                     |
| C     | C7  | pass    | The overview's competencies and topics name descriptors, readiness, io_uring and fsync, all taught; it lists no experiment for this chapter that was not run.                                                                           |
| C     | C8  | pass    | Path sections are the outline.                                                                                                                                                                                                          |
| L     | L1  | pass    | Three objectives each; existing tags and skills.                                                                                                                                                                                        |
| L     | L2  | pass    | 3–4 questions per page with assumptions.                                                                                                                                                                                                |
| L     | L3  | pass    | New analogies: a cloakroom ticket, a waiter's board, a print shop's order tray, a whiteboard copied into a notebook.                                                                                                                    |
| L     | L4  | pass    | Each mechanism section has a figure; models state their limits (file sizes ignored, ticks illustrative, no torn writes, no background write-back).                                                                                      |
| L     | L5  | pass    | Every page has at least one prediction before a disclosure.                                                                                                                                                                             |
| L     | L6  | pass    | The descriptor figure shows the state before any read so it does not answer the offset prediction; edge-triggered and shortcut figures sit behind their predictions.                                                                    |
| L     | L7  | pass    | Worked examples from drift-checked outputs and recordings, each checked against the model.                                                                                                                                              |
| L     | L8  | pass    | Common mistakes on every page (raising the descriptor limit, partial reads with edge triggering, assuming completion order, skipping the temporary file's fsync).                                                                       |
| L     | L9  | pass    | Every page has the tested-model disclosure and "The tests check …".                                                                                                                                                                     |
| L     | L10 | pass    | `01 /` is `pnpm lab`; `02 /` paper tasks carry no command.                                                                                                                                                                              |
| L     | L11 | pass    | One ConceptCheck with three explained options each.                                                                                                                                                                                     |
| L     | L12 | pass    | 4–5 recap points each.                                                                                                                                                                                                                  |
| L     | L13 | pass    | Links name what their targets teach; the build validated them.                                                                                                                                                                          |
| V     | V1  | pass    | Real figures of state on every page.                                                                                                                                                                                                    |
| V     | V2  | pass    | Every figure imports its values from `labs/` (report: all computed).                                                                                                                                                                    |
| V     | V3  | pass    | Captures at 390 and 1280 px in both themes; no overflow.                                                                                                                                                                                |
| V     | V4  | pass    | Axe scans pass; figures carry their values as text.                                                                                                                                                                                     |
| V     | V5  | pass    | No widget in this chapter; every page reads fully without JavaScript.                                                                                                                                                                   |
| V     | V6  | partial | The proposal planned a readiness-loop stepper for epoll; a static tick-by-tick timeline was used, judging four ticks too few for a stepper to show more (F1).                                                                           |
| V     | V7  | pass    | Illustrative byte counts and ticks are labelled.                                                                                                                                                                                        |
| V     | V8  | n/a     | No figure replaced.                                                                                                                                                                                                                     |
| E     | E1  | pass    | All code shown is imported from `labs/` with `?raw`.                                                                                                                                                                                    |
| E     | E2  | pass    | Every verified output is asserted.                                                                                                                                                                                                      |
| E     | E3  | pass    | Three drift-checked artifacts; io_uring is a measurement so a kernel that refuses io_uring cannot fail the drift check.                                                                                                                 |
| E     | E4  | pass    | Measurements carry full provenance and were recorded at idle; only `cost.json` is a timing, with ratio-only claims.                                                                                                                     |
| E     | E5  | pass    | Every recording names the cloud VM; the fsync cost names the virtual disk and claims only the ratio.                                                                                                                                    |
| E     | E6  | n/a     | No owner-only tool.                                                                                                                                                                                                                     |
| E     | E7  | pass    | No result without a recording; crash outcomes are presented as the model's guarantees, not observations (F2).                                                                                                                           |
| E     | E8  | pass    | Every citation an opened page under man7.org, OSTEP or docs.kernel.org; two unsourced claims were replaced while drafting (io_uring disabled on some systems, regular files always ready).                                              |
| E     | E9  | pass    | Hypotheses and limits labelled.                                                                                                                                                                                                         |
| E     | E10 | pass    | Earlier records were not rewritten; the threads lesson's wording was corrected with a record in the file-descriptors entry.                                                                                                             |
| P     | P1  | pass    | Four labs, folders match slugs.                                                                                                                                                                                                         |
| P     | P2  | pass    | 9–10 `unseen case` contracts each, refusals with `RangeError` or `TypeError`.                                                                                                                                                           |
| P     | P3  | pass    | `pnpm lab` fails every case in all four labs.                                                                                                                                                                                           |
| P     | P4  | pass    | A Python implementation per lab agreed with every hidden case; the models reproduce every recorded number they correspond to.                                                                                                           |
| P     | P5  | pass    | Card answers differ from hidden cases; two hand answers that were wrong were caught by their tests.                                                                                                                                     |
| P     | P6  | pass    | Each README is titled "Independent practice" with contract, command and provenance.                                                                                                                                                     |
| P     | P7  | pass    | No problem linked; none in the registered bank fits these pages, and the proposal named none.                                                                                                                                           |
| W     | W1  | pass    | Drafts only.                                                                                                                                                                                                                            |
| W     | W2  | pass    | Every page was planned in the approved planning change.                                                                                                                                                                                 |
| W     | W3  | pass    | One lesson per commit (78eb2dd, b058e73, e63eef3, 51df0e3).                                                                                                                                                                             |
| W     | W4  | pass    | Lab, model and recording before figures and prose.                                                                                                                                                                                      |
| W     | W5  | pass    | Full `pnpm verify` before every commit; screenshots reviewed.                                                                                                                                                                           |
| W     | W6  | pass    | One dated VERIFICATION entry per change.                                                                                                                                                                                                |
| W     | W7  | pass    | Conventional commits with bodies.                                                                                                                                                                                                       |
| W     | W8  | pass    | Owner items listed in every record.                                                                                                                                                                                                     |
| W     | W9  | pass    | Path entries, cross-links and the catalog sidebar list updated.                                                                                                                                                                         |
| W     | W10 | pass    | Pushes only to this session's branches.                                                                                                                                                                                                 |

## Findings

### F1 · P3. No stepper for the readiness loop (V6, proposal)

The proposal planned a readiness-loop stepper for epoll. The page shows the
same four ticks as a static timeline, in view for level-triggered and behind
the prediction for both modes. A stepper would add a prediction per tick; it
is a judgment call listed for the owner.

### F2 · P3. Crash outcomes are not observed (E7)

No crash was performed: the fsync page's outcomes come from the tested model,
built on fsync(2), rename(2) and OSTEP, and the page says the model reports
what a program can count on. A fault-injection test (for example with a
device-mapper target that drops unflushed writes) would need root and a block
device, which this container does not offer; it could be an owner-run
experiment.

### F3 · P3. Completion order recorded in order only (E5)

`ring.c`'s five quick reads completed in submission order. The lesson says
that is not promised and teaches out-of-order completion from the model; a
recording with reads of different latency (for example from an uncached file
and a cached one) would show it on real hardware.

### F4 · P3. The running thread is thinner in io_uring (C6)

The io_uring page opens on a server reading files per request without tying
them to `serve` or the workers. One sentence would connect it.

## Factual errors

None found.

## Report flags that are not findings

The report raised no flags.

## Standard feedback

None new.

## Recommended sequence

1. Owner review of the four drafts, attempting each lab first.
2. Owner-run recordings on WSL2, especially `ring.json` (whether io_uring is
   enabled there) and `cost.json` (fsync on the owner's disk).
3. F1, F3 and F4 as enhance-lesson changes if wanted; F2 as an optional
   owner-run experiment.

## Verification performed

- `pnpm subject:report operating-systems-runtime-internals#os-files-io` at
  51df0e3: four lessons, no flags.
- `pnpm verify` with the toolchain environment before each commit, the last
  at 51df0e3's tree: 866 tests passed, 1 skipped (Docker), 61 pages, 240
  browser tests.
- `pnpm lab` for each of the four labs fails every case against its starter.
- `pnpm shots` and scratch captures of every figure at 390 and 1280 px in
  both themes, plus each page without JavaScript.
- Read all four lessons, labs, READMEs and VERIFICATION entries. Not checked:
  the owner's machine, Docker, a real crash, and a real (non-headless)
  browser.
