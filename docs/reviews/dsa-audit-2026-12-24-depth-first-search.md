---
title: Data Structures & Algorithms, Depth-first search and topological order lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-24
auditedCommit: 3098ef1
scope: lesson dsa/depth-first-search
standard: docs/SUBJECT_STANDARD.md
---

# DSA: Depth-first search and topological order lesson audit

## Verdict

The new Depth-first search and topological order lesson meets the standard
for an agent draft once F1 below is fixed, which this audit's commit does. It
traces the recursive search with colours event by event, argues from finish
times why the reversed finish order respects every edge, shows the grey edge
that proves a cycle, replaces recursion with an explicit stack that keeps the
order, and contrasts both with the enter order. Every vertex, order, event and
cycle comes from the lab model. Its nine-case attempt lab fails against the
starter, and an independent Python implementation agrees on 1,013 of 1,013
inputs. **P0 0, P1 0, P2 1 (fixed here), P3 2.**

## What is present

From `pnpm subject:report dsa/depth-first-search` at the audited commit: no
flags.

| Lesson             | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Model disclosure | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ------------------ | --: | --: | --: | ------: | ----------------- | ----------: | ---------------- | ----: | ------------------: | ------------------: | --------: | -------: |
| depth-first-search |  30 |   3 |   5 |       3 | 2 (0)             |           4 | yes              |     2 |               3 (3) |               1 (1) |         9 |        3 |

`CourseGraph` is used twice: the prerequisite graph (line 102) and, inside the
second disclosure, the graph with the extra edge and its cycle (line 154).
`DfsTrace` sits inside the first disclosure (line 118), and `OrderCheck`
illustrates the pitfall (line 232).

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                                                                                              |
| ----- | --- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | partial | Colours, finish order, topological order, cycle detection, the explicit stack and cost are taught; the in-degree method of ordering (F2) and cycle detection in undirected graphs (F3) are not.                                     |
| C     | C2  | pass    | Strong components and undirected cycles are not half taught; the latter is only an interview follow-up.                                                                                                                             |
| C     | C3  | pass    | Prerequisites `dsa/stacks` and `dsa/breadth-first-search` (line 13); the call stack and adjacency lists are reused, not re-taught.                                                                                                  |
| C     | C4  | pass    | 30 minutes, one mechanism (depth-first search and what its finish order gives).                                                                                                                                                     |
| C     | C5  | pass    | The call stack, adjacency lists and the binary trees lesson's overflow are linked to their lessons.                                                                                                                                 |
| C     | C6  | pass    | One seven-course graph runs through the trace, the order, the cycle, the pitfall, the example and card 02.                                                                                                                          |
| C     | C7  | n/a     | The DSA subject has no overview.                                                                                                                                                                                                    |
| C     | C8  | pass    | The topic moved from `planned` to `lessons`; the DSA path has no planned topics left.                                                                                                                                               |
| L     | L1  | pass    | Concrete summary; three demonstrable objectives; `draft` / `agent`.                                                                                                                                                                 |
| L     | L2  | pass    | Five reasoning questions (why reverse postorder, cycles, recursion depth, BFS or DFS, course scheduling); one has a follow-up.                                                                                                      |
| L     | L3  | pass    | Prerequisites, builds and spreadsheets as the hook, a ball of thread as the analogy and "The analogy stops at what is worth recording" (line 87). No other lesson uses it.                                                          |
| L     | L4  | pass    | Directed graph, white, grey, black, finish, topological order and cycle are defined before use; each mechanism section has a figure or a gated one.                                                                                 |
| L     | L5  | pass    | Two predictions (lines 111, 148), both gated.                                                                                                                                                                                       |
| L     | L6  | pass    | The trace and the cycle sit in disclosures; the text before each prediction states the rule without the outcome.                                                                                                                    |
| L     | L7  | pass    | The full search is worked event by event; the cycle is worked from the event log, including that the closing edge is not the added one.                                                                                             |
| L     | L8  | pass    | Edge order, start order, self-loops, unreachable starts and deep paths are stated and tested.                                                                                                                                       |
| L     | L9  | pass    | Model disclosure, then "The tests check" paragraph.                                                                                                                                                                                 |
| L     | L10 | pass    | `01 /` is `pnpm lab dsa/depth-first-search`; `02 /` runs the lab's tests, where the learner adds `terms`.                                                                                                                           |
| L     | L11 | partial | One ConceptCheck, three options, one correct, each explained. At the audited commit the correct option read "A task can be entered before another path reaches a task that it depends on", which is hard to parse (F1, fixed here). |
| L     | L12 | pass    | Five recap bullets.                                                                                                                                                                                                                 |
| L     | L13 | pass    | Stacks, Breadth-first search and Binary trees are linked with what they teach.                                                                                                                                                      |
| V     | V1  | pass    | The graph, an event table, the cycle and two orders with forward and backward arcs each carry one idea.                                                                                                                             |
| V     | V2  | pass    | Every edge, event, order and cycle comes from `labs/dsa/depth-first-search/model.ts`; positions are a drawing choice, stated in the component.                                                                                      |
| V     | V3  | pass    | No overflow at 390 or 1280 px in either theme, or without JavaScript (VERIFICATION.md).                                                                                                                                             |
| V     | V4  | pass    | SVG titles and descriptions list the edges, the cycle and each order's backward edges; the cycle and backward arcs differ by width and dashes as well as colour; the table has column headers.                                      |
| V     | V5  | pass    | Static figures; the disclosures open without JavaScript.                                                                                                                                                                            |
| V     | V6  | n/a     | No widget.                                                                                                                                                                                                                          |
| V     | V7  | pass    | Captions start "Model:" and say what above and below the row mean.                                                                                                                                                                  |
| V     | V8  | n/a     | No figure replaced.                                                                                                                                                                                                                 |
| E     | E1  | pass    | Displayed code is `model.ts` and `example.ts`.                                                                                                                                                                                      |
| E     | E2  | pass    | `depthFirstSearchExample()` is asserted with `toBe`.                                                                                                                                                                                |
| E     | E3  | n/a     | No native evidence; the overflow is a model test.                                                                                                                                                                                   |
| E     | E4  | n/a     | No measurements.                                                                                                                                                                                                                    |
| E     | E5  | n/a     | No measurements.                                                                                                                                                                                                                    |
| E     | E6  | n/a     | No owner-run tools.                                                                                                                                                                                                                 |
| E     | E7  | pass    | Orders, cycles and problem data were computed or checked, not typed; see Verification performed.                                                                                                                                    |
| E     | E8  | pass    | Opened on 2026-12-24: ODS 12.3 and 12.2, and algs4 4.2.                                                                                                                                                                             |
| E     | E9  | pass    | The ordering, overflow and cost claims are the sources'; the push-all order is the model's and labelled as such.                                                                                                                    |
| E     | E10 | n/a     | No earlier record to correct.                                                                                                                                                                                                       |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                                                                                                            |
| P     | P2  | pass    | Nine `unseen case` contracts; refusals expect `RangeError`.                                                                                                                                                                         |
| P     | P3  | pass    | `pnpm lab dsa/depth-first-search`: 9 of 9 failed against the starter.                                                                                                                                                               |
| P     | P4  | pass    | `practice.test.ts` runs the contracts on `topoRun`; the Python implementation agreed on all 1,013 inputs.                                                                                                                           |
| P     | P5  | pass    | The README's case and card 01's four-vertex graph are not hidden cases.                                                                                                                                                             |
| P     | P6  | pass    | README titled "Independent practice".                                                                                                                                                                                               |
| P     | P7  | pass    | Course Schedule is cycle detection, Course Schedule II the order, and Find Eventual Safe States the grey-and-black distinction.                                                                                                     |
| W     | W1  | pass    | Draft status.                                                                                                                                                                                                                       |
| W     | W2  | pass    | "Depth-first search and topological order" was planned on main.                                                                                                                                                                     |
| W     | W3  | pass    | One lesson in the commit.                                                                                                                                                                                                           |
| W     | W4  | pass    | Model and tests, contracts and cross-check, figures, then prose.                                                                                                                                                                    |
| W     | W5  | pass    | Full gate and screenshot review (VERIFICATION.md), and the gate rerun after F1's fix.                                                                                                                                               |
| W     | W6  | pass    | VERIFICATION.md entries.                                                                                                                                                                                                            |
| W     | W7  | pass    | Conventional commit.                                                                                                                                                                                                                |
| W     | W8  | pass    | Owner items listed in VERIFICATION.md, below and in the pull request.                                                                                                                                                               |
| W     | W9  | pass    | The path, and the practice and catalog tests, were updated together.                                                                                                                                                                |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                                                                                               |

