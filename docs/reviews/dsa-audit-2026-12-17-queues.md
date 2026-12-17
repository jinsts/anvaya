---
title: Data Structures & Algorithms, Queues lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-17
auditedCommit: 8ebb97c
scope: lesson dsa/queues
standard: docs/SUBJECT_STANDARD.md
---

# DSA: Queues lesson audit

## Verdict

The new Queues lesson meets the standard for an agent draft. It replaces the
arrays lesson's shifting removal with a ring buffer, with every cell, head and
move count drawn from the lab model. It gates three predictions, shows why
the size tells a full ring from an empty one, and contrasts growth in queue
order with the cell-by-cell mistake. Its eight-case attempt lab fails against
the starter, and an independent Python ring reproduces every case. The review
found no factual error and no P0–P2 gap at the audited commit; the self-review
before it had already corrected the deque sentence and the third section's
heading (see VERIFICATION.md). **P0 0, P1 0, P2 0, P3 4.**

## What is present

From `pnpm subject:report dsa/queues` at the audited commit: no flags.

| Lesson | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Model disclosure | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ------ | --: | --: | --: | ------: | ----------------- | ----------: | ---------------- | ----: | ------------------: | ------------------: | --------: | -------: |
| queues |  30 |   3 |   5 |       4 | 3 (0)             |           5 | yes              |     2 |               3 (3) |               1 (1) |         8 |        3 |

