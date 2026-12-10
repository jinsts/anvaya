---
title: Data Structures & Algorithms, Hash Maps lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-10
auditedCommit: 5084ef9
scope: lesson dsa/hash-maps
standard: docs/SUBJECT_STANDARD.md
---

# DSA: Hash Maps lesson audit

## Verdict

The rewritten Hash Maps lesson meets the standard for an agent draft and can
leave the legacy exceptions. Before this change it had no attempt lab, no
figure, no tested model disclosure and no concept check. It now traces one
running example (four words in four buckets, then a fifth that doubles the
table) through a figure computed by the lab model, gates both predictions, and
has a nine-case attempt lab that the reference passes and the starter fails.
No P0, P1 or P2 was found. **P0 0, P1 0, P2 0, P3 4.**

## What is present

From `pnpm subject:report dsa/hash-maps` on the upgrade branch: no flags.

| Lesson    | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Model disclosure | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| --------- | --: | --: | --: | ------: | ----------------- | ----------: | ---------------- | ----: | ------------------: | ------------------: | --------: | -------: |
| hash-maps |  30 |   3 |   5 |       3 | 2 (0)             |           4 | yes              |     2 |               1 (1) |               1 (1) |         9 |        9 |

`BucketChains` is used twice: the four-bucket table in the body (line 94) and
the eight-bucket table inside the second prediction's disclosure (line 147).

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                                                                                            |
| ----- | --- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | Hash, bucket, chain, collision, equality, load factor, resize and the assumptions behind expected O(1); open addressing and its deletion marker are named.                                                                        |
| C     | C2  | pass    | Ordered maps and range queries are pointed to sorted arrays and trees; the JavaScript `Map` callout separates the interface from the model.                                                                                       |
| C     | C3  | pass    | Prerequisite `dsa/arrays`, linked in the hook (line 72).                                                                                                                                                                          |
| C     | C4  | pass    | 30 minutes (about 1,700 words, one prediction-heavy figure and two practice tasks), one mechanism.                                                                                                                                |
| C     | C5  | pass    | Doubling's amortized argument is referred to the arrays lesson, not re-derived.                                                                                                                                                   |
| C     | C6  | partial | One word-count example runs through the hook, figure, predictions and verified output, but it does not continue the arrays lesson's readings (F2).                                                                                |
| C     | C7  | n/a     | The DSA subject has no overview yet.                                                                                                                                                                                              |
| C     | C8  | pass    | Path sections are the outline.                                                                                                                                                                                                    |
| L     | L1  | pass    | New concrete summary; three demonstrable objectives; draft status.                                                                                                                                                                |
| L     | L2  | pass    | Five questions kept from the legacy page; each agrees with the rewritten body and states assumptions.                                                                                                                             |
| L     | L3  | pass    | Word-count hook, recipe-box analogy, "The analogy stops at growth" (line 80); no other lesson uses a recipe box.                                                                                                                  |
| L     | L4  | pass    | Each mechanism section defines hash, bucket, chain, collision and load factor before use; the callout separates model from runtime.                                                                                               |
| L     | L5  | pass    | Two predictions (lines 101, 140), both gated.                                                                                                                                                                                     |
| L     | L6  | pass    | The eight-bucket figure, which answers the second prediction, sits inside its disclosure; the first figure shows only the inputs to the first prediction.                                                                         |
| L     | L7  | pass    | The lookups of `list` and `tree` and the resize are computed by the model and asserted.                                                                                                                                           |
| L     | L8  | pass    | "What expected O(1) assumes" states spread, bounded load and constant-cost keys, and works the all-in-one-bucket failure.                                                                                                         |
| L     | L9  | pass    | Disclosure at line 186; "The tests check" at line 201.                                                                                                                                                                            |
| L     | L10 | pass    | `01 /` is `pnpm lab dsa/hash-maps`; `02 /` runs the lab's tests, where the learner adds an assertion.                                                                                                                             |
| L     | L11 | pass    | One ConceptCheck, three options, one correct, each explained.                                                                                                                                                                     |
| L     | L12 | pass    | Five recap bullets.                                                                                                                                                                                                               |
| L     | L13 | pass    | The link to arrays names indexed access, which that lesson teaches.                                                                                                                                                               |
| V     | V1  | pass    | The bucket figure draws real table state.                                                                                                                                                                                         |
| V     | V2  | pass    | Every word, hash, remainder and chain comes from `labs/dsa/hash-maps/model.ts`.                                                                                                                                                   |
| V     | V3  | pass    | `pnpm shots`: overflow 0 px and no console errors at 1280 and 390 px in both themes; the disclosure figure was captured separately in all four states.                                                                            |
| V     | V4  | pass    | Ordered lists with labels; chains are shown by order and arrows, not colour.                                                                                                                                                      |
| V     | V5  | pass    | No widget; the figures are static HTML and the disclosure opens without JavaScript.                                                                                                                                               |
| V     | V6  | n/a     | No interactive widget.                                                                                                                                                                                                            |
| V     | V7  | pass    | Captions say "Model"; the hash function is stated in the prose.                                                                                                                                                                   |
| V     | V8  | pass    | The old `example.test.ts` was folded into `model.test.ts`; no figure was replaced.                                                                                                                                                |
| E     | E1  | pass    | Displayed code is `model.ts` and `example.ts`.                                                                                                                                                                                    |
| E     | E2  | pass    | The verified output is asserted with `toBe`.                                                                                                                                                                                      |
| E     | E3  | n/a     | No native evidence.                                                                                                                                                                                                               |
| E     | E4  | n/a     | No measurements.                                                                                                                                                                                                                  |
| E     | E5  | n/a     | No measurements.                                                                                                                                                                                                                  |
| E     | E6  | n/a     | No owner-run tools.                                                                                                                                                                                                               |
| E     | E7  | pass    | Every hash and layout was computed by the model and independently in Python.                                                                                                                                                      |
| E     | E8  | pass    | ODS 5.1 (array of lists, growth when `n + 1 > t.length` by doubling and reinserting, `find` compares with `equals`, expected list length lemma), ODS 5.2 (the `del` marker) and ECMAScript Map objects were opened on 2026-12-09. |
| E     | E9  | pass    | Numbers in prose (113762, 3568542, 106079; two comparisons; `[[], [], [6], [3, 11]]`; six comparisons) are asserted in `model.test.ts`.                                                                                           |
| E     | E10 | pass    | The standard's known exceptions get a dated sentence.                                                                                                                                                                             |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                                                                                                          |
| P     | P2  | pass    | Nine `unseen case` contracts: collisions, one resize, duplicates, two resizes at load 0.5, rehash order, empty input, no mutation and two refusal kinds, each expecting `RangeError`.                                             |
| P     | P3  | pass    | `pnpm lab dsa/hash-maps`: 9 of 9 failed against the starter.                                                                                                                                                                      |
| P     | P4  | pass    | `practice.test.ts` runs the contracts on `chainedBuckets`; the cases were recomputed by an independent Python implementation.                                                                                                     |
| P     | P5  | pass    | The README's worked case (`[2, 6, 7]`) and the card's prediction (`[3, 11, 6]`) match no hidden case.                                                                                                                             |
| P     | P6  | pass    | README titled "Independent practice".                                                                                                                                                                                             |
| P     | P7  | partial | Seven problems apply key lookup directly; LRU Cache and LFU Cache also need a linked list, which is planned but not yet drafted (F1).                                                                                             |
| W     | W1  | pass    | Draft status unchanged.                                                                                                                                                                                                           |
| W     | W2  | pass    | Required by the standard's known exceptions.                                                                                                                                                                                      |
| W     | W3  | pass    | One lesson in the change.                                                                                                                                                                                                         |
| W     | W4  | pass    | Model and tests, contracts and cross-check, figure, then prose.                                                                                                                                                                   |
| W     | W5  | pass    | Full gate and screenshot review (VERIFICATION.md).                                                                                                                                                                                |
| W     | W6  | pass    | VERIFICATION.md entry.                                                                                                                                                                                                            |
| W     | W7  | pass    | Conventional commit.                                                                                                                                                                                                              |
| W     | W8  | pass    | Owner items listed below and in the pull request.                                                                                                                                                                                 |
| W     | W9  | pass    | Legacy list and the standard updated together.                                                                                                                                                                                    |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                                                                                             |

