---
title: Operating Systems & Runtime Internals, promotion checklist
status: draft
drafter: agent
date: 2026-12-10
basedOnCommit: dc89e22
scope: subject operating-systems-runtime-internals
---

# Operating Systems & Runtime Internals: promotion checklist

This checklist is for the owner's review before any of the 38 lessons is
promoted. It collects two things from the ten chapter audits
(`operating-systems-runtime-internals-chapter-N-audit-*.md`) and the lesson
records in `docs/VERIFICATION.md`:

- the P3 findings that need the owner's decision, an owner-run recording or a
  source the agent could not open;
- the claims each lesson's record lists for the owner's review.

It is ordered by chapter and lesson. Nothing here changes a lesson's
`status`; only the owner promotes.

The same branch fixed the P3 findings that needed no decision, one lesson per
commit. They are listed first and are not repeated in the chapters. Claims
that those fixes settled are marked _settled_.

## Fixed on this branch (no decision needed)

| Chapter | Finding                                    | Lesson              | Change                                                                                                                            |
| ------- | ------------------------------------------ | ------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| 1       | F2 · context-switch analogy echoes threads | context-switches    | A chess master in a simultaneous exhibition replaces the shared desk                                                              |
| 1       | F4 · switch cost rounded loosely           | context-switches    | "Around a microsecond or less" in two answers; OSTEP chapter 6 reopened, and it reports sub-microsecond results on modern systems |
| 2       | F1 · running thread loosens                | allocators          | The burst comes from one of the launcher's workers                                                                                |
| 3       | F1 · problems unchecked and unlinked       | condition-variables | Print Zero Even Odd added (Medium, free)                                                                                          |
| 3       | F1                                         | semaphores          | Building H2O added (Medium, free); the existing Print FooBar Alternately now also links here                                      |
| 3       | F1                                         | deadlock            | The Dining Philosophers added (Medium, free)                                                                                      |
| 4       | F4 · running thread thinner                | io-uring            | Opens on the epoll page's worker, doing for four files what `serve` did for one                                                   |
| 8       | F2 · ECMA-262 not cited                    | microtasks          | Cites ECMA-262 9.5 and 9.5.5 (opened 2026-12-10): jobs run to completion, and promise jobs run in the order queued                |

The four problems were checked with LeetCode's GraphQL query on 2026-12-10
(title, Medium, not paid-only). None is on NeetCode's Blind 75 or NeetCode 150
data. The hints are original; please read them.

## Across the subject

- [ ] **Recordings on your WSL2 machine.** Every native recording comes from
      the agent's cloud VM (Chapter 1 F5, Chapter 2 F4, Chapter 3 F5, and the
      equivalent notes in every other chapter). Run the following there, then
      compare with `pnpm test`, which says whether each stated relationship
      still holds:

      ```sh
      ANVAYA_ENVIRONMENT="<describe the machine>" node labs/operating-systems-runtime-internals/native/registry.ts --record-measurements
      ```

- [ ] **Platform changes to review.** The shared runner gained the `node`
      kind (Chapter 6 F4), the `java` kind (Chapter 9 F4) and the `go` kind,
      which filters Go environment variables (Chapter 10 F2). The Node.js
      source gained the `https://nodejs.org/api/` prefix.
- [ ] **The `work` service.** The proposal's `work` service (Node, Java and
      Go) was never built. Several pages use stand-ins: `work.mjs`,
      `Work.java`, and the scripts in Chapter 8 (Chapter 6 F1, Chapter 8 F3).
      _Decision: build `work` and re-record those pages, or accept the
      stand-ins, which each page names._
- [ ] **Analogies.** Every lesson's record lists its analogy for your review.
      They are named per lesson below.

## Chapter 1: The kernel boundary and processes

**Open finding, P2, outside this branch's P3 scope.** F1: the running thread
fades after the processes page. Scheduling and context-switches do not tie
back to `serve`. The audit recommends one enhance-lesson change per page.
_No decision is needed; it was left because this pass covered P3s only._

**Decisions and owner-run items**

