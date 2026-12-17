---
title: Data Structures & Algorithms, Linked lists lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-16
auditedCommit: c4b7a26
scope: lesson dsa/linked-lists
standard: docs/SUBJECT_STANDARD.md
---

# DSA: Linked lists lesson audit

## Verdict

The new Linked lists lesson meets the standard for an agent draft. It redoes
the arrays lesson's insertion and removal by relinking, with every slot and
link drawn from the lab model, gates three predictions, compares the list's
hops with the array lab's shifts at every position, and has an eight-case
attempt lab that the reference passes and the starter fails. The review found
no factual error. One conformance gap, an undeclared prerequisite, was fixed
before the pull request (F0 below). **P0 0, P1 0, P2 0 open (1 fixed), P3 3.**

## What is present

From `pnpm subject:report dsa/linked-lists` at the audited commit: no flags.

| Lesson       | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Model disclosure | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ------------ | --: | --: | --: | ------: | ----------------- | ----------: | ---------------- | ----: | ------------------: | ------------------: | --------: | -------: |
| linked-lists |  30 |   3 |   5 |       2 | 3 (0)             |           5 | yes              |     2 |               3 (3) |               1 (1) |         8 |        6 |

`ListNodes` is used three times (the start state, the insertion inside the
first disclosure, the removal as the worked example), `ReachShift` once
(inside the second disclosure) and `RingUnlink` once (inside the third).

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                                                                                       |
| ----- | --- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | partial | Singly and doubly linked lists, the sentinel, relinking costs and reversal are taught; fast and slow pointers (cycle detection, the middle of a list), common in linked-list interviews, are not (F1).                       |
| C     | C2  | pass    | The LRU section links the hash maps lesson for the map half and the DRAM lesson for locality; neither is re-taught.                                                                                                          |
| C     | C3  | pass    | Prerequisites `dsa/arrays` and `dsa/hash-maps` (line 13, after F0), both earlier in the path; stacks and queues, which build on lists, come later.                                                                           |
| C     | C4  | pass    | 30 minutes, one mechanism (relinking nodes); the doubly linked ring is the same mechanism with a second link.                                                                                                                |
| C     | C5  | pass    | The array's shifts and copies are imported from the arrays lab, not re-derived; the arrays lesson's comparison paragraph now links here.                                                                                     |
| C     | C6  | pass    | The readings `[12, 24, 36, 48]` and the arrays lesson's two operations (insert 30 at 2, remove 36) run through the page.                                                                                                     |
| C     | C7  | n/a     | The DSA subject has no overview.                                                                                                                                                                                             |
| C     | C8  | pass    | The topic moved from `planned` to `lessons` in `src/content/paths/dsa-foundations.yaml`.                                                                                                                                     |
| L     | L1  | pass    | Concrete summary; three demonstrable objectives; `draft` / `agent`.                                                                                                                                                          |
| L     | L2  | pass    | Five reasoning questions (when O(1) insertion holds, tail removal, sentinels, LRU, locality), each with assumptions; three have follow-ups.                                                                                  |
| L     | L3  | pass    | The arrays lesson's own operations as the hook, a treasure-hunt analogy and "The analogy stops at the clues' contents" (line 84). No other lesson uses the analogy.                                                          |
| L     | L4  | pass    | Node, link, slot, sentinel, predecessor, hop and write are defined before use; each mechanism section has a figure (lines 99, 127, 149, 187).                                                                                |
| L     | L5  | pass    | Three predictions (lines 105, 142, 181), all gated.                                                                                                                                                                          |
| L     | L6  | pass    | The insertion, reach chart and ring figures sit in "Check after predicting" disclosures; card 01's case and card 02's write count appear nowhere before their reveals.                                                       |
| L     | L7  | pass    | The removal of 36 (3 hops, 1 write) is worked from the model with the figure, and the totals (5 hops, 3 writes) are asserted.                                                                                                |
| L     | L8  | pass    | Unit-cost hops and writes, no tail pointer and the pool copy as bookkeeping are stated in the model; five pitfalls, each tested where the model can show it.                                                                 |
| L     | L9  | pass    | Disclosure at line 222; "The tests check" paragraph follows (line 240).                                                                                                                                                      |
| L     | L10 | pass    | `01 /` is `pnpm lab dsa/linked-lists`; `02 /` runs the lab's tests, where the learner adds two assertions.                                                                                                                   |
| L     | L11 | pass    | One ConceptCheck, three options, one correct, each explained.                                                                                                                                                                |
| L     | L12 | pass    | Five recap bullets.                                                                                                                                                                                                          |
| L     | L13 | pass    | The arrays link names the operations redone here; the hash maps link names the key-to-node map; the DRAM link names the measured cost of a million hops.                                                                     |
| V     | V1  | pass    | `ListNodes` shows the pool and the link order side by side; `ReachShift` pairs the two costs per position; `RingUnlink` shows both links per node and a cost table.                                                          |
| V     | V2  | pass    | Every slot, link, count and bar comes from `labs/dsa/linked-lists/model.ts` and `labs/dsa/arrays/operations.ts`.                                                                                                             |
| V     | V3  | pass    | No overflow at 390 or 1280 px in either theme, or without JavaScript, after four fixes recorded in VERIFICATION.md.                                                                                                          |
| V     | V4  | pass    | Changed slots say "write 1", "write 2", "next set" or "prev set"; unreachable slots say so; bars carry their counts as text and use a pattern as well as colour; the cost table has headers.                                 |
| V     | V5  | pass    | Static figures; the disclosures open without JavaScript.                                                                                                                                                                     |
| V     | V6  | n/a     | No widget.                                                                                                                                                                                                                   |
| V     | V7  | pass    | Captions start "Model:"; nothing is measured.                                                                                                                                                                                |
| V     | V8  | n/a     | No figure replaced.                                                                                                                                                                                                          |
| E     | E1  | pass    | Displayed code is `model.ts` and `example.ts`.                                                                                                                                                                               |
| E     | E2  | pass    | `linkedListsExample()` is asserted with `toBe`.                                                                                                                                                                              |
| E     | E3  | n/a     | No native evidence.                                                                                                                                                                                                          |
| E     | E4  | n/a     | No measurements.                                                                                                                                                                                                             |
| E     | E5  | n/a     | No measurements.                                                                                                                                                                                                             |
| E     | E6  | n/a     | No owner-run tools.                                                                                                                                                                                                          |
| E     | E7  | pass    | Slots, links, counts and problem data were computed or checked, not typed; see Verification performed.                                                                                                                       |
| E     | E8  | pass    | ODS 3.1 (tail removal takes n − 2 steps from the head) and 3.2 (dummy node, two-link removal, constant time once found, `LinkedHashSet`) were opened on 2026-12-16 and support the claims cited to them.                     |
| E     | E9  | pass    | Every number in prose is asserted in `model.test.ts`, except the interview answer's n − 2 (cited to ODS 3.1; see F3) and the DRAM lesson's million hops (that lesson's evidence).                                            |
| E     | E10 | n/a     | No earlier record to correct.                                                                                                                                                                                                |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                                                                                                     |
| P     | P2  | pass    | Eight `unseen case` contracts; the refusals expect `RangeError` for out-of-range and non-integer positions and removal from an empty list.                                                                                   |
| P     | P3  | pass    | `pnpm lab dsa/linked-lists`: 8 of 8 failed against the starter.                                                                                                                                                              |
| P     | P4  | pass    | `practice.test.ts` runs the contracts on `applyOperations`; an independent Python check recomputed every case, and a seeded test compares the model with array splicing on 500 sequences.                                    |
| P     | P5  | pass    | The README's case (`[1, 3]`, insert 2 at 1) and card 01's (`[7, 8, 9]`) are not hidden cases.                                                                                                                                |
| P     | P6  | pass    | README titled "Independent practice".                                                                                                                                                                                        |
| P     | P7  | partial | Reverse Linked List, Merge Two Sorted Lists, Design Linked List, LRU Cache and LFU Cache use what the page teaches; Remove Nth Node From End of List is solvable in two passes here, but its one-pass hint is untaught (F2). |
| W     | W1  | pass    | Draft status.                                                                                                                                                                                                                |
| W     | W2  | pass    | "Linked lists" was planned on main.                                                                                                                                                                                          |
| W     | W3  | pass    | One lesson in the commit.                                                                                                                                                                                                    |
| W     | W4  | pass    | Model and tests, contracts and cross-check, figures, then prose.                                                                                                                                                             |
| W     | W5  | pass    | Full gate and screenshot review (VERIFICATION.md).                                                                                                                                                                           |
| W     | W6  | pass    | VERIFICATION.md entry.                                                                                                                                                                                                       |
| W     | W7  | pass    | Conventional commit.                                                                                                                                                                                                         |
| W     | W8  | pass    | Owner items listed below and in the pull request.                                                                                                                                                                            |
| W     | W9  | pass    | The arrays lesson's link, the path, the LRU and LFU problems, and the practice, catalog and foundation tests were updated together.                                                                                          |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                                                                                        |

## Findings

### F0 · P2 (fixed before the pull request). The hash maps prerequisite was undeclared (C3)

The LRU section relies on a hash map from key to node with expected O(1)
lookups, but `prerequisites` listed only `dsa/arrays`, so the "Before you
begin" box did not name Hash Maps. It now lists `[dsa/arrays, dsa/hash-maps]`;
both come earlier in the path, so no order changed.

### F1 · P3. Fast and slow pointers have no page (C1)

Cycle detection and finding the middle of a list are frequent linked-list
interview questions; the page names cycles only as a pitfall the model
refuses. The same gap as the two pointers audit's F3. Smallest fix: a planned
page on fast and slow pointers, or a section here if the owner prefers; the
problems Linked List Cycle and Middle of the Linked List would then fit.

### F2 · P3. Remove Nth Node's one-pass hint goes beyond the page (P7)

The problem is solvable with what the page teaches (count, then walk to the
predecessor behind a sentinel), and its first two hints say so. The third
hint describes the one-pass version with a reference kept n links behind,
which no page teaches yet. It stays as a hint; the owner may prefer to drop
that sentence until F1 has a page.

### F3 · P3. Two starting points for counting (L8)

The interview answer on tail removal counts n − 2 links from the first node,
as Open Data Structures does, while the page counts hops from the sentinel,
where the same walk is n − 1. Both are stated with their starting point, but
a reader comparing them may stumble. Smallest fix: add "(n − 1 from a
sentinel)" to the answer.

## Factual errors

None found. Every number on the page is asserted by
`labs/dsa/linked-lists/model.test.ts` or cited; the cost claims were checked
against ODS 3.1 and 3.2.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

1. F1 is a planning decision for the owner (a new planned page or not).
2. F2 and F3 are one-sentence edits if the owner wants them.

## Verification performed

`pnpm subject:report dsa/linked-lists` (no flags), `pnpm lab dsa/linked-lists`
(8 of 8 failed), `pnpm exec vitest run labs/dsa/linked-lists/` (30 passed),
the independent Python check of the contracts, the full gate recorded in
`docs/VERIFICATION.md` (rerun after F0), `pnpm shots dsa/linked-lists` plus a
Playwright capture with every disclosure open at 1280 and 390 px in both
themes (every image opened), the four new problems checked against LeetCode's
GraphQL endpoint and NeetCode's list data, and the two cited pages opened.
Not checked: a real-device keyboard and screen-reader pass.