## Findings

### F1 · P3. LRU and LFU Cache need a linked list as well (P7)

Both problems need a hash map from key to node, which this lesson teaches, and
a doubly linked list to order the entries, which "Linked lists" will teach.
They also link the architecture cache lesson. Smallest fix: add
`dsa/linked-lists` to their `lessons` when that lesson is drafted.

### F2 · P3. The running thread changes at this lesson (C6)

Arrays uses the readings `[12, 24, 36, 48]`; this lesson counts words. A word
count suits string hashing better, so the change is deliberate, but a one-line
bridge (counting repeated readings) would connect the two. Owner's call.

### F3 · P3. Open addressing is described, not practised (C1)

The page names probing and the deletion marker, cited to ODS 5.2, and an
interview question asks about it, but there is no figure or lab. Adding them
would push the page past 30 minutes; it could be its own later page if the
owner wants it.

### F4 · P3. The string hash is a teaching hash (L8)

`h = 31·h + code` is easy to compute by hand but spreads poorly for some
inputs. The prose says real tables mix all of a key's bits (card 02's reveal)
but does not name a production hash. That is acceptable for this level.

## Factual errors

None found. Every number is asserted by `labs/dsa/hash-maps/model.test.ts`;
the cost claims and the JavaScript claims were checked against the three cited
pages.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

1. F1 when Linked lists is drafted.
2. F2 and F3 only if the owner wants them.

## Verification performed

`pnpm subject:report dsa/hash-maps` (no flags), `pnpm lab dsa/hash-maps` (9 of
9 failed), `pnpm vitest run labs/dsa/hash-maps/` (23 passed), the full gate
recorded in `docs/VERIFICATION.md`, `pnpm shots dsa/hash-maps` plus a Playwright
capture of the eight-bucket figure inside its disclosure at 1280 and 390 px in
both themes, every image opened, the nine linked problems checked against
LeetCode's GraphQL endpoint and NeetCode's list data, and the three cited pages
opened. Not checked: a real-device keyboard and screen-reader pass.
