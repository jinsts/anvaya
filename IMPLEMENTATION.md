# Foundation implementation

Baseline: [ANVAYA_BOOTSTRAP.md](ANVAYA_BOOTSTRAP.md). Scope is Milestones 0–3;
only Arrays and the smaller Hash Maps sample. No remote changes or deployment.

- [x] **0 — Discover:** read baseline fully; inspect empty Git repository and tools;
      verify Astro prerequisites and package registry; record architecture decisions.
- [x] **1 — Foundation:** strict Astro/MDX, selective React, typed content/path data,
      responsive shell, theme, home/path/concept/lesson routes; check and build.
- [x] **2 — Teaching implementation:** Arrays, accessible diagram, step explorer, two tested labs,
      Hash Maps sample; browser interaction and visual verification.
- [x] **3 — Quality:** validators, unit/component/E2E tests, CI, authoring/design
      documentation, measured final verification.

Environment: Node 24.14.0 (LTS series), pnpm 9.15.9. Registry confirms Astro 7.4.2
requires Node >=22.23.4. Registry networking needs the approved pnpm escalation.
Exact dependencies are recorded in `pnpm-lock.yaml`. Lesson status stays draft
until owner review; automated checks do not certify conceptual mastery.

Milestone 1 checkpoint: `pnpm check` passed (0 errors/warnings, 2 deprecation hints),
`pnpm build` passed and validated all six pages and internal links/anchors.
TypeScript 6.0.3 selected because current Astro checker and typescript-eslint do
not support TypeScript 7 yet. Astro development telemetry disabled locally.

Milestones 2–3 implementation and local checks are complete. Final checks have
zero type errors, warnings or hints; 41 unit/component/reference-lab tests and
16 desktop/mobile browser tests pass. Eight light/dark home/Arrays accessibility
scans report no violations. See [verification evidence](docs/VERIFICATION.md).

Owner review of lesson concepts and independent exercise attempts remain open;
neither lesson is marked reviewed. Milestone 4 (progress, sync, full-text search,
offline support and private deployment) remains deferred. Next single lesson to
consider after studying these drafts: two pointers.

## Design and discovery refinement — 2026-10-28

Owner-approved follow-on: [ADR 0003](docs/adr/0003-subject-catalog-and-reference-design.md).

- [x] Replace the warm green/serif design with cool neutrals, blue accents,
      compact sans-serif type and coordinated light/dark teaching surfaces.
- [x] Implement Explore and subject overview using shared category/subject data.
- [x] Separate global discovery from contextual path sections and lesson outline.
- [x] Support standalone and shared lessons, preserving canonical URLs and an
      optional validated path context. Keep both existing lessons as drafts.
- [x] Finish integrated quality checks, browser review and verification evidence:
      50 unit/component tests, 28 desktop/mobile browser tests, 16 clean axe scans,
      type checks, lint, formatting, static build and internal-link validation.
      See [verification evidence](docs/VERIFICATION.md).

No additional curriculum, learner progress storage, services or remote changes
are part of this increment. Optional Milestone 4 remains deferred.

## Platform v2: scale, design, interview practice and authoring — 2026-10-28

Follows the owner-requested repository review. Decisions:
[ADR 0004](docs/adr/0004-content-collections-and-agent-authoring.md),
[ADR 0005](docs/adr/0005-interview-practice-and-local-progress.md) and
[ADR 0006](docs/adr/0006-design-system-and-search.md).

- [x] Commit the ADR 0003 increment as a baseline on branch `platform-v2`.
- [x] Fix the review's defects: lesson prose ran to ~115 characters per line;
      the sources note always said "draft"; `pnpm lab:arrays` would run every
      lab; the catalog was re-validated for every page; Home hard-coded the
      Arrays lesson and DSA path; navigation labels split titles on `:`; the
      complexity table was Arrays-only.
- [x] Move categories, subjects and paths to YAML collections. Add a trusted
      source registry, problem references, planned topics and cross-file
      validation.
- [x] Design system v2: self-hosted fonts, token scales with lint enforcement,
      Lucide icons, subject tones, dashboard, catalog, reading and practice
      page types.
- [x] Interview practice: lesson interview questions, 12 verified problem
      references, tracker with filters and statuses, mock interview timer,
      per-subject question drill, and local progress with export, import and clear.
- [x] Pagefind full-text search with section links.
- [x] Agent authoring: router `AGENTS.md`, six playbooks, authoring reference,
      templates, generators and `pnpm verify`.
- [x] Fix what a 3,000-lesson benchmark exposed: build validation now uses
      constant memory per page, and the drill has one page per subject.
- [x] Measured verification in [VERIFICATION.md](docs/VERIFICATION.md).

