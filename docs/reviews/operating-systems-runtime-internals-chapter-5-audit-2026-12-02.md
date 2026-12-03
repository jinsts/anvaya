---
title: Operating Systems & Runtime Internals, Chapter 5, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-02
auditedCommit: 221207e
scope: chapter os-containers
standard: docs/SUBJECT_STANDARD.md
---

# Operating Systems & Runtime Internals: Chapter 5 audit

## Verdict

Chapter 5, "Containers and process control", meets the standard for an agent
draft. All four planned pages are drafted, each with an attempt lab of nine
hidden cases, figures computed from its model or recording, a recording
through the shared native runner, an owner-run Docker script with a tested
refusal, and a verification record. Every recorded relationship the pages
state is asserted against the recording, and two recordings (namespaces,
signals) match the model line for line. No factual error or learner-blocking
gap was found. The gaps are that the proposal's Docker evidence waits on the
owner's machine, the recordings use cgroup v1 while the pages teach v2's files
too, and Docker behaviour is stated as an assumption until the owner's
scripts run. **P0 0, P1 0, P2 0, P3 4.**

## What is present

From `pnpm subject:report operating-systems-runtime-internals#os-containers`
at 221207e: one chapter, four lessons, no planned topics, no flags.

| Lesson        | Min | Obj |  IQ | Sources | Predict | Check-after | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ------------- | --: | --: | --: | ------: | ------: | ----------: | ----: | ------------------: | ------------------: | --------: | -------: |
| namespaces    |  25 |   3 |   3 |       5 |       2 |           4 |     2 |               2 (2) |               1 (1) |         9 |        0 |
| cgroups-cpu   |  25 |   3 |   3 |       3 |       2 |           4 |     2 |               2 (2) |               1 (1) |         9 |        0 |
| memory-limits |  25 |   3 |   3 |       4 |       2 |           4 |     2 |               2 (2) |               1 (1) |         9 |        0 |
| signals       |  25 |   3 |   4 |       5 |       2 |           4 |     2 |               3 (3) |               1 (1) |         9 |        0 |

