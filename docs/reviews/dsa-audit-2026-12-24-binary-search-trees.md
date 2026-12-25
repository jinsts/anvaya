---
title: Data Structures & Algorithms, Binary search trees lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-24
auditedCommit: b9c5380
scope: lesson dsa/binary-search-trees
standard: docs/SUBJECT_STANDARD.md
---

# DSA: Binary search trees lesson audit

## Verdict

The new Binary search trees lesson meets the standard for an agent draft once
F1 below is fixed, which this audit's commit does. It states the ordering rule
over whole subtrees, derives the sorted inorder walk from the binary trees
lesson, traces a hit, a miss and an insertion along one path, and shows from
the model how the insertion order decides the height: middle first, random
and sorted. Every node, path, height and average comes from the lab model.
Its eight-case attempt lab fails against the starter, and an independent
Python implementation agrees on 509 of 509 inputs. **P0 0, P1 0, P2 1 (fixed
here), P3 2.**

## What is present

From `pnpm subject:report dsa/binary-search-trees` at the audited commit: no
flags.

| Lesson              | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Model disclosure | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ------------------- | --: | --: | --: | ------: | ----------------- | ----------: | ---------------- | ----: | ------------------: | ------------------: | --------: | -------: |
| binary-search-trees |  30 |   3 |   5 |       3 | 2 (0)             |           4 | yes              |     2 |               4 (4) |               1 (1) |         8 |        4 |

`BstSearch` is used twice: the hit (line 116) and the miss with its insertion
inside the first disclosure (line 124). `BstShapes` sits inside the second
disclosure (line 154); `BstCost` (line 167) follows it, and `ChildrenOnly`
illustrates the pitfall (line 220).

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                                                                                                       |
| ----- | --- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | partial | The rule, sorted inorder, search, insertion, the cost of height and the validation pitfall are taught; removal gets one sentence and self-balancing trees one example, though deletion and balancing are common interview topics (F2, F3).   |
| C     | C2  | pass    | Removal and balancing are named as outside the page and pointed to Open Data Structures and `TreeMap`; nothing is half taught.                                                                                                               |
| C     | C3  | pass    | Prerequisite `dsa/binary-trees` (line 13), the previous lesson in the path; its nodes, height and inorder walk are reused, not re-taught.                                                                                                    |
| C     | C4  | pass    | 30 minutes, one mechanism (ordered search and insertion along one path, and what decides its length).                                                                                                                                        |
| C     | C5  | pass    | Shifting in a sorted array and the hash map's lack of order are linked to their lessons; traversal is linked to Binary trees.                                                                                                                |
| C     | C6  | pass    | One seven-key tree runs through the searches, the shapes, the example and card 02.                                                                                                                                                           |
| C     | C7  | n/a     | The DSA subject has no overview.                                                                                                                                                                                                             |
| C     | C8  | pass    | The topic moved from `planned` to `lessons` in `src/content/paths/dsa-foundations.yaml`.                                                                                                                                                     |
| L     | L1  | pass    | Concrete summary; three demonstrable objectives; `draft` / `agent`.                                                                                                                                                                          |
| L     | L2  | pass    | Five reasoning questions (the property and O(h), validation, sorted insertion, k-th smallest, tree versus hash map); one has a follow-up.                                                                                                    |
| L     | L3  | pass    | Sorted arrays and hash maps as the hook, signposts at forks as the analogy and "The analogy stops at who places the signs" (line 86). No other lesson uses it.                                                                               |
| L     | L4  | pass    | Binary search tree, left and right subtree, search and insertion are defined before use; each mechanism section has a figure.                                                                                                                |
| L     | L5  | pass    | Two predictions (lines 118, 147), both gated.                                                                                                                                                                                                |
| L     | L6  | partial | The miss, the insertion point and the chain sit in disclosures. At the audited commit the analogy said an unlucky order "builds one long road with every turn the same way", which hints at the second prediction's answer (F1, fixed here). |
| L     | L7  | pass    | The hit for 40 is shown before the prediction; the miss for 65 and the sorted build are worked from the model, with the build's 0 + 1 + … + 6 = 21 comparisons.                                                                              |
| L     | L8  | pass    | O(1) comparisons and no rebalancing are stated (line 207); duplicates, an empty tree, chains and the children-only pitfall (line 213) are covered and tested.                                                                                |
| L     | L9  | pass    | Disclosure at line 227; "The tests check" paragraph follows.                                                                                                                                                                                 |
| L     | L10 | pass    | `01 /` is `pnpm lab dsa/binary-search-trees`; `02 /` runs the lab's tests, where the learner adds `ceiling` and its assertions.                                                                                                              |
| L     | L11 | pass    | One ConceptCheck, three options, one correct, each explained.                                                                                                                                                                                |
| L     | L12 | pass    | Five recap bullets.                                                                                                                                                                                                                          |
| L     | L13 | pass    | Arrays, Hash maps and Binary trees are linked with what they teach; Binary trees' pitfall now links here.                                                                                                                                    |
| V     | V1  | pass    | `BstSearch` outlines the compared path and dashes the new leaf; `BstShapes` puts both orders side by side with their heights; `BstCost` tabulates three orders at three sizes.                                                               |
| V     | V2  | pass    | Every node, path, height and average comes from `labs/dsa/binary-search-trees/model.ts` and the binary trees model; the caption's 2 ln n is computed.                                                                                        |
| V     | V3  | pass    | No overflow at 390 or 1280 px in either theme, or without JavaScript (VERIFICATION.md).                                                                                                                                                      |
| V     | V4  | pass    | Each SVG has a title and a description naming the compared, inserted or flagged keys; the new leaf is dashed and the flagged node differs by outline as well as colour; the table has row and column headers.                                |
| V     | V5  | pass    | Static figures; the disclosures open without JavaScript.                                                                                                                                                                                     |
| V     | V6  | n/a     | No widget.                                                                                                                                                                                                                                   |
| V     | V7  | pass    | Captions start "Model:"; the random column says it averages 200 seeded orders.                                                                                                                                                               |
| V     | V8  | n/a     | No figure replaced.                                                                                                                                                                                                                          |
| E     | E1  | pass    | Displayed code is `model.ts` and `example.ts`.                                                                                                                                                                                               |
| E     | E2  | pass    | `binarySearchTreesExample()` is asserted with `toBe`.                                                                                                                                                                                        |
| E     | E3  | n/a     | No native evidence.                                                                                                                                                                                                                          |
| E     | E4  | n/a     | No measurements; the random averages are a seeded simulation.                                                                                                                                                                                |
| E     | E5  | n/a     | No measurements.                                                                                                                                                                                                                             |
| E     | E6  | n/a     | No owner-run tools.                                                                                                                                                                                                                          |
| E     | E7  | pass    | Paths, heights, averages and problem data were computed or checked, not typed; see Verification performed.                                                                                                                                   |
| E     | E8  | pass    | Opened on 2026-12-24: ODS 6.2 (property, search, addition, removal, Theorem 6.1), algs4 3.2 (about 2 ln N compares with random keys, inorder prints keys in order, cost proportional to height) and the `TreeMap` page (red-black, log(n)).  |
| E     | E9  | pass    | The lesson's statements about random orders are algs4's, and the simulation is labelled as one; the analytic formula the tests use is kept out of the prose.                                                                                 |
| E     | E10 | n/a     | No earlier record to correct.                                                                                                                                                                                                                |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                                                                                                                     |
| P     | P2  | pass    | Eight `unseen case` contracts; refusals expect `TypeError` for NaN and infinite keys and queries.                                                                                                                                            |
| P     | P3  | pass    | `pnpm lab dsa/binary-search-trees`: 8 of 8 failed against the starter.                                                                                                                                                                       |
| P     | P4  | pass    | `practice.test.ts` runs the contracts on `bstRun`; the Python implementation agreed on all 509 inputs.                                                                                                                                       |
| P     | P5  | pass    | The README's case (`[2, 1, 3]` with `[3, 4]`) and card 01's (`[10, 5, 15, 12]` with `[12, 11]`) are not hidden cases.                                                                                                                        |
| P     | P6  | pass    | README titled "Independent practice".                                                                                                                                                                                                        |
| P     | P7  | pass    | Search and Insert are the page's two operations; Validate is the pitfall's bounded check; Kth Smallest stops the sorted inorder walk early.                                                                                                  |
| W     | W1  | pass    | Draft status.                                                                                                                                                                                                                                |
| W     | W2  | pass    | "Binary search trees" was planned on main.                                                                                                                                                                                                   |
| W     | W3  | pass    | One lesson in the commit.                                                                                                                                                                                                                    |
| W     | W4  | pass    | Model and tests, contracts and cross-check, figures, then prose.                                                                                                                                                                             |
| W     | W5  | pass    | Full gate and screenshot review (VERIFICATION.md), and the gate rerun after F1's fix.                                                                                                                                                        |
| W     | W6  | pass    | VERIFICATION.md entries.                                                                                                                                                                                                                     |
| W     | W7  | pass    | Conventional commit.                                                                                                                                                                                                                         |
| W     | W8  | pass    | Owner items listed in VERIFICATION.md, below and in the pull request.                                                                                                                                                                        |
| W     | W9  | pass    | The path, the Binary trees link, and the practice and catalog tests were updated together.                                                                                                                                                   |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                                                                                                        |

