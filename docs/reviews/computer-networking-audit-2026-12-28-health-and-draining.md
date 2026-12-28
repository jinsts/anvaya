---
title: Computer Networking, Health checks and draining lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-28
auditedCommit: 38c8c68
scope: lesson computer-networking/health-and-draining
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: Health checks and draining lesson audit

## Verdict

The lesson meets the standard for an agent draft. The model agrees with a second implementation on 39,460 distinct random cases, and two real deploys were recorded, one that loses three requests and one that loses none. Nothing blocks the owner's review. **P0 0, P1 0, P2 0, P3 3.**

## What is present

From `pnpm subject:report computer-networking/health-and-draining` at the audited commit: no flags.

| Lesson              | Min | Obj |  IQ | Src | Predict (ungated) | Check-after | Model disclosure | Cards | Checks | Recap | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ------------------- | --: | --: | --: | --: | ----------------- | ----------: | ---------------- | ----: | -----: | ----: | ------------------- | ------------------- | --------: | -------: |
| health-and-draining |  20 |   3 |   5 |   4 | 3 (0)             |           4 | yes              |     2 |      1 |     5 | 2 (2)               | 1 (1)               |         8 |        0 |

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                              |
| ----- | --- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | Active and passive checks, thresholds, slow start, draining, liveness and readiness, as the proposal lists.                                                         |
| C     | C2  | pass    | Idle connections belong to the next page.                                                                                                                           |
| C     | C3  | pass    | Needs load balancing and signals, both earlier.                                                                                                                     |
| C     | C4  | pass    | 20 minutes. One idea: the balancer notices late, so whoever leaves has to wait for it.                                                                              |
| C     | C5  | pass    | Signals and dispositions stay with the operating systems page.                                                                                                      |
| C     | C6  | pass    | The shop and its backends A and B.                                                                                                                                  |
| C     | C7  | n/a     | judged in the chapter audit.                                                                                                                                        |
| C     | C8  | pass    | The topic moved from `planned` to `lessons`.                                                                                                                        |
| L     | L1  | pass    | Concrete summary, three demonstrable objectives, `draft` and `agent`.                                                                                               |
| L     | L2  | pass    | Five reasoning questions, two with a follow-up.                                                                                                                     |
| L     | L3  | pass    | Errors with every deploy, a till that closes, and "The analogy stops at the sign". The proposal said checkout lane; the checkout was already used on the HTTP page. |
| L     | L4  | partial | Liveness and readiness have a table, and long-lived connections only text (F1).                                                                                     |
| L     | L5  | pass    | Two predictions with a disclosure, and two in the scene.                                                                                                            |
| L     | L6  | pass    | The timeline and the second recording are only inside disclosures.                                                                                                  |
| L     | L7  | pass    | A backend that hangs for ten seconds, and one plan for each way to stop.                                                                                            |
| L     | L8  | pass    | The time limit and connections that never end.                                                                                                                      |
| L     | L9  | pass    | Model disclosure, then "The tests check".                                                                                                                           |
| L     | L10 | pass    | `01 /` is the lab; `02 /` puts a drain into 30 seconds.                                                                                                             |
| L     | L11 | pass    | One ConceptCheck with three explained options.                                                                                                                      |
| L     | L12 | pass    | Five bullets.                                                                                                                                                       |
| L     | L13 | pass    | Links back to load balancing, signals and compiling at run time.                                                                                                    |
| V     | V1  | pass    | A scene for the order of events, a step line for the share.                                                                                                         |
| V     | V2  | pass    | Both compute their values from the tested model and plan.                                                                                                           |
| V     | V3  | pass    | No overflow at 390 or 1280 px, checked in both themes.                                                                                                              |
| V     | V4  | pass    | Checks are ticks and crosses, not only colours, and the platforms of the scene are named.                                                                           |
| V     | V5  | pass    | One scene; the line is static.                                                                                                                                      |
| V     | V6  | pass    | The scene is the shared player: buttons, keys and a text version of every step.                                                                                     |
| V     | V7  | pass    | The times of the scene are labelled as invented.                                                                                                                    |
| V     | V8  | n/a     | nothing replaced.                                                                                                                                                   |
| E     | E1  | pass    | Model, example, script and programs are imported.                                                                                                                   |
| E     | E2  | pass    | The output is asserted exactly.                                                                                                                                     |
| E     | E3  | pass    | `deploy.txt` is compared on every native check.                                                                                                                     |
| E     | E4  | n/a     | no measurement of time.                                                                                                                                             |
| E     | E5  | pass    | The page names the programs, and says that the script asks for each check itself.                                                                                   |
| E     | E6  | pass    | The runner needs unshare, iproute2 and curl, and skips without them.                                                                                                |
| E     | E7  | pass    | What each deploy lost and kept is checked in a test.                                                                                                                |
| E     | E8  | pass    | RFC 9110, 9112 and 9113 and the Node.js page were opened.                                                                                                           |
| E     | E9  | partial | Ejection, slow start and the usual time limits are general experience (F2).                                                                                         |
| E     | E10 | n/a     | nothing to correct.                                                                                                                                                 |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                                            |
| P     | P2  | pass    | Eight cases, one with three refusals.                                                                                                                               |
| P     | P3  | pass    | 8 of 8 failed against the starter.                                                                                                                                  |
| P     | P4  | pass    | `practice.test.ts`, and a second implementation in Python that treats checks and answers in separate passes.                                                        |
| P     | P5  | pass    | The hang of the worked case, the README example and the predictions of the cards are in no hidden case.                                                             |
| P     | P6  | pass    | Titled "Independent practice".                                                                                                                                      |
| P     | P7  | n/a     | no problem fits.                                                                                                                                                    |
| W     | W1  | pass    | Draft.                                                                                                                                                              |
| W     | W2  | pass    | Planned on main.                                                                                                                                                    |
| W     | W3  | pass    | One lesson in the commit.                                                                                                                                           |
| W     | W4  | pass    | Lab and recording, figures, then prose.                                                                                                                             |
| W     | W5  | pass    | Full gate and screenshot review.                                                                                                                                    |
| W     | W6  | pass    | VERIFICATION.md entry.                                                                                                                                              |
| W     | W7  | pass    | Conventional commit.                                                                                                                                                |
| W     | W8  | pass    | Owner items below and in VERIFICATION.md.                                                                                                                           |
| W     | W9  | pass    | Path updated.                                                                                                                                                       |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                               |

## Findings

### F1 · P3. No figure for connections that stay open (L4)

A small sequence with GOAWAY would show how HTTP/2 drains. Skill: enhance-lesson.

### F2 · P3. Products are described from experience (E9)

Ejection, slow start, retries by the balancer and limits of 10 or 30 seconds. The SRE book and the
Builders' Library are registered, but their sites could not be opened from this environment.

### F3 · P3. The recorded checks have no clock (E3)

The script asks for each check, so the recording is the same every time but does not show how late a real balancer
notices. The page says so, and the timeline shows it from the model.

## Factual errors

None left. The first version of the recording script never ended, because the runner stops at unset variables; it was fixed before anything was recorded.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

F2 when the sites can be opened, then F1.

## Verification performed

`pnpm subject:report computer-networking/health-and-draining` (no flags), `pnpm lab computer-networking/health-and-draining` (8 of 8
failed), the lab's 17 tests, two runs of 20,000 random cases against a second implementation (39,460 distinct, none different), 36 repeats of the recording beside five busy
loops, the full gate recorded in `docs/VERIFICATION.md`, which included this file, and captures of every figure
and several scene steps at 1280 and 390 px in both themes. The cited pages were opened. Not checked: a real-device
keyboard and screen-reader pass.