- [ ] F3 · E4 checksums: the measurement JSON files carry no checksum field;
      the C programs' asserts do the same job. _Decision: accept, or add a
      checksum field to the runner._ Recommendation: accept, and reword E4
      (see the audit's Standard feedback).

**Claims to review**

- [ ] **system-calls**
  - The bank-counter analogy, close in spirit to architecture's service desk.
  - Timings are from a VM, and the page gives only ratios.
  - `strace -c` leaving out `exit_group` is shown, not explained.
- [ ] **processes**
  - The model sends orphans to init, while the recording uses a subreaper.
  - Exit code 127 after a failed exec is the launcher's own choice.
- [ ] **threads**
  - The office analogy.
  - The twelve resources chosen.
  - "CPU time used" is classed as shared for threads.
  - NPTL's per-thread nice value.
- [ ] **scheduling**
  - The kitchen analogy.
  - The wake rule follows OSTEP's CFS description, not EEVDF.
  - The power-saving explanation is a labelled hypothesis.
  - The 2–5 ms waits are described, not explained.
- [ ] **context-switches**
  - The new chess-exhibition analogy (_replaces the shared desk_).
  - "The likely reason" for involuntary switches is a hypothesis.
  - The thread-versus-process gap is small and from a VM.
  - The unpinned ConceptCheck result is described, not measured.

## Chapter 2: Memory

**Decisions and owner-run items**

- [ ] F2 · allocator lab has no coalescing case. Size classes have nothing to
      merge. _Decision: add a second lab card with a first-fit free list, or
      leave coalescing to prose._
- [ ] F3 · fork and file pages. The page-faults model assumes a forked child
      faults its parent's file pages in again; that rests on an exploratory
      run. **New measurement on 2026-12-10** (not committed): a child reading
      64 cached file pages through the inherited `MADV_RANDOM` mapping took
      **5 minor faults, not 64**, in each of three rounds. The kernel's
      fault-around maps neighbouring cached pages on one fault, and the model
      leaves fault-around out. The child does fault the pages again (it took
      faults where none would be needed if fork had copied the entries), but
      a recording cannot match the model's count as it stands. _Decision:
      model fault-around (the kernel maps up to `fault_around_bytes` of neighbours; its default was not read here), have the child read one
      page per window, or keep the claim as prose with this measurement._
      Recommendation: model fault-around. The lesson already names it as left
      out, and the count is a vivid example.

**Claims to review**

- [ ] **page-tables**
  - The company-desk analogy.
  - The stepper's frame numbers are illustrative.
  - Fault retry and segmentation faults are stated at OSTEP's level.
- [ ] **page-faults**
  - The recipe-binder analogy.
  - Fork copying no file-page entries (see F3 above).
  - Readahead lowering the major count is noted, not measured.
  - The OOM-killer ConceptCheck outcome was not run.
- [ ] **resident-memory**
  - The shared-flat analogy.
  - "USS" is a common name, not a kernel field.
  - The launcher figure is illustrative.
  - MemAvailable is shown on an idle VM with no swap.
- [ ] **allocators**
  - The car-park analogy.
  - The toy allocator's rules are chosen for teaching.
  - Why glibc returned nothing is a labelled hypothesis.
  - The recording uses glibc 2.39 on a VM.

## Chapter 3: Concurrency and synchronization

**Decisions and owner-run items**

- [ ] F2 · the semaphores recording shows readers passing a waiting writer
      (up to 6,931 reads), not indefinite starvation. _Owner-run:_ a longer
      run with more readers on your machine.
- [ ] F3 · `booking.c` oversold 13 times in 100,000 trials. Another machine
      may differ by an order of magnitude; the page says so. _Owner-run._
- [ ] F4 · the Mesa figure narrates one scripted scenario. _Decision: accept
      for the two-column contrast, or model a full Mesa interleaving later._

**Claims to review**

- [ ] **race-conditions**
  - The ticket-agents analogy.
  - The model counts possible schedules, not likely ones.
  - Card 02's single-flight fix is described, not tested.
- [ ] **mutexes**
  - The meeting-room analogy.
  - The 0/1/2 encoding is the model's, not glibc's.
  - Two labelled hypotheses.
  - Timings are from an unpinned VM.
- [ ] **condition-variables**
  - The pickup-counter analogy.
  - Hand-off to the longest waiter is a simplification.
  - Stolen and spurious wakeups are not told apart.
  - Card 02 is OSTEP's scenario, not run.
  - Print Zero Even Odd's hints (_problem now checked_).
- [ ] **semaphores**
  - The club-wristband analogy.
  - In-order wake-up is the model's assumption.
  - The starvation evidence (F2).
  - Building H2O's hints, and FooBar now linked here (_problems now checked_).
- [ ] **deadlock**
  - The single-lane street analogy.
  - Line 38 of the dump.
  - "Rare outside special systems" is a judgment.
  - The Dining Philosophers' hints (_problem now checked_).

## Chapter 4: Files and I/O for services

**Decisions and owner-run items**

- [ ] F1 · the epoll page uses a static timeline where the proposal planned
      a stepper. _Decision: accept, or add a stepper with a prediction per
      tick._
- [ ] F2 · no crash was performed for fsync. _Owner-run, optional:_ a
      fault-injection experiment (for example a device-mapper target), which
      needs root and a block device.
- [ ] F3 · `ring.c`'s completions came back in submission order. _Decision:
      add a recording with mixed-latency reads (uncached and cached files)._
- [ ] Owner-run: check that io_uring is enabled on WSL2 (`ring.json`), and
      fsync cost on your disk (`cost.json`).

**Claims to review**

- [ ] **file-descriptors**
  - The cloakroom analogy.
  - The model ignores file sizes.
- [ ] **epoll**
  - The waiter analogy.
  - The static timeline instead of a stepper (F1).
  - The byte counts are illustrative.
- [ ] **io-uring**
  - The print-shop analogy.
  - A CQ twice the SQ is what this kernel reported.
  - The in-order completions (F3).
  - The model's ticks are illustrative.
- [ ] **fsync**
  - The whiteboard-and-notebook analogy.
  - Durability rests on fsync(2), rename(2) and OSTEP, not a crash.
  - Only the cost ratio is claimed.
  - Torn writes are out of the model.

## Chapter 5: Containers and process control

**Decisions and owner-run items**

- [ ] F1 · Docker evidence. Run `docker-view.sh`, `docker-cpus.sh`,
      `docker-oom.sh` and `docker-stop.sh` and review their output. _Decision:
      should the pages show it?_ Note: the agent's container can now start a
      Docker daemon (Docker 29.9.3 answered on 2026-12-10), so an agent run is
      possible if you prefer. That would still be a cloud VM, not your
      machine.
- [ ] F2 · the recordings use cgroup v1. `memory.high` throttling was not
      observed. _Owner-run:_ re-record `throttle.json` and `oom.json` on a
      cgroup v2 machine.
- [ ] F3 · Docker behaviour is stated as assumptions: the `--cpus` quota
      mapping, SIGTERM then SIGKILL after ten seconds, and OOM reporting.
      _Decision: register Docker's documentation as a source, or rely on the
      scripts' output._
- [ ] F4 · two recordings need root. _Decision: accept, or try a delegated
      cgroup (`systemd-run --user --scope`) on your machine._

**Claims to review**

- [ ] **namespaces**
  - The one-way-glass office analogy.
  - "Not a security boundary like a VM" has no cited incident.
  - Unprivileged user namespaces on WSL2 are unknown.
- [ ] **cgroups-cpu**
  - The data-allowance analogy.
  - Burst spending by many-threaded runtimes is reasoned, not recorded.
  - Card 02's Java service is hypothetical.
  - The recording is cgroup v1.
- [ ] **memory-limits**
  - The desk analogy.
  - Dirty-cache write-back before reclaim is stated, not modelled.
  - `memory.high` rests on the v2 documentation.
  - Card 02's worker is hypothetical.
- [ ] **signals**
  - The fire-alarm analogy.
  - The Docker stop sequence is an assumption (F3).
  - The shell-as-PID-1 mistake follows from the model and was not recorded.
  - Card 02's timings are hypothetical.

## Chapter 6: Linux diagnostics

**Decisions and owner-run items**

- [ ] F2 · inlining is a hypothesis for the profile's folded frames.
      _Decision: find and register a V8 page that states it, or keep the
      hedge._
- [ ] F3 · the USE recording covers only the CPU. _Decision: add a
      disk-saturation recording from `/proc/diskstats` under a write load._
- [ ] F5 · the interpreter-only profile's widths are the interpreter's.
      _Decision: accept the page's wording as the guard, or remove that
      profile._

**Claims to review**

- [ ] **use-method**
  - The inspection-sheet analogy.
  - The example readings are illustrative.
  - CPU errors are not measured.
  - The thresholds follow Gregg's suggested interpretations.
- [ ] **stuck-processes**
  - The assembly-line analogy.
  - `vfork` is used to show state D (a judgment call).
  - Serve's thread snapshot and card 02 are illustrative.
  - `strace -p` is described, not recorded.
- [ ] **flame-graphs**
  - The glancing-teacher analogy.
  - The inlining hypothesis (F2).
  - `work.mjs` stands in for `work`.
  - The source-prefix and runner changes.

## Chapter 7: Runtime models

**Decisions and owner-run items**

- [ ] F3 · the pool-sizing formula is derived from the model, not cited.
      _Decision: find and register a source, or keep it as derived._
- [ ] F4 · only the insertion (Dijkstra-style) barrier is taught. _Decision:
      add deletion (snapshot-at-the-beginning) barriers, here or in the
      JVM and Go chapters._
- [ ] F1 and F2 · goroutines are modelled, not recorded, and threads are
      recorded with Node worker threads. The audit defers both to the Go and
      JVM chapters. _Decision: accept as is, or add the recordings to this
      page._

**Claims to review**

- [ ] **concurrency-models**
  - The call-centre analogy.
  - The pool-sizing formula (F3).
  - `work` is not built.
  - Goroutines are not recorded.
- [ ] **gc-designs**
  - The warehouse-audit analogy.
  - The worklist order and step granularity are simplified.
  - The counts depend on V8's heap sizes.

## Chapter 8: Node.js and V8

**Decisions and owner-run items**

- [ ] F1 · the event-loop model follows Node's guide's simplified phases. It
      leaves out the pending and idle phases and libuv's re-run of due
      timers. _Decision: accept (every ordering the page states is checked
      in real Node), or extend the model._
- [ ] F4 · `--trace-gc` lines are attributed to threads by isolate address
      (an inference). _Decision: accept the stated inference._

**Claims to review**

- [ ] **event-loop**
  - The museum-guard analogy.
  - The pending and idle phases and the pool limit are left out.
  - The main-module race's split depends on the machine.
- [ ] **microtasks**
  - The editor's sticky-notes analogy.
  - `await`'s extra steps are left out.
  - ECMA-262 is now cited (_settled_); please check the quoted sentences.
- [ ] **blocking-the-loop**
  - The level-crossing analogy.
  - Timer jitter and histogram rounding are left out.
  - The GC thread attribution (F4).

## Chapter 9: The JVM

**Decisions and owner-run items**

- [ ] F1 · `hot-jit.json` has steps the compile log does not explain.
      _Decision: log all compilations or use JFR, or keep the narrow claim._
- [ ] F2 · the ZGC tuning-guide page redirected, so it is not cited.
      _Decision: find and register a stable ZGC page._
- [ ] F3 · 64 MB heaps exaggerate collector activity, deliberately. _Decision:
      accept._

**Claims to review**

- [ ] **jvm-execution**
  - The barista analogy.
  - The thresholds and costs are illustrative.
  - The deoptimization answer is general knowledge, not from an opened page.
  - The runner change.
- [ ] **jvm-g1**
  - The restaurant-kitchen analogy.
  - `Work.java` is a stand-in.
  - The 64 MB heap.
  - "The collector did not set p99" is an inference.
- [ ] **jvm-zgc**
  - The road-crew analogy.
  - G1's concurrent marking is not summed.
  - The small heap.
- [ ] **jvm-threads**
  - The ferry analogy.
  - Compensating carriers and time slicing are left out.
  - Card 02's JDBC service is hypothetical.

## Chapter 10: Go and choosing a runtime

**Decisions and owner-run items**

- [ ] F1 · Python free-threading is not covered, because docs.python.org was
      refused. _Decision: register an openable Python source and add the
      paragraph, or drop Python from the comparison._
- [ ] F3 · small runs, and runtime threads are in the count; the pages claim
      only comparisons. _Decision: accept._
- [ ] F4 · the capstone's recordings span two container boots. _Owner-run or
      agent-run:_ re-record all three in one session.

**Claims to review**

- [ ] **go-scheduler**
  - The orchard analogy.
  - The global queue, netpoller and preemption are left out.
  - Only "at least two" threads are claimed.
  - The `go` runner kind.
- [ ] **go-gc**
  - The carpenter analogy.
  - The minimum heap, soft-limit CPU cap and pacer are left out.
  - Goals are compared within 1 + GOGC/100 MB.
  - Card 02 is hypothetical.
- [ ] **go-concurrency**
  - The relay analogy.
  - Atomics, RWMutex, WaitGroup, Once and select are left out.
  - The claim is only that the race detector reported the missing order.
  - Card 02 restates the memory model's idiom.
- [ ] **choosing-a-runtime**
  - The taxi-rota analogy (_replaced the parcel delivery in the chapter
    audit_).
  - The 70% CPU target and the four questions are judgment.
  - Memory per thread, GC, pinning and bursts are left out.
  - Card 02 is hypothetical.
  - The Python paragraph (F1).
