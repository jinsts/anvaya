---
title: Data Structures & Algorithms, Arrays lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-09
auditedCommit: bd430a7
scope: lesson dsa/arrays
standard: docs/SUBJECT_STANDARD.md
---

# DSA: Arrays lesson audit

## Verdict

The upgraded Arrays lesson meets the standard for an agent draft and can leave
the legacy exceptions. Its model and operations now live in the lab, every
figure computes its values from them, the attempt lab has eight hidden cases
that the reference passes and the starter fails, and both practice reveals are
asserted by tests. One P1 was found and fixed during this review (a practice
prediction that revealed a hidden case). What remains is polish and two owner
decisions about linked problems. **P0 0, P1 0 (1 fixed), P2 0, P3 4.**

## What is present

From `pnpm subject:report dsa/arrays` on the upgrade branch: no flags except
C4 (information).

| Lesson | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Model disclosure | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ------ | --: | --: | --: | ------: | ----------------- | ----------: | ---------------- | ----: | ------------------: | ------------------: | --------: | -------: |
| arrays |  40 |   3 |   5 |       2 | 2 (0)             |           4 | yes              |     2 |               3 (3) |               1 (1) |         8 |        5 |

The three figures are `IndexedMemory` (static, with selectable cells),
`ArrayExplorer` (island) and the new `GrowthCopies` chart.

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                                                                                                                    |
| ----- | --- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | Indexed access, insertion and removal shifts, length versus capacity, doubling growth and amortized cost: the array topics an interviewer probes.                                                                                                         |
| C     | C2  | pass    | The JavaScript `Array` callout separates the textbook model from the language; two pointers and sliding windows are named as later lessons.                                                                                                               |
| C     | C3  | pass    | First lesson in the path, no prerequisites.                                                                                                                                                                                                               |
| C     | C4  | partial | 40 minutes for one mechanism (the cost of array operations); within the accepted 31–45 range (F2).                                                                                                                                                        |
| C     | C5  | pass    | Key lookup is deferred to Hash Maps with a link; nothing else in the catalog teaches array growth.                                                                                                                                                        |
| C     | C6  | partial | The readings `[12, 24, 36, 48]` run through the hook, figure, explorer, worked example and README; the next lesson starts a new word-count scenario (F3).                                                                                                 |
| C     | C7  | n/a     | The DSA subject has no overview yet.                                                                                                                                                                                                                      |
| C     | C8  | pass    | Path sections are the outline.                                                                                                                                                                                                                            |
| L     | L1  | pass    | Concrete summary, three demonstrable objectives, `status: draft`, `drafter: agent`.                                                                                                                                                                       |
| L     | L2  | pass    | Five questions with assumptions and follow-ups; all agree with the lesson and the tests (the constant-growth answer matches the m(m − 1)/2 test).                                                                                                         |
| L     | L3  | pass    | Hook with readings, numbered-lockers analogy and "The analogy stops at insertion" (lines 85–87); no other lesson uses lockers.                                                                                                                            |
| L     | L4  | pass    | Each mechanism section has its figure; the JavaScript callout separates model from runtime.                                                                                                                                                               |
| L     | L5  | pass    | Two body predictions, both gated (lines 89, 130).                                                                                                                                                                                                         |
| L     | L6  | pass    | Both answers sit in "Check after predicting" disclosures; the step-by-step insertion moved into one (F0 fixed a reveal in practice).                                                                                                                      |
| L     | L7  | pass    | The insertion of 30 at index 2 is traced with values from the model and asserted by `arraysExample()`.                                                                                                                                                    |
| L     | L8  | pass    | The complexity table names its model and inputs; pitfalls list off-by-one, aliasing, holes and cost assumptions.                                                                                                                                          |
| L     | L9  | pass    | Disclosure at line 222 holds the full model and the verified example; "The tests check" follows at line 240.                                                                                                                                              |
| L     | L10 | pass    | Cards `01 /` (`pnpm lab dsa/arrays`) and `02 /` (the lab's own tests, where the learner adds assertions).                                                                                                                                                 |
| L     | L11 | pass    | One ConceptCheck, three options, one correct, each explained.                                                                                                                                                                                             |
| L     | L12 | pass    | Six recap bullets.                                                                                                                                                                                                                                        |
| L     | L13 | pass    | Links to Hash Maps describe what it teaches (key lookup).                                                                                                                                                                                                 |
| V     | V1  | pass    | Memory cells, explorer frames and a growth chart draw real model state.                                                                                                                                                                                   |
| V     | V2  | pass    | `IndexedMemory` takes values and addresses from `INITIAL_VALUES` and `addressOf`; `GrowthCopies` from `growthCopies`; the explorer from `planOperation`.                                                                                                  |
| V     | V3  | pass    | `pnpm shots`: 3 figures at 1280 and 390 px in both themes, overflow 0 px, no console errors; the chart key's list margins were fixed after review.                                                                                                        |
| V     | V4  | pass    | The chart has a text `aria-label` with every total and distinguishes series by line style and marker shape, not colour alone; axe scans run in the per-lesson browser test.                                                                               |
| V     | V5  | pass    | The explorer's static equivalent is the step-by-step disclosure, which opens without JavaScript (browser test updated); the chart has a table of every total.                                                                                             |
| V     | V6  | pass    | The explorer steps manually and asks for a prediction first.                                                                                                                                                                                              |
| V     | V7  | pass    | The memory figure says "Illustrative"; the chart says "Model" and states unit-cost copies.                                                                                                                                                                |
| V     | V8  | pass    | `src/lib/array-model.ts` and `array-operations.ts` moved into the lab; the old `solution.ts` and its test were removed.                                                                                                                                   |
| E     | E1  | pass    | Displayed code is `labs/dsa/arrays/operations.ts` and `examples.ts`.                                                                                                                                                                                      |
| E     | E2  | pass    | The verified output is asserted with `toBe` in `model.test.ts`.                                                                                                                                                                                           |
| E     | E3  | n/a     | No native toolchain evidence in this lesson.                                                                                                                                                                                                              |
| E     | E4  | n/a     | No measurements.                                                                                                                                                                                                                                          |
| E     | E5  | n/a     | No measurements.                                                                                                                                                                                                                                          |
| E     | E6  | n/a     | No owner-run tools.                                                                                                                                                                                                                                       |
| E     | E7  | pass    | All counts come from the model; the bound "below two copies per append" was corrected after its test failed on "below one" (recorded in VERIFICATION.md).                                                                                                 |
| E     | E8  | pass    | Both cited pages were opened on 2026-12-09: ODS 2.1 (shift cost n − i, `resize()` to `max(2n, 1)`, Lemma 2.1) and the ECMAScript Array objects section (no layout or contiguity promise).                                                                 |
| E     | E9  | pass    | Every numeric claim in prose (63 and 528 copies, 4 copies and 2 shifts, two copies and one shift) is asserted in `model.test.ts`.                                                                                                                         |
| E     | E10 | pass    | The standard's known exceptions are updated with a dated sentence rather than rewritten silently.                                                                                                                                                         |
| P     | P1  | pass    | `contracts.ts`, `starter.ts`, `exercises.attempt.test.ts`, `practice.test.ts`, model tests and README.                                                                                                                                                    |
| P     | P2  | pass    | Eight `unseen case` contracts covering front, end, empty, full, no mutation and two kinds of refusal, each expecting `RangeError`.                                                                                                                        |
| P     | P3  | pass    | `pnpm lab dsa/arrays`: 8 of 8 failed against the starter.                                                                                                                                                                                                 |
| P     | P4  | pass    | `practice.test.ts` runs the contracts on `insertWithGrowth`, which is also checked against the explorer's frame-by-frame trace for every length, index and capacity it shows; every contract case was recomputed in an independent Python implementation. |
| P     | P5  | pass    | The lesson and README state the contract and the lesson's own worked case; after F0, no practice reveal repeats a hidden case.                                                                                                                            |
| P     | P6  | pass    | README titled "Independent practice", with contract, command and what to explain.                                                                                                                                                                         |
| P     | P7  | partial | Merge Sorted Array, Move Zeroes and Remove Element apply shifting and in-place writing; Best Time to Buy and Sell Stock and Product of Array Except Self rely on ideas this lesson does not teach (F1).                                                   |
| W     | W1  | pass    | Draft status unchanged.                                                                                                                                                                                                                                   |
| W     | W2  | pass    | Required by the standard's known exceptions before more DSA lessons.                                                                                                                                                                                      |
| W     | W3  | pass    | One lesson in the change.                                                                                                                                                                                                                                 |
| W     | W4  | pass    | Model and tests, then contracts and cross-check, then figures, then prose.                                                                                                                                                                                |
| W     | W5  | pass    | Full gate and screenshot review (see VERIFICATION.md).                                                                                                                                                                                                    |
| W     | W6  | pass    | VERIFICATION.md entry for the upgrade.                                                                                                                                                                                                                    |
| W     | W7  | pass    | Conventional commit.                                                                                                                                                                                                                                      |
| W     | W8  | pass    | Owner items listed below and in the pull request.                                                                                                                                                                                                         |
| W     | W9  | pass    | Legacy list in `tests/e2e/lessons.spec.ts`, the no-JavaScript browser test and the standard's known exceptions updated together.                                                                                                                          |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                                                                                                                     |

## Findings

### F0 · P1 (fixed). A practice prediction revealed a hidden case (L6, P5)

Card 01 asked the learner to predict inserting at index 0 into a full one-cell
buffer, and its check-after disclosure gave the copies and shifts: exactly
`unseen case 4`. The prediction now uses a two-cell buffer at index 1, which
no contract tests, and its answer is asserted in `model.test.ts`.

### F1 · P3. Two linked problems need ideas the lesson does not teach (P7)

[Best Time to Buy and Sell Stock](../../src/content/problems/best-time-to-buy-and-sell-stock.yaml)
needs a running minimum over a single pass, and
[Product of Array Except Self](../../src/content/problems/product-of-array-except-self.yaml)
needs prefix and suffix products. The hints carry the missing step, so the
learner is not blocked, but neither applies a mechanism this page teaches.
Smallest fix, an owner decision: keep them here, or move them to a later lesson
(a prefix-sums or single-pass lesson, which is not planned yet). Titles,
difficulty, paid-only status and list memberships were all checked and are
correct.

### F2 · P3. Forty minutes is above the target (C4)

About 2,250 words plus the explorer and two practice tasks. The page holds one
mechanism, so 40 minutes is within the accepted range. Trimming the
"Try these variations" list (line 152) would bring it towards 35.

### F3 · P3. The running thread stops at Hash Maps (C6)

The readings `[12, 24, 36, 48]` recur through this lesson, but Hash Maps opens
a new word-count scenario. A one-line bridge (counting how often each reading
occurs) would connect them; it belongs to Hash Maps, not here.

### F4 · P3. The explorer's messages are hand-written strings (V2, style)

`planOperation` composes its frame messages from model values, so no number is
hand-typed, but the cost sentences ("O(1) amortized append …") are prose inside
the model. They agree with the complexity table; a future change to one should
change the other.

## Factual errors

None found. Every number in prose and figures is asserted by
`labs/dsa/arrays/model.test.ts`; claims about JavaScript and about growth
policies were checked against the two cited pages.

## Report flags that are not findings

C4 (40 minutes) is information only; see F2.

## Standard feedback

None.

## Recommended sequence

1. Owner decides F1 (keep or move two problems).
2. F3 in the Hash Maps lesson when it is next revised.
3. F2 and F4 only if the owner wants a shorter page.

## Verification performed

`pnpm subject:report dsa/arrays` (Markdown and `--json`), `pnpm lab dsa/arrays`
(8 of 8 failed), `pnpm vitest run labs/dsa/arrays/` (35 passed), the full gate
recorded in `docs/VERIFICATION.md`, `pnpm shots dsa/arrays` with every capture
opened (including crops of the 390 px no-JavaScript page), the five linked
problems checked against LeetCode's GraphQL endpoint and NeetCode's published
list data, and both cited pages opened. Not checked: a real-device keyboard and
screen-reader pass, which is part of the owner's promotion review.
