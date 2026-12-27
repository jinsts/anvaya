---
title: Data Structures & Algorithms, Two pointers lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-16
auditedCommit: 09459f5
scope: lesson dsa/two-pointers
standard: docs/SUBJECT_STANDARD.md
---

# DSA: Two pointers lesson audit

## Verdict

The new Two pointers lesson meets the standard for an agent draft. It traces
one scan over the arrays lesson's sorted readings, proves each move with a pair
grid computed by the lab model, gates both predictions, and has an eight-case
attempt lab that the reference passes and the starter fails. The review found
one factual error, in a wrong option's explanation in the concept check, which
was fixed and tested before the pull request (F0 below). **P0 0 open (1
fixed), P1 0, P2 0, P3 4.**

## What is present

From `pnpm subject:report dsa/two-pointers` at the audited commit: no flags.

| Lesson       | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Model disclosure | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ------------ | --: | --: | --: | ------: | ----------------- | ----------: | ---------------- | ----: | ------------------: | ------------------: | --------: | -------: |
| two-pointers |  25 |   3 |   5 |       2 | 2 (0)             |           4 | yes              |     2 |               2 (2) |               1 (1) |         8 |        4 |

`PointerTrace` is used twice (the start state in the body, the full trace in
the first disclosure) and `PairGrid` twice (the hit in the body, the miss in
the second disclosure).

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                                                    |
| ----- | --- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | partial | The inward scan, its invariant, its n − 1 bound and its precondition are taught; same-direction pointers (a read and a write index, or fast and slow) are not (F3).                       |
| C     | C2  | pass    | The cost table hands unsorted input to the hash maps lesson and names sorting's cost; quicksort is mentioned, not taught.                                                                 |
| C     | C3  | pass    | Prerequisites `dsa/arrays` and `dsa/hash-maps`, both earlier in the path; both are linked where used (lines 75, 186).                                                                     |
| C     | C4  | pass    | 25 minutes, one mechanism.                                                                                                                                                                |
| C     | C5  | pass    | The hash-map approach is one table row linking its lesson; nothing is re-taught. The arrays lesson's closing paragraph now links here.                                                    |
| C     | C6  | pass    | The readings `[12, 24, 30, 36, 48]` are the arrays lesson's values after inserting 30.                                                                                                    |
| C     | C7  | n/a     | The DSA subject has no overview.                                                                                                                                                          |
| C     | C8  | pass    | Path sections are the outline; the topic moved from `planned` to `lessons`.                                                                                                               |
| L     | L1  | pass    | Concrete summary; three demonstrable objectives; `draft` / `agent`.                                                                                                                       |
| L     | L2  | pass    | Five reasoning questions, each three to five sentences, with assumptions (sorted input, unit costs) and follow-ups.                                                                       |
| L     | L3  | partial | Concrete readings, a calipers analogy and "The analogy stops at the moves" (line 82); the reason for wanting a pair that sums to 66 is a framing (F2). No other lesson uses calipers.     |
| L     | L4  | pass    | Pointer, invariant, row and column are defined before use; each mechanism section has a figure; the model's integer and sorted-input boundary is separated from floating-point behaviour. |
| L     | L5  | pass    | Two predictions (lines 100, 135), both gated.                                                                                                                                             |
| L     | L6  | pass    | Both answer-bearing figures sit in "Check after predicting" disclosures; the start figure shows only the givens; card 01's and card 02's cases appear nowhere else.                       |
| L     | L7  | pass    | The four-sum trace for 66 and the four-sum miss for 50 come from the model and are asserted.                                                                                              |
| L     | L8  | pass    | Sorted, integer, unit-cost assumptions next to the cost table; four pitfalls worked with concrete arrays; each bound names its input and cost model.                                      |
| L     | L9  | pass    | Disclosure at line 216; "The tests check" paragraph follows.                                                                                                                              |
| L     | L10 | pass    | `01 /` is `pnpm lab dsa/two-pointers`; `02 /` runs the lab's tests, where the learner adds an assertion.                                                                                  |
| L     | L11 | pass    | One ConceptCheck, three options, one correct, each explained (after the F0 fix).                                                                                                          |
| L     | L12 | pass    | Five recap bullets.                                                                                                                                                                       |
| L     | L13 | pass    | The arrays link names the insertion that produced the readings; the hash maps link names expected-time assumptions, which that lesson teaches.                                            |
| V     | V1  | pass    | `PointerTrace` draws the pointers over the array; `PairGrid` draws every pair and its ruling.                                                                                             |
| V     | V2  | pass    | Every value, index, sum and ruling is imported from `labs/dsa/two-pointers/model.ts`.                                                                                                     |
| V     | V3  | partial | No overflow at 390 or 1280 px in either theme after three fixes; in the 390 px miss grid, "sum 2" wraps onto two lines inside its cell (F4).                                              |
| V     | V4  | pass    | The grid is a table with row and column headers; ruled-out values are struck through with a screen-reader label; framed cells also show their sum, and the found cell says "found".       |
| V     | V5  | pass    | Static figures; the disclosures open without JavaScript.                                                                                                                                  |
| V     | V6  | n/a     | No widget.                                                                                                                                                                                |
| V     | V7  | pass    | Captions start "Model:"; nothing is measured.                                                                                                                                             |
| V     | V8  | n/a     | No figure replaced.                                                                                                                                                                       |
| E     | E1  | pass    | Displayed code is `model.ts` and `example.ts`.                                                                                                                                            |
| E     | E2  | pass    | `twoPointersExample()` is asserted with `toBe`.                                                                                                                                           |
| E     | E3  | n/a     | No native evidence.                                                                                                                                                                       |
| E     | E4  | n/a     | No measurements.                                                                                                                                                                          |
| E     | E5  | n/a     | No measurements.                                                                                                                                                                          |
| E     | E6  | n/a     | No owner-run tools.                                                                                                                                                                       |
| E     | E7  | pass    | Traces, grids, counts and problem data were computed or checked, not typed; see Verification performed.                                                                                   |
| E     | E8  | pass    | algs4 1.4 (2-sum in N² and N log N) and 2.3 (partitioning scans) were opened on 2026-12-16 and support the claims cited to them.                                                          |
| E     | E9  | pass    | Every number in prose is asserted in `model.test.ts`, except "almost half a million" pairs for a thousand values (999,000 / 2 = 499,500, by hand).                                        |
| E     | E10 | n/a     | No earlier record to correct.                                                                                                                                                             |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                                                                  |
| P     | P2  | pass    | Eight `unseen case` contracts; the refusals expect `RangeError` for unsorted values, non-integers and a non-integer target.                                                               |
| P     | P3  | pass    | `pnpm lab dsa/two-pointers`: 8 of 8 failed against the starter.                                                                                                                           |
| P     | P4  | pass    | `practice.test.ts` runs the contracts on `pairWithSum`; an independent Python scan and brute force recomputed every case.                                                                 |
| P     | P5  | pass    | The README's case (`[1, 2, 4, 7]`, 6) and card 01's (`[1, 4, 6, 7, 9]`, 11) are not hidden cases.                                                                                         |
| P     | P6  | pass    | README titled "Independent practice".                                                                                                                                                     |
| P     | P7  | partial | Two Sum II, 3Sum and Container With Most Water apply the elimination argument; Valid Palindrome uses the walk from both ends without it (F1).                                             |
| W     | W1  | pass    | Draft status.                                                                                                                                                                             |
| W     | W2  | pass    | "Two pointers" was planned on main.                                                                                                                                                       |
| W     | W3  | pass    | One lesson in the commit.                                                                                                                                                                 |
| W     | W4  | pass    | Model and tests, contracts and cross-check, figures, then prose.                                                                                                                          |
| W     | W5  | pass    | Full gate and screenshot review (VERIFICATION.md).                                                                                                                                        |
| W     | W6  | pass    | VERIFICATION.md entry.                                                                                                                                                                    |
| W     | W7  | pass    | Conventional commit.                                                                                                                                                                      |
| W     | W8  | pass    | Owner items listed below and in the pull request.                                                                                                                                         |
| W     | W9  | pass    | The arrays lesson's link, the path, and the practice, catalog and foundation tests were updated together.                                                                                 |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                                                     |

