---
title: Data Structures & Algorithms, Graphs and breadth-first search lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-24
auditedCommit: 80a7dd8
scope: lesson dsa/breadth-first-search
standard: docs/SUBJECT_STANDARD.md
---

# DSA: Graphs and breadth-first search lesson audit

## Verdict

The new Graphs and breadth-first search lesson meets the standard for an
agent draft once F1 below is fixed, which this audit's commit does. It defines
graphs and paths, sets adjacency lists beside a matrix, traces the search
dequeue by dequeue, argues from the queue why first-seen distances are
shortest, rebuilds paths from parents, preloads several sources and shows from
the model what marking on dequeue costs. Every list, distance, parent and
count comes from the lab model. Its eight-case attempt lab fails against the
starter, and an independent Python implementation agrees on 1,011 of 1,011
inputs. **P0 0, P1 0, P2 1 (fixed here), P3 2.**

## What is present

From `pnpm subject:report dsa/breadth-first-search` at the audited commit: no
flags.

| Lesson               | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Model disclosure | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| -------------------- | --: | --: | --: | ------: | ----------------- | ----------: | ---------------- | ----: | ------------------: | ------------------: | --------: | -------: |
| breadth-first-search |  30 |   3 |   5 |       5 | 2 (0)             |           4 | yes              |     2 |               4 (4) |               1 (1) |         8 |        3 |

`GraphPicture` is used twice: the plain graph (line 108) and the distances
with parent links (line 165). `AdjacencyLists` follows the representations
(line 115), `BfsTrace` sits inside the first disclosure (line 139), and
`MarkTiming` inside the pitfall's disclosure (line 247).

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                                                                                                                                      |
| ----- | --- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | partial | Representations, the search, shortest paths, several sources, cost and the marking pitfall are taught. At the audited commit two of the three linked problems were set on grids, which the page never related to graphs (F1, fixed here); bipartite checks are absent (F2). |
| C     | C2  | pass    | Weighted shortest paths and depth-first search are named as outside the page; nothing is half taught.                                                                                                                                                                       |
| C     | C3  | pass    | Prerequisites `dsa/queues` and `dsa/binary-trees` (line 13); the queue and the level-order walk are reused, not re-taught.                                                                                                                                                  |
| C     | C4  | pass    | 30 minutes, one mechanism (a queue that reaches vertices in order of distance).                                                                                                                                                                                             |
| C     | C5  | pass    | The queue and level order are linked to their lessons; the queues lesson's forward mention now links here.                                                                                                                                                                  |
| C     | C6  | pass    | One eight-vertex graph runs through the representations, the trace, the paths, several sources, the pitfall and the example.                                                                                                                                                |
| C     | C7  | n/a     | The DSA subject has no overview.                                                                                                                                                                                                                                            |
| C     | C8  | pass    | The topic moved from `planned` to `lessons` in `src/content/paths/dsa-foundations.yaml`.                                                                                                                                                                                    |
| L     | L1  | pass    | Concrete summary; three demonstrable objectives; `draft` / `agent`.                                                                                                                                                                                                         |
| L     | L2  | pass    | Five reasoning questions (why shortest, lists or matrix, late marking, several sources, components); one has a follow-up.                                                                                                                                                   |
| L     | L3  | pass    | Friend suggestions and route planning as the hook, ripples as the analogy and "The analogy stops at how the ripple spreads" (line 90). No other lesson uses it.                                                                                                             |
| L     | L4  | pass    | Graph, vertex, edge, neighbour, path, adjacency lists and matrix and parent are defined before use; each mechanism section has a figure.                                                                                                                                    |
| L     | L5  | pass    | Two predictions (lines 132, 236), both gated.                                                                                                                                                                                                                               |
| L     | L6  | pass    | The trace and the late-marking table sit in disclosures; the text before each prediction states the rule without its outcome.                                                                                                                                               |
| L     | L7  | pass    | The search from 0 is worked row by row; the two shortest paths to 4 show that parents depend on list order and distances do not.                                                                                                                                            |
| L     | L8  | pass    | Undirected, unweighted edges and list order are stated; unreachable vertices, self-loops, repeated edges and directed edges are covered and tested or stated.                                                                                                               |
| L     | L9  | pass    | Model disclosure, then "The tests check" paragraph.                                                                                                                                                                                                                         |
| L     | L10 | pass    | `01 /` is `pnpm lab dsa/breadth-first-search`; `02 /` runs the lab's tests, where the learner adds `components`.                                                                                                                                                            |
| L     | L11 | pass    | One ConceptCheck, three options, one correct, each explained.                                                                                                                                                                                                               |
| L     | L12 | pass    | Five recap bullets.                                                                                                                                                                                                                                                         |
| L     | L13 | pass    | Queues and Binary trees are linked with what they teach.                                                                                                                                                                                                                    |
| V     | V1  | pass    | The graph drawn twice, lists beside the matrix, a dequeue-by-dequeue table and a cost table each carry one idea.                                                                                                                                                            |
| V     | V2  | pass    | Every edge, list, distance, parent and count comes from `labs/dsa/breadth-first-search/model.ts`; vertex positions are a drawing choice, stated in the component.                                                                                                           |
| V     | V3  | pass    | No overflow at 390 or 1280 px in either theme, or without JavaScript; the late-marking table fits without scrolling after review (VERIFICATION.md).                                                                                                                         |
| V     | V4  | pass    | The SVGs have titles and descriptions listing edges or every vertex's distance and parent; the unreached vertex is dashed and parent links are heavier, not only coloured; tables have row and column headers.                                                              |
| V     | V5  | pass    | Static figures; the disclosures open without JavaScript.                                                                                                                                                                                                                    |
| V     | V6  | n/a     | No widget.                                                                                                                                                                                                                                                                  |
| V     | V7  | pass    | Captions start "Model:" and define "All pairs, n".                                                                                                                                                                                                                          |
| V     | V8  | n/a     | No figure replaced.                                                                                                                                                                                                                                                         |
| E     | E1  | pass    | Displayed code is `model.ts` and `example.ts`.                                                                                                                                                                                                                              |
| E     | E2  | pass    | `breadthFirstSearchExample()` is asserted with `toBe`.                                                                                                                                                                                                                      |
| E     | E3  | n/a     | No native evidence.                                                                                                                                                                                                                                                         |
| E     | E4  | n/a     | No measurements; counts are exact model operations.                                                                                                                                                                                                                         |
| E     | E5  | n/a     | No measurements.                                                                                                                                                                                                                                                            |
| E     | E6  | n/a     | No owner-run tools.                                                                                                                                                                                                                                                         |
| E     | E7  | pass    | Lists, distances, counts and problem data were computed or checked, not typed; see Verification performed.                                                                                                                                                                  |
| E     | E8  | pass    | Opened on 2026-12-24: ODS chapter 12, 12.1, 12.2 and 12.3, and algs4 4.1.                                                                                                                                                                                                   |
| E     | E9  | pass    | The cost and shortest-path claims are the sources'; the two-distances argument is labelled as the lesson's reasoning and tested.                                                                                                                                            |
| E     | E10 | n/a     | No earlier record to correct.                                                                                                                                                                                                                                               |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                                                                                                                                                    |
| P     | P2  | pass    | Eight `unseen case` contracts; refusals expect `RangeError`.                                                                                                                                                                                                                |
| P     | P3  | pass    | `pnpm lab dsa/breadth-first-search`: 8 of 8 failed against the starter.                                                                                                                                                                                                     |
| P     | P4  | pass    | `practice.test.ts` runs the contracts on `bfsRun`; the Python implementation agreed on all 1,011 inputs.                                                                                                                                                                    |
| P     | P5  | pass    | The README's case (three vertices, source 1) and card 01's five-vertex graph are not hidden cases.                                                                                                                                                                          |
| P     | P6  | pass    | README titled "Independent practice".                                                                                                                                                                                                                                       |
| P     | P7  | pass    | Find if Path Exists is one search; Shortest Path in Binary Matrix is a shortest path on a grid and Rotting Oranges a search from several sources, both now covered by the grid paragraph.                                                                                   |
| W     | W1  | pass    | Draft status.                                                                                                                                                                                                                                                               |
| W     | W2  | pass    | "Graphs and breadth-first search" was planned on main.                                                                                                                                                                                                                      |
| W     | W3  | pass    | One lesson in the commit.                                                                                                                                                                                                                                                   |
| W     | W4  | pass    | Model and tests, contracts and cross-check, figures, then prose.                                                                                                                                                                                                            |
| W     | W5  | pass    | Full gate and screenshot review (VERIFICATION.md), and the gate rerun after F1's fix.                                                                                                                                                                                       |
| W     | W6  | pass    | VERIFICATION.md entries.                                                                                                                                                                                                                                                    |
| W     | W7  | pass    | Conventional commit.                                                                                                                                                                                                                                                        |
| W     | W8  | pass    | Owner items listed in VERIFICATION.md, below and in the pull request.                                                                                                                                                                                                       |
| W     | W9  | pass    | The path, the queues link and the practice and catalog tests were updated together.                                                                                                                                                                                         |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                                                                                                                                       |