Both lessons remain drafts (`drafter: agent`). No new lesson was written; the
DSA path lists four planned topics taken from the bootstrap hierarchy (§3.1)
and the earlier recommendation of two pointers. No push, deployment, runtime
service, license or remote change.

## Curriculum scaffolding: Engineering Fundamentals — 2026-11-12

Owner request, decided in [ADR 0007](docs/adr/0007-curriculum-scaffolding.md).

- [x] Cross-subject paths, subject overviews and a skills collection in the
      content model, with cross-file validation.
- [x] One path (`engineering-fundamentals`), seven subjects with overviews and
      ten cross-cutting skills. The owner's topic outlines are the `planned`
      lists (88 topics); there are no lessons.
- [x] Subject and path pages render the overview, outline, skills and
      prerequisite links. Playbook, authoring guide and README updated.
- [x] Browser tests and visual review of the new pages: run later, once
      Chromium could start; the subject and path pages are covered by the
      catalog browser tests and accessibility scans in every gate run since.
      See [VERIFICATION.md](docs/VERIFICATION.md).
- [ ] Owner review of the subject overviews, which are agent drafts.

No lesson was written, no competency is recorded as achieved, and no push,
deployment or license choice is part of this entry.

## Subject chapters and lesson pages — 2026-11-13

Owner request, proposed in [ADR 0008](docs/adr/0008-subject-chapters-and-lesson-pages.md).

- [x] A path section is a chapter. A subject's adjacent sections are grouped on
      the path page, the study sidebar and the subject outline; separated
      chapters and a duplicate overview chapter list fail the build.
- [x] Lesson sizing guidance: one teaching unit per page, usually 15–30 minutes.
- [x] Computer Architecture & Execution restructured into six chapters. Its nine
      lessons keep their URLs; ten planned pages hold split or missing material.
- [x] Owner review of the ADR and the restructured outline: approved by merging
      PR #9.
- [x] Draft the planned pages, one lesson per change, moving material out of the
      existing lessons named in the path's YAML comments: every planned Computer
      Architecture & Execution page is now an agent draft, merged in PR #9, and
      no planned entry remains in its chapters (19 lessons, 22 since the
      2026-11-28 splits below).
- [ ] Owner review and promotion of those drafts.

## Subject standard and agent skills — 2026-11-17

Owner request, proposed in [ADR 0009](docs/adr/0009-subject-standard-and-authoring-skills.md).

- [x] Write the bar set by Computer Architecture & Execution as
      [SUBJECT_STANDARD.md](docs/SUBJECT_STANDARD.md), replacing
      `LEARNING_STANDARDS.md`.
- [x] Tooling: `pnpm subject:report`, `pnpm shots`, browser checks for every
      lesson, attempt-pattern lab and lesson templates, toolchain setup scripts.
- [x] Reconcile AGENTS.md, playbooks, the authoring guide and the design system
      with the standard; add `verify-change.md`.
- [x] Project skills: `create-subject`, `draft-lesson`, `enhance-lesson`,
      `audit-subject`.
- [x] Prove them: outline audits of six subjects and a create-subject dry run
      (`docs/reviews/*-audit-2026-11-17.md`,
      `docs/proposals/operating-systems-runtime-internals.md`), and an audit of
      Computer Architecture & Execution
      (`docs/reviews/computer-architecture-execution-audit-2026-11-17.md`).
- [x] Owner review of the standard, the skills and ADR 0009: approved by merging
      PR #12.

## Computer Architecture & Execution audit fixes — 2026-11-28

Owner request: bring the subject to the standard and record it in one draft PR.

- [x] 2026-11-17 audit: F1, F3 and F4 merged in PRs #13 and #14; F2 and F5–F13
      fixed, one lesson per commit. F2 split memory, stack and heap, and I/O
      into three new pages, `access-time-and-translation`, `call-frames` and
      `polling-interrupts-and-dma`, keeping the original URLs: 22 lessons, each
      30–40 minutes.
- [x] Final audit of the whole subject
      (`docs/reviews/computer-architecture-execution-audit-2026-11-28.md`): P0
      0, P1 0, P2 2, P3 2. Both P2s fixed: every lab now refuses invalid input
      in its hidden contract, and no first card predicts a hidden case.
- [ ] Owner review and promotion of the subject's drafts, and a decision on
      standard feedback S5.

## Operating Systems & Runtime Internals, Chapter 1 — 2026-11-28

Owner request, from the approved
[proposal](docs/proposals/operating-systems-runtime-internals.md).

- [x] Planning change: ten chapters with 38 planned pages in the path, the
      subject overview aligned, eight sources registered.
