---
title: Data Structures & Algorithms, Stacks lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-17
auditedCommit: ed25c8f
scope: lesson dsa/stacks
standard: docs/SUBJECT_STANDARD.md
---

# DSA: Stacks lesson audit

## Verdict

The new Stacks lesson meets the standard for an agent draft. It builds the
stack on the arrays lesson's dynamic array, with every buffer, copy count and
bracket step drawn from the lab model. It gates three predictions and counts
the copies of both shrink rules at the boundary. Its nine-case attempt lab
fails against the starter, and an independent Python stack reproduces every
case. The review found no factual error and no P0–P2 gap. **P0 0, P1 0, P2 0,
P3 4.**

## What is present

From `pnpm subject:report dsa/stacks` at the audited commit: no flags.

| Lesson | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Model disclosure | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ------ | --: | --: | --: | ------: | ----------------- | ----------: | ---------------- | ----: | ------------------: | ------------------: | --------: | -------: |
| stacks |  30 |   3 |   5 |       4 | 3 (0)             |           5 | yes              |     2 |               3 (3) |               1 (1) |         9 |        4 |

`StackBuffer` is used three times: the fill (line 106), the reuse after a pop
inside the first disclosure (line 118) and the growth (line 133).
`ResizePolicies` is used once, inside the second disclosure (line 155).
`BracketTrace` is used twice: the balanced example (line 219) and the mismatch
inside the third disclosure (line 232).

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                                                                                                                                       |
| ----- | --- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | partial | Push, pop and peek on a resizing array, both shrink rules, bracket checking and the call stack are taught; monotonic stacks (next greater element, daily temperatures), a common stack interview pattern, are not (F1).                                                      |
| C     | C2  | pass    | The call stack links Call frames (line 242), which traces real frames; doubling is the arrays lesson's (line 136), not re-taught.                                                                                                                                            |
| C     | C3  | pass    | Prerequisite `dsa/arrays` (line 14), earlier in the path; amortized cost and doubling are taught there.                                                                                                                                                                      |
| C     | C4  | pass    | 30 minutes, one mechanism (last in, first out at the end of an array); the shrink rule and bracket checking apply it.                                                                                                                                                        |
| C     | C5  | pass    | The doubling argument is referenced, not re-derived (lines 136–139); the bracket check is not taught elsewhere.                                                                                                                                                              |
| C     | C6  | pass    | The arrays lesson's readings 12, 24, 36 and 48 (line 97) run through the buffer figures and the boundary table.                                                                                                                                                              |
| C     | C7  | n/a     | The DSA subject has no overview.                                                                                                                                                                                                                                             |
| C     | C8  | pass    | The topic moved from `planned` to `lessons` in `src/content/paths/dsa-foundations.yaml`.                                                                                                                                                                                     |
| L     | L1  | pass    | Concrete summary; three demonstrable objectives; `draft` / `agent`.                                                                                                                                                                                                          |
| L     | L2  | pass    | Five reasoning questions (amortized push and pop, the shrink rule, bracket checking, linked versus array stacks, recursion), each with its reasoning; four have follow-ups.                                                                                                  |
| L     | L3  | pass    | Undo as the hook, a plate-dispenser analogy and "The analogy stops at capacity" (line 92). No other lesson uses the analogy.                                                                                                                                                 |
| L     | L4  | pass    | Buffer, size, push, pop, peek, LIFO and the three bracket errors are defined before use; each mechanism section has a figure (lines 106, 133, 155, 219).                                                                                                                     |
| L     | L5  | pass    | Three predictions (lines 112, 147, 226), all gated.                                                                                                                                                                                                                          |
| L     | L6  | pass    | The reuse figure, the copies table and the mismatch trace sit in "Check after predicting" disclosures; card 01's case and card 02's results appear only in their reveals. The objectives name the quarter rule before the second prediction, but not the copies it asks for. |
| L     | L7  | pass    | The balanced bracket check is worked step by step from the model (lines 217–224), and the growth step is worked with its copies (lines 135–139).                                                                                                                             |
| L     | L8  | pass    | Unit-cost operations and O(k) allocation are stated (line 198); the large-buffer case (line 200) and the empty-stack pitfall (line 247) are covered and tested.                                                                                                              |
| L     | L9  | pass    | Disclosure at line 258; "The tests check" paragraph follows (line 277).                                                                                                                                                                                                      |
| L     | L10 | pass    | `01 /` is `pnpm lab dsa/stacks`; `02 /` runs the lab's tests, where the learner adds three assertions.                                                                                                                                                                       |
| L     | L11 | pass    | One ConceptCheck, three options, one correct, each explained.                                                                                                                                                                                                                |
| L     | L12 | pass    | Five recap bullets.                                                                                                                                                                                                                                                          |
| L     | L13 | partial | The arrays link names the readings reused and Call frames names what it traces; the linked-lists and queues pages are on unmerged branches, so neither is linked yet (F4).                                                                                                   |
| V     | V1  | pass    | `StackBuffer` shows each step's buffer with its size, capacity and top; `ResizePolicies` pairs both rules per operation; `BracketTrace` shows the stack after each bracket.                                                                                                  |
| V     | V2  | pass    | Every cell, copy count, bar and trace row comes from `labs/dsa/stacks/model.ts`.                                                                                                                                                                                             |
| V     | V3  | pass    | No overflow at 390 or 1280 px in either theme, or without JavaScript, after four fixes recorded in VERIFICATION.md.                                                                                                                                                          |
| V     | V4  | pass    | The top cell is outlined, cleared cells are dashed, and each step names its operation and top in text; bars carry their counts as text; both tables have row and column headers.                                                                                             |
| V     | V5  | pass    | Static figures; the disclosures open without JavaScript.                                                                                                                                                                                                                     |
| V     | V6  | n/a     | No widget.                                                                                                                                                                                                                                                                   |
| V     | V7  | pass    | Captions start "Model:"; nothing is measured.                                                                                                                                                                                                                                |
| V     | V8  | n/a     | No figure replaced.                                                                                                                                                                                                                                                          |
| E     | E1  | pass    | Displayed code is `model.ts` and `example.ts`.                                                                                                                                                                                                                               |
| E     | E2  | pass    | `stacksExample()` is asserted with `toBe`.                                                                                                                                                                                                                                   |
| E     | E3  | n/a     | No native evidence.                                                                                                                                                                                                                                                          |
| E     | E4  | n/a     | No measurements.                                                                                                                                                                                                                                                             |
| E     | E5  | n/a     | No measurements.                                                                                                                                                                                                                                                             |
| E     | E6  | n/a     | No owner-run tools.                                                                                                                                                                                                                                                          |
| E     | E7  | pass    | Buffers, copies, traces and problem data were computed or checked, not typed; see Verification performed.                                                                                                                                                                    |
| E     | E8  | pass    | Opened on 2026-12-17: ODS 2.1 (shrink at three times the size; Lemma 2.1), algs4 1.3 and `ResizingArrayStack.java` (halve at a quarter full; "to avoid loitering") and ECMAScript `pop` (an empty array returns `undefined`). Each supports the claim cited to it.           |
| E     | E9  | partial | Every number in prose is asserted in `model.test.ts`; the amortized bound for the quarter rule is argued on the page and tested only for short sequences (F3).                                                                                                               |
| E     | E10 | n/a     | No earlier record to correct.                                                                                                                                                                                                                                                |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                                                                                                                                                     |
| P     | P2  | pass    | Nine `unseen case` contracts; the refusals expect `RangeError` for underflow and for zero, fractional and NaN capacities.                                                                                                                                                    |
| P     | P3  | pass    | `pnpm lab dsa/stacks`: 9 of 9 failed against the starter.                                                                                                                                                                                                                    |
| P     | P4  | pass    | `practice.test.ts` runs the contracts on `stackRun`; an independent Python stack reproduced every case, and exhaustive tests bound copies and capacity over all short sequences.                                                                                             |
| P     | P5  | pass    | The README's case (`[1, 2, 'pop']`, capacity 2) and card 01's (`[3, 'pop', 8, 9]`, capacity 1) are not hidden cases.                                                                                                                                                         |
| P     | P6  | pass    | README titled "Independent practice".                                                                                                                                                                                                                                        |
| P     | P7  | partial | Valid Parentheses, Evaluate Reverse Polish Notation and Exclusive Time of Functions use what the page teaches; Min Stack's key idea, keeping the minimum with each entry, is given by its hints rather than taught (F2).                                                     |
| W     | W1  | pass    | Draft status.                                                                                                                                                                                                                                                                |
| W     | W2  | pass    | "Stacks" was planned on main.                                                                                                                                                                                                                                                |
| W     | W3  | pass    | One lesson in the commit.                                                                                                                                                                                                                                                    |
| W     | W4  | pass    | Model and tests, contracts and cross-check, figures, then prose.                                                                                                                                                                                                             |
| W     | W5  | pass    | Full gate and screenshot review (VERIFICATION.md).                                                                                                                                                                                                                           |
| W     | W6  | pass    | VERIFICATION.md entry.                                                                                                                                                                                                                                                       |
| W     | W7  | pass    | Conventional commit.                                                                                                                                                                                                                                                         |
| W     | W8  | pass    | Owner items listed in VERIFICATION.md, below and in the pull request.                                                                                                                                                                                                        |
| W     | W9  | pass    | The path, the Exclusive Time of Functions problem, and the practice, catalog and foundation tests were updated together.                                                                                                                                                     |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                                                                                                                                        |

