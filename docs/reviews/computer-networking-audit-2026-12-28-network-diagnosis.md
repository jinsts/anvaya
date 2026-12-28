---
title: Computer Networking, Network diagnosis lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-28
auditedCommit: 52304e2
scope: lesson computer-networking/network-diagnosis
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: Network diagnosis lesson audit

## Verdict

The lesson meets the standard for an agent draft. Five real failures were recorded, a test reads them by program, and the model comes to the diagnosis that the text gives. It agrees with a second implementation on more than 34,000 distinct random cases. Nothing blocks the owner's review. **P0 0, P1 0, P2 0, P3 3.**

## What is present

From `pnpm subject:report computer-networking/network-diagnosis` at the audited commit: no flags.

| Lesson            | Min | Obj |  IQ | Src | Predict (ungated) | Check-after | Model disclosure | Cards | Checks | Recap | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ----------------- | --: | --: | --: | --: | ----------------- | ----------: | ---------------- | ----: | -----: | ----: | ------------------- | ------------------- | --------: | -------: |
| network-diagnosis |  30 |   3 |   5 |   4 | 2 (0)             |           3 | yes              |     2 |      1 |     5 | 2 (2)               | 1 (1)               |         8 |        0 |

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                                                                 |
| ----- | --- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| C     | C1  | pass    | The method, five failures, the three limits of a sender, and how to test a diagnosis, as the proposal lists.                                                                                           |
| C     | C2  | pass    | Metrics, tracing and incident work belong to other subjects.                                                                                                                                           |
| C     | C3  | pass    | Needs captures, pools, certificates, DNS and congestion control, all earlier.                                                                                                                          |
| C     | C4  | pass    | 30 minutes, one method.                                                                                                                                                                                |
| C     | C5  | pass    | No mechanism is taught again; each is linked to its own page.                                                                                                                                          |
| C     | C6  | pass    | The shop of the subject fails in five ways.                                                                                                                                                            |
| C     | C7  | n/a     | judged in the chapter audit.                                                                                                                                                                           |
| C     | C8  | pass    | The topic moved from `planned` to `lessons`.                                                                                                                                                           |
| L     | L1  | pass    | Concrete summary, three demonstrable objectives, `draft` and `agent`.                                                                                                                                  |
| L     | L2  | pass    | Five reasoning questions, two with follow-ups.                                                                                                                                                         |
| L     | L3  | partial | A scenario, but no comparison of its own and no "The analogy stops at". The approved outline asks for that: the page uses the limits of the earlier analogies. The report's flag is explained by this. |
| L     | L4  | pass    | Every section has a figure, a recording or a table.                                                                                                                                                    |
| L     | L5  | pass    | Five predictions in the scene and one with a disclosure.                                                                                                                                               |
| L     | L6  | pass    | The path of questions names the five failures, and comes after the scene that asks for them.                                                                                                           |
| L     | L7  | pass    | Five recorded failures, and one slow request with numbers.                                                                                                                                             |
| L     | L8  | pass    | A message that names the messenger, more of the wrong thing, and what would refute a diagnosis.                                                                                                        |
| L     | L9  | pass    | Model disclosure, then "The tests check".                                                                                                                                                              |
| L     | L10 | pass    | `01 /` is the lab; `02 /` is a failure from daily work.                                                                                                                                                |
| L     | L11 | pass    | One ConceptCheck with three explained options.                                                                                                                                                         |
| L     | L12 | pass    | Five bullets.                                                                                                                                                                                          |
| L     | L13 | pass    | Links back to eight pages.                                                                                                                                                                             |
| V     | V1  | pass    | A scene for how far each request got, a path of questions, a table for the three limits.                                                                                                               |
| V     | V2  | pass    | The scene and the components in the path come from the tested model. The questions themselves are written by hand.                                                                                     |
| V     | V3  | pass    | No overflow at 390 or 1280 px, checked in both themes.                                                                                                                                                 |
| V     | V4  | pass    | Failures carry a number and passed phases the word "ok".                                                                                                                                               |
| V     | V5  | pass    | One scene; the path is static HTML.                                                                                                                                                                    |
| V     | V6  | pass    | The scene is the shared player: buttons, keys and a text version of every step.                                                                                                                        |
| V     | V7  | pass    | The numbers of the slow request are an exercise, not a measurement.                                                                                                                                    |
| V     | V8  | n/a     | nothing replaced.                                                                                                                                                                                      |
| E     | E1  | pass    | Model, example, script and programs are imported.                                                                                                                                                      |
| E     | E2  | pass    | The output is asserted exactly.                                                                                                                                                                        |
| E     | E3  | pass    | `failures.txt` is compared on every native check.                                                                                                                                                      |
| E     | E4  | n/a     | no measurement of time.                                                                                                                                                                                |
| E     | E5  | pass    | The page says that the firewall's limit is far shorter than usual, and why.                                                                                                                            |
| E     | E6  | pass    | The runner needs unshare, iproute2, nft, tcpdump, curl, dig and openssl, and skips without them.                                                                                                       |
| E     | E7  | pass    | Each recorded failure is read by a test and given to the model.                                                                                                                                        |
| E     | E8  | pass    | pcap-filter(7), ss(8), RFC 9293 and RFC 9499 were opened. RFC 9499 replaces RFC 8499.                                                                                                                  |
| E     | E9  | partial | That firewalls remember silent connections for minutes or longer, and the sign of a small congestion window in `ss`, are general experience (F2).                                                      |
| E     | E10 | n/a     | nothing to correct.                                                                                                                                                                                    |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                                                                               |
| P     | P2  | pass    | Eight cases, one with three refusals.                                                                                                                                                                  |
| P     | P3  | pass    | 8 of 8 failed against the starter.                                                                                                                                                                     |
| P     | P4  | pass    | `practice.test.ts`, a second implementation in Python that reads the README's table as data, and the five recordings.                                                                                  |
| P     | P5  | pass    | The five kinds of failure are in the hidden cases, as the outline asks, with other details and times. The worked numbers are in none.                                                                  |
| P     | P6  | pass    | Titled "Independent practice".                                                                                                                                                                         |
| P     | P7  | n/a     | no problem fits.                                                                                                                                                                                       |
| W     | W1  | pass    | Draft.                                                                                                                                                                                                 |
| W     | W2  | pass    | Planned on main.                                                                                                                                                                                       |
| W     | W3  | pass    | One lesson in the commit.                                                                                                                                                                              |
| W     | W4  | pass    | Lab and recording, figures, then prose.                                                                                                                                                                |
| W     | W5  | pass    | Full gate and screenshot review.                                                                                                                                                                       |
| W     | W6  | pass    | VERIFICATION.md entry.                                                                                                                                                                                 |
| W     | W7  | pass    | Conventional commit.                                                                                                                                                                                   |
| W     | W8  | pass    | Owner items below and in VERIFICATION.md.                                                                                                                                                              |
| W     | W9  | pass    | Path updated.                                                                                                                                                                                          |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                                                                  |