## Findings

### F1 · P2. The concept check's correct option was hard to parse (L11) — fixed

"A task can be entered before another path reaches a task that it depends on"
stacks two clauses with unclear referents. It now reads: entering a task says
nothing about tasks it depends on that lie on other paths, which may not have
been entered yet. Fixed in this audit's commit.

### F2 · P3. The in-degree method is not taught (C1)

Repeatedly removing vertices with no incoming edge also produces a
topological order and detects cycles, and interviewers often accept or expect
it for Course Schedule. The lab's tests use it as the independent check, but
the page does not mention it, and no registered page describing it was opened.
Smallest fix: open a registered source that describes it and add a short
section or a practice card.

### F3 · P3. Undirected cycles are only a follow-up (C1)

Cycle detection in an undirected graph, where the edge back to the parent must
be ignored, appears as an interview follow-up without an answer on the page.
Smallest fix: one paragraph after "Grey means a cycle", with a model function
and a test.

## Factual errors

None found at the audited commit. Every number is asserted by
`labs/dsa/depth-first-search/model.test.ts`, and the cited claims were checked
against ODS 12.2 and 12.3 and algs4 4.2. Screenshot review before this audit
caught a third backward edge the prose had left out, recorded in
VERIFICATION.md.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

1. F1 is fixed in this commit.
2. F2 needs a source opened first.
3. F3 is a small addition the owner can choose.

## Verification performed

`pnpm subject:report dsa/depth-first-search` (no flags), `pnpm lab
dsa/depth-first-search` (9 of 9 failed), `pnpm exec vitest run
labs/dsa/depth-first-search/` (23 passed), the Python cross-check (1,013 of
1,013 agree), the full gate recorded in `docs/VERIFICATION.md` and its rerun
after F1's fix, `pnpm shots dsa/depth-first-search` plus a Playwright capture
with every disclosure open at 1280 and 390 px in both themes and the page
without JavaScript (every image opened), the three problems checked against
LeetCode's GraphQL endpoint and NeetCode's list data, and the three cited
pages opened. Not checked: a real-device keyboard and screen-reader pass.