## Findings

### F1 · P2. The analogy hinted at the second prediction (L6) — fixed

The hook said an unlucky order of arrivals "builds one long road with every
turn the same way". The second prediction asks what height increasing order
gives, and its answer is that chain. The sentence now says only that the order
of arrivals decides how long the roads become. Fixed in this audit's commit.

### F2 · P3. Removal is one sentence (C1)

Deleting a key, especially one with two children, is a common interview
question (LeetCode's Delete Node in a BST), and Open Data Structures 6.2 gives
the successor method. The page points there but does not teach it. Smallest
fix: a third practice card that implements removal with the smallest key of
the right subtree, or a short section if the owner wants it taught.

### F3 · P3. Self-balancing trees have no page (C1)

The page names `TreeMap`'s red-black tree as the way to guarantee O(log n),
but no page teaches rotations or any balanced tree. Smallest fix: a planning
decision on whether a balanced-trees page belongs in this path.

## Factual errors

None found at the audited commit. Every number is asserted by
`labs/dsa/binary-search-trees/model.test.ts`, and the cited claims were
checked against ODS 6.2, algs4 3.2 and the `TreeMap` page. The self-review
before this audit corrected three overstatements, recorded in
VERIFICATION.md.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

1. F1 is fixed in this commit.
2. F2 is a small addition the owner can choose.
3. F3 is a planning decision.

## Verification performed

`pnpm subject:report dsa/binary-search-trees` (no flags), `pnpm lab
dsa/binary-search-trees` (8 of 8 failed), `pnpm exec vitest run
labs/dsa/binary-search-trees/` (21 passed), the Python cross-check (509 of
509 agree), the full gate recorded in `docs/VERIFICATION.md` and its rerun
after F1's fix, `pnpm shots dsa/binary-search-trees` plus a Playwright capture
with every disclosure open at 1280 and 390 px in both themes and the page
without JavaScript (every image opened), the four problems checked against
LeetCode's GraphQL endpoint and NeetCode's list data, and the three cited
pages opened. Not checked: a real-device keyboard and screen-reader pass.