`ShiftDrain` is used once, inside the first disclosure (line 107). `RingBuffer`
is used three times: the fill (line 125), the wrap inside the second
disclosure (line 136) and the full ring (line 155). `RingGrowth` is used once,
inside the third disclosure (line 167).

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                                                                                                                  |
| ----- | --- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | partial | FIFO order, the shifting cost, the ring buffer, full versus empty, growth and the deque are taught; priority queues (heaps) and the monotonic deque behind sliding-window maximum, both common interview topics, have no page or plan (F1).             |
| C     | C2  | pass    | The io_uring link (line 224) names the submission and completion rings that lesson teaches; breadth-first search is named as a later lesson, not taught here.                                                                                           |
| C     | C3  | pass    | Prerequisite `dsa/arrays` (line 13), earlier in the path; the shifting queue reuses that lab's `removeAt`, and doubling and amortized cost are taught there.                                                                                            |
| C     | C4  | pass    | 30 minutes, one mechanism (a ring buffer with a head and a size); the deque is one paragraph and one card.                                                                                                                                              |
| C     | C5  | pass    | Shifting and doubling are referenced from the arrays lesson, not re-derived.                                                                                                                                                                            |
| C     | C6  | pass    | The arrays lesson's readings 12, 24, 36 and 48 (line 92) run through every figure.                                                                                                                                                                      |
| C     | C7  | n/a     | The DSA subject has no overview.                                                                                                                                                                                                                        |
| C     | C8  | pass    | The topic moved from `planned` to `lessons` in `src/content/paths/dsa-foundations.yaml`.                                                                                                                                                                |
| L     | L1  | pass    | Concrete summary; three demonstrable objectives; `draft` / `agent`.                                                                                                                                                                                     |
| L     | L2  | pass    | Five reasoning questions (O(1) array queue, full versus empty, resizing a wrapped ring, `shift` in a loop, bounded rings), each with its reasoning; two have follow-ups.                                                                                |
| L     | L3  | pass    | A shared printer as the hook, a deli ticket-roll analogy and "The analogy stops at a full house" (line 87). No other lesson uses the analogy.                                                                                                           |
| L     | L4  | pass    | Queue, FIFO, enqueue, dequeue, front, ring buffer, capacity, head, size, mod and deque are defined before use; each mechanism section has a figure (lines 107, 125, 155).                                                                               |
| L     | L5  | pass    | Three predictions (lines 100, 130, 160), all gated.                                                                                                                                                                                                     |
| L     | L6  | pass    | The drain table, the wrap and the growth figure sit in "Check after predicting" disclosures; card answers appear only in their reveals. The third objective says growth must keep first-in, first-out order, but not what the mistake returns.          |
| L     | L7  | pass    | The wrap is worked from the model with its arithmetic, (2 + 1) mod 4 = 3 before the prediction and (2 + 2) mod 4 = 0 after it (lines 127–140).                                                                                                          |
| L     | L8  | pass    | Unit-cost operations and O(k) allocation are stated (line 212); the one-cell ring, full versus empty and the `shift` pitfall (line 234) are covered and tested.                                                                                         |
| L     | L9  | pass    | Disclosure at line 243; "The tests check" paragraph follows (line 259).                                                                                                                                                                                 |
| L     | L10 | pass    | `01 /` is `pnpm lab dsa/queues`; `02 /` runs the lab's tests, where the learner adds `enqueueFront` and one assertion.                                                                                                                                  |
| L     | L11 | pass    | One ConceptCheck, three options, one correct, each explained.                                                                                                                                                                                           |
| L     | L12 | pass    | Five recap bullets.                                                                                                                                                                                                                                     |
| L     | L13 | partial | The arrays link names the readings reused and the io_uring link names its two rings; Stacks and Linked lists are on unmerged branches, so neither is linked yet (F2).                                                                                   |
| V     | V1  | pass    | `ShiftDrain` pairs both costs per dequeue; `RingBuffer` shows each step's cells with head, size and next free cell; `RingGrowth` puts both copies one above the other.                                                                                  |
| V     | V2  | pass    | Every cell, head, move count and bar comes from `labs/dsa/queues/model.ts` (and, for shifting, `labs/dsa/arrays/operations.ts`).                                                                                                                        |
| V     | V3  | pass    | No overflow at 390 or 1280 px in either theme, or without JavaScript (VERIFICATION.md).                                                                                                                                                                 |
| V     | V4  | pass    | Head is outlined, cleared cells are dashed, and each step says in text which cell it wrote or cleared; bars carry their counts as text; the growth rows are labelled "Mistake:" and "Correct:"; the table has row and column headers.                   |
| V     | V5  | pass    | Static figures; the disclosures open without JavaScript.                                                                                                                                                                                                |
| V     | V6  | n/a     | No widget.                                                                                                                                                                                                                                              |
| V     | V7  | pass    | Captions start "Model:"; nothing is measured.                                                                                                                                                                                                           |
| V     | V8  | n/a     | No figure replaced.                                                                                                                                                                                                                                     |
| E     | E1  | pass    | Displayed code is `model.ts` and `example.ts`.                                                                                                                                                                                                          |
| E     | E2  | pass    | `queuesExample()` is asserted with `toBe`.                                                                                                                                                                                                              |
| E     | E3  | n/a     | No native evidence.                                                                                                                                                                                                                                     |
| E     | E4  | n/a     | No measurements.                                                                                                                                                                                                                                        |
| E     | E5  | n/a     | No measurements.                                                                                                                                                                                                                                        |
| E     | E6  | n/a     | No owner-run tools.                                                                                                                                                                                                                                     |
| E     | E7  | pass    | Cells, heads, counts and problem data were computed or checked, not typed; see Verification performed.                                                                                                                                                  |
| E     | E8  | pass    | Opened on 2026-12-17: ODS 2.3 (ArrayQueue, shrink at three times the size, Theorem 2.2) and 2.4 (ArrayDeque), algs4 `ResizingArrayQueue.java` (copy from `first`, halve at a quarter full) and ECMAScript `shift`. Each supports the claim cited to it. |
| E     | E9  | partial | Every number in prose is asserted in `model.test.ts`; the fifth interview answer's examples of fixed-size rings are uncited general knowledge, apart from io_uring (F3).                                                                                |
| E     | E10 | n/a     | No earlier record to correct.                                                                                                                                                                                                                           |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                                                                                                                                |
| P     | P2  | pass    | Eight `unseen case` contracts; the refusals expect `RangeError` for underflow and for zero, fractional and NaN capacities.                                                                                                                              |
| P     | P3  | pass    | `pnpm lab dsa/queues`: 8 of 8 failed against the starter.                                                                                                                                                                                               |
| P     | P4  | pass    | `practice.test.ts` runs the contracts on `queueRun`; an independent Python ring reproduced every case, and 200 seeded runs compare the model with a shifting array.                                                                                     |
| P     | P5  | pass    | The README's case (`[1, 'dequeue', 2]`, capacity 2) and card 01's (`[1, 2, 'dequeue', 3]`, capacity 2) are not hidden cases.                                                                                                                            |
| P     | P6  | pass    | README titled "Independent practice".                                                                                                                                                                                                                   |
| P     | P7  | pass    | Design Circular Queue is the page's ring; Design Circular Deque adds card 02's front insertion and the deque paragraph's back removal; Number of Recent Calls enqueues times and dequeues the expired ones.                                             |
| W     | W1  | pass    | Draft status.                                                                                                                                                                                                                                           |
| W     | W2  | pass    | "Queues" was planned on main.                                                                                                                                                                                                                           |
| W     | W3  | pass    | One lesson in the commit.                                                                                                                                                                                                                               |
| W     | W4  | pass    | Model and tests, contracts and cross-check, figures, then prose.                                                                                                                                                                                        |
| W     | W5  | pass    | Full gate and screenshot review (VERIFICATION.md).                                                                                                                                                                                                      |
| W     | W6  | pass    | VERIFICATION.md entry.                                                                                                                                                                                                                                  |
| W     | W7  | pass    | Conventional commit.                                                                                                                                                                                                                                    |
| W     | W8  | pass    | Owner items listed in VERIFICATION.md, below and in the pull request.                                                                                                                                                                                   |
| W     | W9  | pass    | The path, the Design Circular Queue problem, and the practice, catalog and foundation tests were updated together.                                                                                                                                      |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                                                                                                                   |