## Findings

### F0 · P0 (fixed before the pull request). A wrong option's explanation was wrong (L11, E9)

The concept check's third option said moving `j` on a small sum could skip
the pair `values[i] + values[j − 1]`. That pair is even smaller, so it cannot
be the answer; what moving `j` drops is a larger value after `i` paired with
`values[j]`. The explanation now gives `[1, 5, 9]` with a target of 14, where
moving `j` after 1 + 9 drops 5 + 9, and `model.test.ts` asserts that example.

### F1 · P3. Valid Palindrome does not use the elimination argument (P7)

It walks in from both ends, which the lesson teaches, but both indices move on
every match and nothing is ruled out by a sum. It is the simplest
opposite-ends scan, so it is linked; the owner may prefer to keep only the
three problems that need the invariant.

### F2 · P3. The hook's reason is a framing (L3)

"A check needs to know whether any two readings add up to 66" keeps the arrays
lesson's running thread but has no real-world reason behind it. A scenario
with a natural pair-sum (two parcels for a weight limit, two requests for a
budget) would read better, at the cost of leaving the readings.

### F3 · P3. Same-direction pointers have no page (C1)

Interviews also use a read and a write index (Remove Element, Move Zeroes,
already linked to arrays) and fast and slow pointers on linked lists. This
page is scoped to the inward scan. Smallest fix: a sentence that names the
same-direction variant and links the arrays problems, or a planned page if the
owner wants it.

### F4 · P3. One grid label wraps at 390 px (V3)

In the miss grid at 390 px, "sum 2" in a framed cell wraps onto two lines. It
stays readable and nothing overflows.

## Factual errors

One, fixed before the pull request (F0). Every other number is asserted by
`labs/dsa/two-pointers/model.test.ts`; the cost claims were checked against
algs4 1.4 and 2.3 and the lesson's own exhaustive test.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

1. F1–F3 only if the owner wants them; F4 needs no change unless the owner
   prefers a shorter label.

## Verification performed

`pnpm subject:report dsa/two-pointers` (no flags), `pnpm lab dsa/two-pointers`
(8 of 8 failed), `pnpm vitest run labs/dsa/two-pointers/` (26 passed after
the F0 test), the full gate recorded in `docs/VERIFICATION.md`, `pnpm shots
dsa/two-pointers` plus a Playwright capture with every disclosure open at 1280
and 390 px in both themes (every image opened), the four linked problems
checked against LeetCode's GraphQL endpoint and NeetCode's list data, and the
two cited pages opened. Not checked: a real-device keyboard and screen-reader
pass.