## Findings

### F1 · P3. Monotonic stacks have no page (C1)

Keeping a stack of values in increasing or decreasing order, to find the next
greater element or a span, is a frequent stack interview pattern (Daily
Temperatures, Next Greater Element, Largest Rectangle in Histogram). The page
teaches the stack itself and one application. Smallest fix: a planned page on
monotonic stacks after this one, if the owner wants it; those problems would
then fit there.

### F2 · P3. Min Stack's hints go beyond the page (P7)

The problem needs only push, pop and the top, which the page teaches, but its
key idea, storing with each entry the minimum up to it, is supplied by the
second hint rather than by the lesson. It stays as a stretch problem; the owner
may prefer to keep it for a later page.

### F3 · P3. The quarter rule's amortized bound is argued, not cited (E9)

Line 172 says that Open Data Structures' argument for its three-times rule
"works for the quarter rule, which makes pop amortized O(1) too". That is the
lesson's own extension. The tests check it only for every sequence of up to
ten operations (at most two copies per operation), together with the
half-full invariant it rests on. `ResizingArrayStack.java`, already cited,
states that push and pop take constant amortized time with this rule.
Smallest fix: cite that sentence instead of extending the ODS proof.

### F4 · P3. Linked lists and queues are not linked yet (L13)

The interview answer on linked versus array stacks describes a linked stack,
which the Linked lists page (on `claude/linked-lists`, jinsts/anvaya#39)
teaches, and a Queues page is being drafted on `claude/queues`. Neither is on
main, so the page links neither. Smallest fix: once both merge, add a
sentence after "Brackets close in reverse order" or in the interview answer
linking Linked lists, and a pointer from Queues back here.

## Factual errors

None found. Every number on the page is asserted by
`labs/dsa/stacks/model.test.ts`. The cited claims were checked against ODS
2.1, algs4 1.3, `ResizingArrayStack.java` and ECMAScript `pop`.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

1. F3 is a one-sentence edit that removes an owner-review item.
2. F4 waits for jinsts/anvaya#39 and the Queues pull request to merge.
3. F1 is a planning decision for the owner; F2 follows from it.

## Verification performed

`pnpm subject:report dsa/stacks` (no flags), `pnpm lab dsa/stacks` (9 of 9
failed), `pnpm exec vitest run labs/dsa/stacks/` (29 passed), the independent
Python check of the contracts, the lesson's run, both shrink rules and the five
bracket strings, the full gate recorded in `docs/VERIFICATION.md`,
`pnpm shots dsa/stacks` plus a Playwright capture with every disclosure open at
1280 and 390 px in both themes and the page without JavaScript (every image
opened), the three new problems and Exclusive Time of Functions checked against
LeetCode's GraphQL endpoint and NeetCode's list data, and the four cited pages
opened. Not checked: a real-device keyboard and screen-reader pass.
