---
title: Computer Networking, Chapter 8, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-28
auditedCommit: 52304e2
scope: chapter net-troubleshooting
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: Chapter 8 audit

## Verdict

Chapter 8, "Troubleshooting", meets the standard for an agent draft. Both planned pages are drafted, each with an attempt lab
of eight hidden cases, a scene, a recording, a single-lesson audit and a verification record. The first page teaches how to read what
passed on the wire, and the second how to get from there to a cause. **P0 0, P1 0, P2 0, P3 5.**

## What is present

From `pnpm subject:report computer-networking#net-troubleshooting` at the audited commit: one chapter, two lessons, no planned topics, and one flag: the capstone has
no "The analogy stops at". That follows the approved outline. Together 55
minutes and 16 hidden contract cases. Two recordings are compared on every check, `capture.txt` and `failures.txt`, and one timed capture was recorded with its provenance. The compared ones were repeated at
least 24 times beside busy loops first. Both models were compared with a second implementation on more than 34,000 distinct random cases, and with the recordings.

| Lesson            | Min | Obj |  IQ | Src | Predict (ungated) | Check-after | Model disclosure | Cards | Checks | Recap | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ----------------- | --: | --: | --: | --: | ----------------- | ----------: | ---------------- | ----: | -----: | ----: | ------------------- | ------------------- | --------: | -------: |
| packet-captures   |  25 |   3 |   5 |   4 | 3 (0)             |           4 | yes              |     2 |      1 |     5 | 2 (2)               | 1 (1)               |         8 |        0 |
| network-diagnosis |  30 |   3 |   5 |   4 | 2 (0)             |           3 | yes              |     2 |      1 |     5 | 2 (2)               | 1 (1)               |         8 |        0 |

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                           |
| ----- | --- | ------- | -------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | The proposal's two units are covered, with its hidden cases and all five failures.                                               |
| C     | C2  | pass    | Metrics, tracing and incident work are left to other subjects.                                                                   |
| C     | C3  | pass    | The capstone needs pages from all earlier chapters. The build validated them.                                                    |
| C     | C4  | pass    | 25 and 30 minutes.                                                                                                               |
| C     | C5  | pass    | Every mechanism is linked and none is taught again. The three limits of a sender are compared only here, as the outline decided. |
| C     | C6  | pass    | The shop is captured, and then fails.                                                                                            |
| C     | C7  | pass    | The overview promises to end with failures from captures and connection state, and the chapter does that.                        |
| C     | C8  | pass    | The path section equals the outline. With it, nothing in the subject is left planned.                                            |
| L     | L1  | pass    | Three objectives each; registered tags; `draft` / `agent`.                                                                       |
| L     | L2  | pass    | Five reasoning questions per page.                                                                                               |
| L     | L3  | partial | A flight recorder on the first page. The second has none, by decision of the outline.                                            |
| L     | L4  | partial | Mixed connections, and captures on either side of a balancer, have no figure (F1).                                               |
| L     | L5  | pass    | Two predictions with disclosures and two in the scene, then one and five.                                                        |
| L     | L6  | pass    | No ungated predictions.                                                                                                          |
| L     | L7  | pass    | Ten recorded packets, a recorded HTTPS request, and five recorded failures.                                                      |
| L     | L8  | pass    | Filters that are too narrow, an ACK that is no answer, and a message that names the messenger.                                   |
| L     | L9  | pass    | Tested-model disclosure and "The tests" on every page.                                                                           |
| L     | L10 | pass    | `01 /` is `pnpm lab`; `02 /` is decided on paper and explained.                                                                  |
| L     | L11 | pass    | One ConceptCheck with three explained options each.                                                                              |
| L     | L12 | pass    | Five recap points each.                                                                                                          |
| L     | L13 | pass    | The capstone links eight pages.                                                                                                  |
| V     | V1  | pass    | Scenes for two captures and for how far a request got, bars for phases, a path of questions.                                     |
| V     | V2  | pass    | Every figure and scene imports its values from `labs/`.                                                                          |
| V     | V3  | pass    | Captures at 390 and 1280 px in both themes; the browser tests read every page without JavaScript.                                |
| V     | V4  | pass    | Names, numbers and marks carry the meaning besides colour.                                                                       |
| V     | V5  | pass    | One scene per page; all else is static.                                                                                          |
| V     | V6  | pass    | The scene player is the shared component; its keyboard test ran for every scene.                                                 |
| V     | V7  | pass    | The one invented set of times is given as an exercise.                                                                           |
| V     | V8  | n/a     | no figure replaced.                                                                                                              |
| E     | E1  | pass    | Code shown is imported from `labs/` with `?raw`.                                                                                 |
| E     | E2  | pass    | Every verified output is asserted.                                                                                               |
| E     | E3  | pass    | Three recordings.                                                                                                                |
| E     | E4  | pass    | One timed capture on a machine with other work. The tests assert only wide limits.                                               |
| E     | E5  | pass    | Every page names its tools and what the model leaves out.                                                                        |
| E     | E6  | pass    | No new tool was added; the scripts are skipped without the existing ones.                                                        |
| E     | E7  | pass    | The single-lesson audits checked the numbers against the tests and recordings.                                                   |
| E     | E8  | pass    | Every cited page was opened while drafting.                                                                                      |
| E     | E9  | partial | Two statements in the capstone, and the harmless reset, rest on experience or on repeats that are not recorded (F2, F3).         |
| E     | E10 | pass    | Nothing earlier contradicted these pages.                                                                                        |
| P     | P1  | pass    | Every lab has contracts, starter, attempt test, practice test, model tests and README.                                           |
| P     | P2  | pass    | Eight `unseen case` contracts each, with refusals.                                                                               |
| P     | P3  | pass    | `pnpm lab` failed 8 of 8 against each starter, run again for this audit.                                                         |
| P     | P4  | pass    | Both models were compared with a second implementation, and read the recorded text of `tcpdump`.                                 |
| P     | P5  | pass    | The kinds of failure repeat in the hidden cases, as the outline asks. No worked numbers do.                                      |
| P     | P6  | pass    | All READMEs are titled "Independent practice".                                                                                   |
| P     | P7  | n/a     | no problem fits.                                                                                                                 |
| W     | W1  | pass    | Draft status throughout.                                                                                                         |
| W     | W2  | pass    | All topics were planned on main.                                                                                                 |
| W     | W3  | pass    | One lesson per commit. The single-lesson audits follow in commits of their own.                                                  |
| W     | W4  | pass    | Models and recordings first, then figures, then prose.                                                                           |
| W     | W5  | pass    | Full gate on every lesson, with its audit in the same tree; screenshot review on every page.                                     |
| W     | W6  | pass    | VERIFICATION.md entries for every draft.                                                                                         |
| W     | W7  | pass    | Conventional commits.                                                                                                            |
| W     | W8  | pass    | Owner items are listed in each entry and in the pull request.                                                                    |
| W     | W9  | pass    | The path, the native README and the chapter list of the browser tests were updated.                                              |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                            |