## Findings

### F1 · P3. Priority queues and the monotonic deque have no page (C1)

A priority queue serves the smallest (or largest) item first rather than the
oldest, usually with a binary heap; Kth Largest Element and Merge k Sorted
Lists are common interview problems built on it. The monotonic deque behind
Sliding Window Maximum is another frequent pattern. Neither is planned in
`dsa-foundations.yaml`. Smallest fix: a planning change that adds a heaps
page, and possibly a monotonic stack and deque page alongside the Stacks
audit's F1.

### F2 · P3. Stacks and Linked lists are not linked yet (L13)

A queue is easiest to understand next to a stack, and a linked queue is the
other standard implementation. Stacks (jinsts/anvaya#43) and Linked lists
(jinsts/anvaya#39) are not on main, so the page links neither. Smallest fix:
once both merge, link Stacks from the hook and Linked lists from the
interview answer on O(1) array queues.

### F3 · P3. The bounded-ring examples are uncited (E9)

The fifth interview answer lists device and kernel queues, audio buffers and
logs of recent entries as fixed-size rings. These are general examples, not
results, and only io_uring has a lesson behind it. Smallest fix: keep io_uring
as the named example, or cite a registered source for the others when one is
available.

### F4 · P3. Breadth-first search is named without a link (L13)

"Where queues appear" says breadth-first search, a later lesson, keeps its
frontier in a queue. That page is planned but not drafted. Smallest fix: link
it when "Graphs and breadth-first search" is drafted.

## Factual errors

None found at the audited commit. Every number on the page is asserted by
`labs/dsa/queues/model.test.ts`. The cited claims were checked against ODS 2.3
and 2.4, `ResizingArrayQueue.java` and ECMAScript `shift`. The self-review
before this audit corrected one imprecise sentence (a deque "also adds and
removes at the front"); it is recorded in VERIFICATION.md.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

1. F2 and F4 wait for other pages to merge or be drafted.
2. F1 is a planning decision for the owner.
3. F3 is a wording choice in one interview answer.

## Verification performed

`pnpm subject:report dsa/queues` (no flags), `pnpm lab dsa/queues` (8 of 8
failed), `pnpm exec vitest run labs/dsa/queues/` (22 passed), the independent
Python check of the contracts, the lesson's run, the README's example and both
cards, the full gate recorded in `docs/VERIFICATION.md`, `pnpm shots
dsa/queues` plus a Playwright capture with every disclosure open at 1280 and
390 px in both themes and the page without JavaScript (every image opened),
the two new problems and Design Circular Queue checked against LeetCode's
GraphQL endpoint and NeetCode's list data, and the four cited pages opened.
Not checked: a real-device keyboard and screen-reader pass.
