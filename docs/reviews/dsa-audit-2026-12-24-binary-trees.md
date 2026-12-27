---
title: Data Structures & Algorithms, Binary trees lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-24
auditedCommit: 41f8caa
scope: lesson dsa/binary-trees
standard: docs/SUBJECT_STANDARD.md
---

# DSA: Binary trees lesson audit

## Verdict

The new Binary trees lesson meets the standard for an agent draft. It defines
depth and height in edges, presents the three depth-first orders as one
recursion with a moving record line, traverses in level order with the Queues
lesson's queue, reads a tree from a level-order list, and contrasts the
recursion's O(h) stack with the queue's O(w), with every node, order, queue
state and count drawn from the lab model. Its eight-case attempt lab fails
against the starter, and an independent Python implementation that traverses
without recursion agrees on 512 of 512 inputs. The review found no factual
error and no P0–P2 gap at the audited commit. **P0 0, P1 0, P2 0, P3 3.**

## What is present

From `pnpm subject:report dsa/binary-trees` at the audited commit: no flags.

| Lesson       | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Model disclosure | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ------------ | --: | --: | --: | ------: | ----------------- | ----------: | ---------------- | ----: | ------------------: | ------------------: | --------: | -------: |
| binary-trees |  30 |   3 |   5 |       3 | 2 (0)             |           4 | yes              |     2 |               5 (5) |               1 (1) |         8 |        3 |