- [x] Shared native runner for every subject's native evidence
      ([ADR 0010](docs/adr/0010-shared-native-runner.md)), with the
      architecture registry migrated to it.
- [x] Chapter 1, "The kernel boundary and processes": system calls,
      processes, threads, scheduling and context switches drafted, one lesson
      per commit, each with an attempt lab and recorded evidence.
- [x] Chapter audit:
      [docs/reviews](docs/reviews/operating-systems-runtime-internals-chapter-1-audit-2026-11-28.md),
      P0 0, P1 0, P2 1, P3 4.
- [ ] Owner review and promotion of the five drafts.
- [ ] Owner-run recordings on the owner's WSL2 machine; every recording so far
      comes from a cloud VM.
- [x] Chapter 2, "Memory": page tables, page faults, resident memory and
      allocators drafted, one lesson per commit (see the next section).
- [x] Chapter 3, "Concurrency and synchronization", drafted (see below).
- [x] Chapter 4, "Files and I/O for services", drafted (see below).
- [x] Chapter 5, "Containers and process control", drafted (see below).
- [x] Chapter 6, "Linux diagnostics", drafted (see below).
- [x] Chapter 7, "Runtime models", drafted (see below).
- [x] Chapter 8, "Node.js and V8", drafted (see below).
- [x] Chapter 9, "The JVM", drafted (see below).
- [x] Chapter 10, "Go and choosing a runtime", drafted (see below).

## Operating Systems & Runtime Internals, Chapter 2 — 2026-12-02

Owner request, from the approved
[proposal](docs/proposals/operating-systems-runtime-internals.md).

- [x] Chapter 2, "Memory": page tables, page faults (with copy-on-write and
      overcommit), resident memory and the page cache, and allocators
      drafted, one lesson per commit, each with an attempt lab and recorded
      evidence whose counts the tests check against the model.
- [x] Chapter audit:
      [docs/reviews](docs/reviews/operating-systems-runtime-internals-chapter-2-audit-2026-12-02.md),
      P0 0, P1 0, P2 0, P3 4; the overview's memory experiment aligned with
      what the lessons recorded.
- [ ] Owner review and promotion of the four drafts.
- [ ] Owner-run recordings on the owner's WSL2 machine.

## Operating Systems & Runtime Internals, Chapter 3 — 2026-12-02

Owner request, from the approved
[proposal](docs/proposals/operating-systems-runtime-internals.md). Built on
Chapter 2's branch while its pull request is open.

- [x] Chapter 3, "Concurrency and synchronization": race conditions, mutexes
      and futexes, condition variables, semaphores and reader–writer locks,
      and deadlock drafted, one lesson per commit, each with an attempt lab
      and recorded evidence (four C recordings, one drift-checked JVM thread
      dump).
- [x] Chapter audit:
      [docs/reviews](docs/reviews/operating-systems-runtime-internals-chapter-3-audit-2026-12-02.md),
      P0 0, P1 0, P2 0, P3 5; the overview's concurrency experiments aligned
      with what the lessons recorded.
- [ ] Check and link the proposal's four LeetCode concurrency problems;
      leetcode.com is not reachable from the agent's container.
- [ ] Owner review and promotion of the five drafts, and owner-run recordings.

## Operating Systems & Runtime Internals, Chapter 4 — 2026-12-02

Owner request, from the approved
[proposal](docs/proposals/operating-systems-runtime-internals.md). Built on
Chapter 3's branch while its pull request is open.

- [x] Chapter 4, "Files and I/O for services": file descriptors, epoll,
      io_uring and fsync drafted, one lesson per commit, each with an attempt
      lab and evidence (three drift-checked artifacts, two recordings).
- [x] Chapter audit:
      [docs/reviews](docs/reviews/operating-systems-runtime-internals-chapter-4-audit-2026-12-02.md),
      P0 0, P1 0, P2 0, P3 4.
- [ ] Owner review and promotion of the four drafts, and owner-run recordings.

## Operating Systems & Runtime Internals, Chapter 5 — 2026-12-02

Owner request, from the approved
[proposal](docs/proposals/operating-systems-runtime-internals.md). Built on
Chapter 4's branch while its pull request is open.

- [x] Chapter 5, "Containers and process control": namespaces, cgroup CPU
      quotas, memory limits and OOM kills, and signals with graceful shutdown
      drafted, one lesson per commit, each with an attempt lab and a
      recording through the shared native runner (two without root through
      user namespaces, two as root to make cgroups).
- [x] Chapter audit:
      [docs/reviews](docs/reviews/operating-systems-runtime-internals-chapter-5-audit-2026-12-02.md),
      P0 0, P1 0, P2 0, P3 4; the overview's container experiment aligned
      with what the lessons recorded.