## Findings

### F1 · P2. Grid problems without grids (C1, P7) — fixed

Shortest Path in Binary Matrix and Rotting Oranges are set on grids, but the
page only hinted at "cells changing minute by minute" and never said how a
grid becomes a graph. A paragraph under "Several starting points" now explains
that each open cell is a vertex whose neighbours are computed from its row and
column when it is dequeued, with no stored lists. Fixed in this audit's
commit.

### F2 · P3. No bipartite or two-colouring example (C1)

Checking whether a graph can be two-coloured is a common interview question.
algs4 4.1 solves it with depth-first search; the distances a breadth-first
search records give the same answer by parity.
Smallest fix: a third practice card that colours vertices by the parity of
their distance and reports an edge joining two vertices of the same parity.

### F3 · P3. The grid paragraph has no figure or lab case (V1)

The new paragraph is prose only. Smallest fix: a small grid figure from a
model function that runs the same search over cells, if the owner wants grids
taught here rather than left to the problems.

## Factual errors

None found at the audited commit. Every number is asserted by
`labs/dsa/breadth-first-search/model.test.ts`, and the cited claims were
checked against ODS chapter 12 and sections 12.1–12.3, and algs4 4.1.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

1. F1 is fixed in this commit.
2. F2 is a small addition the owner can choose.
3. F3 follows F2 if grids should be taught on this page.

## Verification performed

`pnpm subject:report dsa/breadth-first-search` (no flags), `pnpm lab
dsa/breadth-first-search` (8 of 8 failed), `pnpm exec vitest run
labs/dsa/breadth-first-search/` (21 passed), the Python cross-check (1,011 of
1,011 agree), the full gate recorded in `docs/VERIFICATION.md` and its rerun
after F1's fix, `pnpm shots dsa/breadth-first-search` plus a Playwright
capture with every disclosure open at 1280 and 390 px in both themes and the
page without JavaScript (every image opened), the three problems checked
against LeetCode's GraphQL endpoint and NeetCode's list data, and the five
cited pages opened. Not checked: a real-device keyboard and screen-reader pass.