`TreeShape` is used twice: the tree by depth (line 111) and with its empty
child places (line 184). `TraversalOrders` sits inside the first disclosure
(line 132), `LevelQueue` inside the second (line 160); `LevelList` (line 176)
and `TraversalSpace` (line 194) illustrate sections without a prediction.

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                                                                                                                |
| ----- | --- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | partial | Nodes, depth, height, the four orders, level-order lists and traversal space are taught; building a tree from two traversals, lowest common ancestor and diameter, frequent interview themes, are not, and no page plans them (F1).                   |
| C     | C2  | pass    | Ordering, search and insertion are left to Binary search trees, named as the next lesson in the pitfall (line 241); graphs are not mentioned.                                                                                                         |
| C     | C3  | pass    | Prerequisites `dsa/linked-lists` and `dsa/queues` (line 13), both earlier in the path; the node with two links extends the former, level order reuses the latter.                                                                                     |
| C     | C4  | pass    | 30 minutes, one mechanism (visiting a tree's nodes and what each visit order keeps waiting); the list format is the inverse of level order.                                                                                                           |
| C     | C5  | pass    | Queues and call frames are linked rather than re-taught (lines 148, 188).                                                                                                                                                                             |
| C     | C6  | pass    | One seven-node tree runs through every figure, the example and the cards.                                                                                                                                                                             |
| C     | C7  | n/a     | The DSA subject has no overview.                                                                                                                                                                                                                      |
| C     | C8  | pass    | The topic moved from `planned` to `lessons` in `src/content/paths/dsa-foundations.yaml`.                                                                                                                                                              |
| L     | L1  | pass    | Concrete summary; three demonstrable objectives; `draft` / `agent`. `skills` is empty, as in the other DSA lessons.                                                                                                                                   |
| L     | L2  | pass    | Five reasoning questions (choosing an order, height and its cost, recursion overflow, level-order memory, writing and reading a tree), each with assumptions; two have follow-ups.                                                                    |
| L     | L3  | pass    | Branching structures as the hook, a knockout tournament chart as the analogy and "The analogy stops at shape" (line 91). No other lesson uses it.                                                                                                     |
| L     | L4  | pass    | Tree, binary tree, child, root, leaf, depth, height, traverse and the four orders are defined before use; each mechanism section has a figure.                                                                                                        |
| L     | L5  | pass    | Two predictions (lines 126, 154), both gated.                                                                                                                                                                                                         |
| L     | L6  | pass    | The orders and the queue trace sit in disclosures. `TreeShape` before the first prediction lays nodes out left to right, which gives inorder away; the prediction asks only for preorder and postorder, and the reveal names the inorder reading.     |
| L     | L7  | pass    | The height is worked from the path 1, 2, 5, 7 (line 114); the queue trace and the list pairing are worked from the model.                                                                                                                             |
| L     | L8  | pass    | O(1) visits are assumed (line 228); the empty tree, the one-node tree, nulls and the overflow pitfall (line 235) are covered and tested.                                                                                                              |
| L     | L9  | pass    | Disclosure at line 245; "The tests check" paragraph follows.                                                                                                                                                                                          |
| L     | L10 | pass    | `01 /` is `pnpm lab dsa/binary-trees`; `02 /` runs the lab's tests, where the learner adds `inorderWithStack` and its assertions.                                                                                                                     |
| L     | L11 | pass    | One ConceptCheck, three options, one correct, each explained.                                                                                                                                                                                         |
| L     | L12 | pass    | Five recap bullets.                                                                                                                                                                                                                                   |
| L     | L13 | partial | Linked lists, Queues and Stacks are linked with what they teach; Binary search trees is named as the next lesson without a link, because it is drafted in the next commit (F2).                                                                       |
| V     | V1  | pass    | `TreeShape` shows depth rows; `TraversalOrders` puts the four sequences one above the other with the root outlined; `LevelQueue` shows the queue after each step; `TraversalSpace` compares shapes at equal sizes.                                    |
| V     | V2  | pass    | Every node, order, queue, count and caption number comes from `labs/dsa/binary-trees/model.ts`.                                                                                                                                                       |
| V     | V3  | pass    | No overflow at 390 or 1280 px in either theme, or without JavaScript (VERIFICATION.md).                                                                                                                                                               |
| V     | V4  | pass    | The SVG has a title and a description listing every depth; leaves and empty places differ by fill and dashes as well as colour; tables have row and column headers.                                                                                   |
| V     | V5  | pass    | Static figures; the disclosures open without JavaScript.                                                                                                                                                                                              |
| V     | V6  | n/a     | No widget.                                                                                                                                                                                                                                            |
| V     | V7  | pass    | Captions start "Model:"; nothing is measured in a figure.                                                                                                                                                                                             |
| V     | V8  | n/a     | No figure replaced.                                                                                                                                                                                                                                   |
| E     | E1  | pass    | Displayed code is `model.ts` and `example.ts`.                                                                                                                                                                                                        |
| E     | E2  | pass    | `binaryTreesExample()` is asserted with `toBe`.                                                                                                                                                                                                       |
| E     | E3  | n/a     | No native evidence.                                                                                                                                                                                                                                   |
| E     | E4  | pass    | The one measurement, the stack overflow, is asserted in `model.test.ts` on the stated Node version.                                                                                                                                                   |
| E     | E5  | pass    | The pitfall names the runtime and says the limit depends on the runtime and frame size (line 237).                                                                                                                                                    |
| E     | E6  | n/a     | No owner-run tools.                                                                                                                                                                                                                                   |
| E     | E7  | pass    | Orders, heights, peaks and problem data were computed or checked, not typed; see Verification performed.                                                                                                                                              |
| E     | E8  | pass    | Opened on 2026-12-24: ODS chapter 6 (terminology, n + 1 external nodes), 6.1 (height of nil −1, recursion depth equals height and can crash, explicit stack, breadth-first with a queue) and 6.3 (pre-, in- and post-order). Each supports its claim. |
| E     | E9  | partial | Every number is asserted; the hook's examples of branching data (file systems, reporting lines, parsed expressions) are general knowledge (F3).                                                                                                       |
| E     | E10 | n/a     | No earlier record to correct.                                                                                                                                                                                                                         |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                                                                                                                              |
| P     | P2  | pass    | Eight `unseen case` contracts; refusals expect `RangeError` for misplaced entries and `TypeError` for NaN and infinities.                                                                                                                             |
| P     | P3  | pass    | `pnpm lab dsa/binary-trees`: 8 of 8 failed against the starter.                                                                                                                                                                                       |
| P     | P4  | pass    | `practice.test.ts` runs the contracts on `treeFacts`; the Python implementation agreed on all 512 inputs.                                                                                                                                             |
| P     | P5  | pass    | The README's case (`[2, null, 3]`) and card 01's (`[6, null, 7, 8]`) are not hidden cases, and the lesson tree is not one.                                                                                                                            |
| P     | P6  | pass    | README titled "Independent practice".                                                                                                                                                                                                                 |
| P     | P7  | pass    | Maximum Depth is the height recursion; Level Order Traversal groups the page's queue walk by level; Inorder Traversal is card 02's explicit-stack walk.                                                                                               |
| W     | W1  | pass    | Draft status.                                                                                                                                                                                                                                         |
| W     | W2  | pass    | "Binary trees and traversal" was planned on main.                                                                                                                                                                                                     |
| W     | W3  | pass    | One lesson in the commit.                                                                                                                                                                                                                             |
| W     | W4  | pass    | Model and tests, contracts and cross-check, figures, then prose.                                                                                                                                                                                      |
| W     | W5  | pass    | Full gate and screenshot review (VERIFICATION.md).                                                                                                                                                                                                    |
| W     | W6  | pass    | VERIFICATION.md entry.                                                                                                                                                                                                                                |
| W     | W7  | pass    | Conventional commit.                                                                                                                                                                                                                                  |
| W     | W8  | pass    | Owner items listed in VERIFICATION.md, below and in the pull request.                                                                                                                                                                                 |
| W     | W9  | pass    | The path, the Queues lesson's link, and the practice and catalog tests were updated together.                                                                                                                                                         |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                                                                                                                 |

## Findings

### F1 · P3. Common tree interview themes have no page (C1)

Rebuilding a tree from its preorder and inorder sequences, the lowest common
ancestor of two nodes, and a tree's diameter are frequent interview problems
that combine the orders taught here with a returned value per subtree. None is
taught or planned. Smallest fix: a worked "tree recursion patterns" page in a
later planning change, or a practice card here if the owner prefers.

### F2 · P3. Binary search trees is named but not linked (L13)

The pitfall says the next lesson shows sorted insertion building a chain.
That lesson is the next commit on this branch. Smallest fix: link it in the
same branch once it exists.

### F3 · P3. The hook's branching examples are uncited (E9)

File systems, reporting lines and parsed expressions are given as everyday
trees. They are illustrations, not claims about any system's design, and no
source is cited. Smallest fix: none needed, or keep only the parsed
expression, which a later lesson could use.

## Factual errors

None found at the audited commit. The Python cross-check caught one hand-typed
expectation in a draft contract case before commit; the committed contracts
match the model and Python.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

1. F2 is fixed by the next commit on this branch.
2. F1 is a planning decision for the owner.
3. F3 is optional.

## Verification performed

`pnpm subject:report dsa/binary-trees` (no flags), `pnpm lab
dsa/binary-trees` (8 of 8 failed), `pnpm exec vitest run
labs/dsa/binary-trees/` (29 passed), the independent Python check (512 of 512
agree), the stack peaks of card 02 in Python, the full gate recorded in
`docs/VERIFICATION.md`, `pnpm shots dsa/binary-trees` plus a Playwright
capture with every disclosure open at 1280 and 390 px in both themes and the
page without JavaScript (every image opened), the three problems checked
against LeetCode's GraphQL endpoint and NeetCode's list data, and the three
cited pages opened. Not checked: a real-device keyboard and screen-reader
pass.