## Findings

### F1 · P3. Two points without a figure (L4)

Two mixed connections taken apart, and captures on both sides of a balancer. Skill: enhance-lesson.

### F2 · P3. The congestion window is not recorded in `ss` (E9)

The capstone compares three limits and has recorded evidence for two.

### F3 · P3. The harmless reset is described, not recorded (E7)

It came in 28 of 30 repeats.

### F4 · P3. The capstone's table can be typed in (P2)

A harder card could start from raw captures.

### F5 · P3. No failure with two causes (E5)

The page says that they exist.

## Factual errors

None left. The repeats under load found one recording that was not stable, and a first recording of the idle limit did not fail at all. Both are named in the single-lesson audits.

## Report flags that are not findings

L3, network-diagnosis: the approved outline gives the capstone no analogy. It uses the limits of the earlier ones.

## Standard feedback

None.

## Recommended sequence

1. F2, a small addition to an existing recording.
2. F1.
3. F4 and F5 together, as one more practice card.
4. F3 as it is.

## Verification performed

`pnpm subject:report computer-networking#net-troubleshooting` (one flag, explained). Both lessons were read and compared with the proposal's entries, its duplication
table and the subject overview. The two labs were run together: all 41 model, practice and scene tests passed, and every
`pnpm lab` case failed on its starter. The full gate was run on a tree that contains this file, as VERIFICATION.md records.
Not checked: a real-device keyboard and screen-reader pass.