## Findings

### F1 · P3. The README gives the whole table (P2)

A learner can type it in without having understood it. The hidden cases on slow requests and the refusals still need thought. A second card with
raw captures instead of prepared evidence would be harder. Skill: enhance-lesson.

### F2 · P3. No recorded sender at its congestion window (E9)

Two of the three limits are recorded with `ss`, on this page and on page 10. The third is described from ss(8) and page 12.

### F3 · P3. One cause at a time (E5)

The page says that real failures can have two. A sixth recording with two causes would show it.

## Factual errors

None left. In a first recording, Node's own keep-alive probe met the firewall before the second request did, so the client opened a new connection and nothing failed. The probe is now later than the pause.

## Report flags that are not findings

L3: the approved outline gives this page no analogy. It uses the limits of the earlier ones.

## Standard feedback

None.

## Recommended sequence

F2, then F1.

## Verification performed

`pnpm subject:report computer-networking/network-diagnosis` (one flag, L3, explained above), `pnpm lab computer-networking/network-diagnosis` (8 of 8
failed), the lab's 20 tests, two runs of 20,000 random cases against a second implementation (17,143 and 17,061 distinct, none different), 24 repeats of the recording beside five busy
loops, the full gate recorded in `docs/VERIFICATION.md`, which included this file, and captures of every figure
and several scene steps at 1280 and 390 px in both themes. The cited pages were opened. Not checked: a real-device
keyboard and screen-reader pass.