Total 100 minutes, 36 hidden contract cases. Recordings (all measurements, so
a kernel or user that refuses prints "unavailable" instead of failing the
gate): `ns.json` and `stop.json` without root through user namespaces;
`throttle.json` and `oom.json` as root, which making a cgroup needs. Owner-run
scripts: `docker-view.sh`, `docker-cpus.sh`, `docker-oom.sh`,
`docker-stop.sh`, each refusing with exit 2 when Docker is missing, which the
tests check.

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                                                                           |
| ----- | --- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | The proposal's units are covered: PID, UTS, mount, network and user namespaces; CPU quota, period and throttling; memory.max, memory.high, reclaim and the OOM killer; dispositions, pipes and SIGTERM in PID 1. |
| C     | C2  | pass    | Process creation and reaping stay with processes, the page cache with resident-memory, weights with scheduling; each is linked rather than retaught.                                                             |
| C     | C3  | pass    | Prerequisites come earlier (processes, file-descriptors, scheduling, resident-memory, page-faults, namespaces).                                                                                                  |
| C     | C4  | pass    | 25 minutes each, one mechanism per page.                                                                                                                                                                         |
| C     | C5  | pass    | Links both ways: processes ↔ namespaces and signals, scheduling ↔ cgroups-cpu, page-faults and resident-memory ↔ memory-limits, file-descriptors ↔ signals.                                                      |
| C     | C6  | pass    | Every page opens from `serve` in a container: what `ps` shows, a latency tail under a CPU limit, restarts with status 137, slow deploys.                                                                         |
| C     | C7  | pass    | The overview's container experiment now says what was run (cgroups and a PID namespace, not a container runtime).                                                                                                |
| C     | C8  | pass    | Path section equals the outline; nothing left planned.                                                                                                                                                           |
| L     | L1  | pass    | Three objectives each; registered tags and skills (one unregistered skill was caught by the build and replaced).                                                                                                 |
| L     | L2  | pass    | 3–4 questions per page with assumptions stated.                                                                                                                                                                  |
| L     | L3  | pass    | New analogies: one-way glass, a data allowance, a desk of books and notes, a fire alarm.                                                                                                                         |
| L     | L4  | pass    | Each mechanism has a figure; models state what they leave out (slices and period alignment, dirty pages and kernel memory, stop/continue and pending signals).                                                   |
| L     | L5  | pass    | Two predictions per page, each before a disclosure.                                                                                                                                                              |
| L     | L6  | pass    | Visible figures show only the setup (unnumbered boxes, one thread's periods, the first four steps, the signal table); answers sit behind predictions.                                                            |
| L     | L7  | pass    | Worked examples from recordings, each compared with the model.                                                                                                                                                   |
| L     | L8  | pass    | Common mistakes: containers as a VM-strength boundary, limits sized from averages, cache read as risk, a shell as PID 1.                                                                                         |
| L     | L9  | pass    | Tested-model disclosure and "The tests check …" on every page.                                                                                                                                                   |
| L     | L10 | pass    | `01 /` is `pnpm lab`; `02 /` paper tasks carry no command.                                                                                                                                                       |
| L     | L11 | pass    | One ConceptCheck with three explained options each.                                                                                                                                                              |
| L     | L12 | pass    | 4–5 recap points each.                                                                                                                                                                                           |
| L     | L13 | pass    | Link text names what the target teaches; the build validated every link.                                                                                                                                         |
| V     | V1  | pass    | Real figures of state on every page.                                                                                                                                                                             |
| V     | V2  | pass    | Every figure imports its values from `labs/` (report: all computed).                                                                                                                                             |
| V     | V3  | pass    | Captures at 390 and 1280 px in both themes; two figures fixed for 390 px and dark-theme contrast while drafting.                                                                                                 |
| V     | V4  | pass    | Axe scans pass; figures carry values as text.                                                                                                                                                                    |
| V     | V5  | pass    | No widget; every page reads fully without JavaScript.                                                                                                                                                            |
| V     | V6  | pass    | The proposal planned no widget for this chapter.                                                                                                                                                                 |
| V     | V7  | pass    | Hypothetical services in paper tasks are labelled as such.                                                                                                                                                       |
| V     | V8  | n/a     | No figure replaced.                                                                                                                                                                                              |
| E     | E1  | pass    | All code shown is imported from `labs/` with `?raw`.                                                                                                                                                             |
| E     | E2  | pass    | Every verified output is asserted.                                                                                                                                                                               |
| E     | E3  | pass    | Recordings are measurements with refusal paths, because their results depend on kernel policy and privilege; their relationships are asserted.                                                                   |
| E     | E4  | pass    | Full provenance; recorded at idle; the only timings (`throttle.json`) are claimed as comparisons.                                                                                                                |
| E     | E5  | partial | Every recording names the cloud VM; all use its cgroup v1 hierarchy, while the owner's machine and Docker may use v2 (F2).                                                                                       |
| E     | E6  | partial | Docker evidence is owner-run and not yet recorded; the pages show none of its output (F1).                                                                                                                       |
| E     | E7  | pass    | No result without a recording; v2-only behaviour (memory.high throttling) is presented from the documentation and the model.                                                                                     |
| E     | E8  | pass    | Every citation an opened page on man7.org or docs.kernel.org; unsourced Docker claims were reworded as assumptions while drafting (F3).                                                                          |
| E     | E9  | pass    | Hypotheses and limits labelled.                                                                                                                                                                                  |
| E     | E10 | pass    | Earlier records untouched; earlier lessons gained links only.                                                                                                                                                    |
| P     | P1  | pass    | Four labs, folders match slugs.                                                                                                                                                                                  |
| P     | P2  | pass    | Nine `unseen case` contracts each, refusals with `RangeError`.                                                                                                                                                   |
| P     | P3  | pass    | `pnpm lab` fails every case in all four labs.                                                                                                                                                                    |
| P     | P4  | pass    | A Python implementation per lab agreed with every hidden case.                                                                                                                                                   |
| P     | P5  | pass    | Card answers differ from hidden cases and are asserted in model tests.                                                                                                                                           |
| P     | P6  | pass    | Each README is "Independent practice" with contract, command and provenance.                                                                                                                                     |
| P     | P7  | pass    | No problem linked; none in the registered bank applies, and the proposal named none.                                                                                                                             |
| W     | W1  | pass    | Drafts only.                                                                                                                                                                                                     |
| W     | W2  | pass    | Every page was planned in the approved planning change.                                                                                                                                                          |
| W     | W3  | pass    | One lesson per commit (4346730, 905ddca, b043bda, 221207e).                                                                                                                                                      |
| W     | W4  | pass    | Program, recording and model before figures and prose.                                                                                                                                                           |
| W     | W5  | pass    | Full `pnpm verify` before every commit; screenshots reviewed.                                                                                                                                                    |
| W     | W6  | pass    | One dated VERIFICATION entry per change.                                                                                                                                                                         |
| W     | W7  | pass    | Conventional commits with bodies.                                                                                                                                                                                |
| W     | W8  | pass    | Owner items listed in every record.                                                                                                                                                                              |
| W     | W9  | pass    | Path entries, cross-links and the catalog sidebar list updated.                                                                                                                                                  |
| W     | W10 | pass    | Pushes only to this session's branches; root used only where a cgroup had to be made, with the reason in each record.                                                                                            |

## Findings

### F1 · P3. Docker evidence awaits the owner (E6, proposal)

The proposal planned recordings from `docker run`, `docker run --cpus`, an
OOM-killed container and `docker stop`. This container has a Docker client but
no daemon, so each page records the same mechanism directly (namespaces and
cgroups made by a small C program) and ships an owner-run script. Running
`docker-view.sh`, `docker-cpus.sh`, `docker-oom.sh` and `docker-stop.sh` on the
owner's machine would add the runtime's view; the pages say no output is shown
until then.

### F2 · P3. Recordings use cgroup v1 (E5)

This container mounts the `cpu` and `memory` controllers on cgroup v1, so the
recordings read `cpu.cfs_quota_us`, `memory.limit_in_bytes` and v1's
counters. The pages teach v2's `cpu.max`, `memory.max`, `memory.high` and
`memory.events` from the kernel's documentation and say which interface was
recorded. `memory.high` throttling was not observed. A v2 recording, on the
owner's machine or through `docker-cpus.sh` and `docker-oom.sh`, would close
this.

### F3 · P3. Docker behaviour stated as assumptions (E8)

No registered source documents Docker: how `--cpus` maps to a quota, that
`docker stop` sends SIGTERM then SIGKILL after ten seconds, or how Docker
reports an OOM kill. The pages state these as assumptions to be checked by the
owner-run scripts. Registering Docker's documentation as a source, or
recording the scripts, would let the pages state them plainly.

### F4 · P3. Two recordings need root (W10, owner's instruction)

`throttle.c` and `oom.c` make cgroups, which needs root or a delegated cgroup;
the records say so. On a systemd machine, a delegated user cgroup (for
example under `systemd-run --user --scope`) could let them run without root;
that was not available here.

## Factual errors

None found.

## Report flags that are not findings

The report raised no flags.

## Standard feedback

None new.

## Recommended sequence

1. Owner review of the four drafts, attempting each lab first.
2. Run the four Docker scripts and review their output; then decide whether
   the pages should show it (F1, F3).
3. Rerecord `throttle.json` and `oom.json` on a cgroup v2 machine if wanted
   (F2, F4).

## Verification performed

- `pnpm subject:report operating-systems-runtime-internals#os-containers` at
  221207e: four lessons, no flags.
- `pnpm verify` with the toolchain environment before each commit, the last
  at 221207e's tree: 932 tests passed, 1 skipped (Docker), 65 pages, 256
  browser tests.
- `pnpm lab` for each of the four labs fails every case against its starter.
- Each recording program run as `nobody`: the namespace programs gave the same
  output; the cgroup programs printed their `unavailable` line. No cgroup or
  file was left behind.
- `pnpm shots` and scratch captures of every figure at 390 and 1280 px in
  both themes, plus each page without JavaScript.
- Read all four lessons, labs, READMEs and VERIFICATION entries. Not checked:
  the owner's machine, Docker, cgroup v2, and a real (non-headless) browser.