- [ ] Owner-run Docker recordings: `docker-view.sh`, `docker-cpus.sh`,
      `docker-oom.sh` and `docker-stop.sh`.
- [ ] Owner review and promotion of the four drafts.

## Operating Systems & Runtime Internals, Chapter 6 — 2026-12-02

Owner request, from the approved
[proposal](docs/proposals/operating-systems-runtime-internals.md). Built on
Chapter 5's branch while its pull request is open.

- [x] Chapter 6, "Linux diagnostics": the USE method, diagnosing a stuck
      process, and CPU profiles with flame graphs drafted, one lesson per
      commit, each with an attempt lab and recordings through the shared
      native runner, none needing root.
- [x] Shared runner: a `node` measurement kind, with a unit test; the Node.js
      documentation source gains the `nodejs.org/api/` prefix.
- [x] Chapter audit:
      [docs/reviews](docs/reviews/operating-systems-runtime-internals-chapter-6-audit-2026-12-02.md),
      P0 0, P1 0, P2 0, P3 5.
- [ ] Owner review of the three drafts and of the runner and source changes.

## Operating Systems & Runtime Internals, Chapter 7 — 2026-12-02

Owner request, from the approved
[proposal](docs/proposals/operating-systems-runtime-internals.md). Built on
Chapter 6's branch while its pull request is open.

- [x] Chapter 7, "Runtime models": concurrency models (event loop, thread
      pool, M:N) and garbage-collection designs drafted, one lesson per
      commit, each with an attempt lab and a Node.js recording; the GC page
      has the planned tricolor-marking stepper.
- [x] Chapter audit:
      [docs/reviews](docs/reviews/operating-systems-runtime-internals-chapter-7-audit-2026-12-02.md),
      P0 0, P1 0, P2 0, P3 4; one report flag (L6) fixed during the audit.
- [ ] Owner review of the two drafts.

## Operating Systems & Runtime Internals, Chapter 8 — 2026-12-02

Owner request, from the approved
[proposal](docs/proposals/operating-systems-runtime-internals.md). Built on
Chapter 7's branch while its pull request is open.

- [x] Chapter 8, "Node.js and V8": the libuv event loop and thread pool,
      microtasks and nextTick, and blocking the loop with V8's collector
      drafted, one lesson per commit; orderings are checked against real Node
      on every gate run, and timings recorded through the runner's `node`
      kind.
- [x] Chapter audit:
      [docs/reviews](docs/reviews/operating-systems-runtime-internals-chapter-8-audit-2026-12-02.md),
      P0 0, P1 0, P2 0, P3 4.
- [x] Build the `work` service (Node, Java, Go) before the comparison lesson.
- [ ] Owner review of the three drafts.

## Operating Systems & Runtime Internals, Chapter 9 — 2026-12-03

Owner request, from the approved
[proposal](docs/proposals/operating-systems-runtime-internals.md). Built on
Chapter 8's branch while its pull request is open.

- [x] Chapter 9, "The JVM": bytecode and JIT tiers, G1, generational ZGC, and
      virtual threads with thread dumps drafted, one lesson per commit; a
      drift-checked `javap` listing and recordings through a new `java`
      measurement kind; `Work.java` is the `work` service's Java request
      handling, recorded under both collectors.
- [x] Chapter audit:
      [docs/reviews](docs/reviews/operating-systems-runtime-internals-chapter-9-audit-2026-12-03.md),
      P0 0, P1 0, P2 0, P3 4.
- [ ] Owner review of the four drafts and of the `java` measurement kind.

## Operating Systems & Runtime Internals, Chapter 10 — 2026-12-03

Owner request, from the approved
[proposal](docs/proposals/operating-systems-runtime-internals.md). Built on
Chapter 9's branch while its pull request is open.

- [x] Chapter 10, "Go and choosing a runtime": the G-M-P scheduler, the Go
      collector's heap target with `GOGC` and `GOMEMLIMIT`, the memory model
      and race detector, and the capstone comparison drafted, one lesson per
      commit; recordings through a new `go` measurement kind, a drift-checked
      escape-analysis listing, and `work.go`, the `work` service's Go version,
      which completes it in all three runtimes.
- [x] Chapter audit:
      [docs/reviews](docs/reviews/operating-systems-runtime-internals-chapter-10-audit-2026-12-03.md),
      P0 0, P1 0 after one fix, P2 0, P3 4.
- [ ] Owner review of the four drafts, the `go` measurement kind and the Go
      environment variables the runner now removes.
- [ ] A registered Python source for free-threading (docs.python.org was
      unreachable from the cloud container), if the capstone should cover it.
