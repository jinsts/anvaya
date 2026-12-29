---
title: Computer Networking, HTTP caching lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-28
auditedCommit: c9977d1
scope: lesson computer-networking/http-caching
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: HTTP caching lesson audit

## Verdict

The lesson meets the standard for an agent draft. The model agrees with a second implementation on 39,811 distinct random cases, and with a small cache that was recorded behind real requests. Nothing blocks the owner's review. **P0 0, P1 0, P2 0, P3 2.**

## What is present

From `pnpm subject:report computer-networking/http-caching` at the audited commit: no flags.

| Lesson       | Min | Obj |  IQ | Src | Predict (ungated) | Check-after | Model disclosure | Cards | Checks | Recap | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ------------ | --: | --: | --: | --: | ----------------- | ----------: | ---------------- | ----: | -----: | ----: | ------------------- | ------------------- | --------: | -------: |
| http-caching |  25 |   3 |   5 |   5 | 2 (0)             |           3 | yes              |     2 |      1 |     5 | 2 (2)               | 1 (1)               |         8 |        0 |

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                            |
| ----- | --- | ------- | --------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | Freshness, validation, private and shared caches, `Vary`, and what a hit ratio is worth, as the proposal lists.                   |
| C     | C2  | pass    | Caches inside a processor and in front of a database belong to other subjects.                                                    |
| C     | C3  | pass    | Needs HTTP/1.1 and latency, both earlier.                                                                                         |
| C     | C4  | pass    | 25 minutes, one mechanism.                                                                                                        |
| C     | C5  | pass    | The age of a DNS answer stays on its page. Connections kept to the origin are linked to the page on pools.                        |
| C     | C6  | pass    | The prices of the shop change.                                                                                                    |
| C     | C7  | n/a     | judged in the chapter audit.                                                                                                      |
| C     | C8  | pass    | The topic moved from `planned` to `lessons`.                                                                                      |
| L     | L1  | pass    | Concrete summary, three demonstrable objectives, `draft` and `agent`.                                                             |
| L     | L2  | pass    | Five reasoning questions, two with follow-ups.                                                                                    |
| L     | L3  | pass    | A fixed bug that customers still see, dated papers, and "The analogy stops at an old paper".                                      |
| L     | L4  | partial | `Vary` has a recording and no figure (F1).                                                                                        |
| L     | L5  | pass    | One prediction with a disclosure, and two in the scene.                                                                           |
| L     | L6  | pass    | The time line is only inside its disclosure.                                                                                      |
| L     | L7  | pass    | A price list that may be used for 60 s and changes at 90, and one page with two rules.                                            |
| L     | L8  | pass    | `no-cache` misread, no rule at all, and one answer for all users.                                                                 |
| L     | L9  | pass    | Model disclosure, then "The tests check".                                                                                         |
| L     | L10 | pass    | `01 /` is the lab; `02 /` plans a change for an exact moment.                                                                     |
| L     | L11 | pass    | One ConceptCheck with three explained options.                                                                                    |
| L     | L12 | pass    | Five bullets.                                                                                                                     |
| L     | L13 | pass    | Links back to latency, TLS and pools.                                                                                             |
| V     | V1  | pass    | Bars for the lifetime, a scene for the copies on the way.                                                                         |
| V     | V2  | pass    | Both compute their values from the tested models.                                                                                 |
| V     | V3  | pass    | No overflow at 390 or 1280 px, checked in both themes.                                                                            |
| V     | V4  | pass    | The old answer is underlined and named in the key, and each copy carries its version.                                             |
| V     | V5  | pass    | One scene; the time line is static.                                                                                               |
| V     | V6  | pass    | The scene is the shared player: buttons, keys and a text version of every step.                                                   |
| V     | V7  | pass    | The 10 and 100 ms are introduced with "Assume".                                                                                   |
| V     | V8  | n/a     | nothing replaced.                                                                                                                 |
| E     | E1  | pass    | Model, example, script and programs are imported.                                                                                 |
| E     | E2  | pass    | The output is asserted exactly.                                                                                                   |
| E     | E3  | pass    | `caching.txt` is compared on every native check.                                                                                  |
| E     | E4  | n/a     | no measurement of time.                                                                                                           |
| E     | E5  | pass    | The page says which rules the small cache knows, and that the model never guesses a lifetime.                                     |
| E     | E6  | pass    | The runner needs unshare, iproute2 and curl, and skips without them.                                                              |
| E     | E7  | pass    | The recorded order of hits, 304 and new versions is compared with the model in a test.                                            |
| E     | E8  | pass    | RFC 9111, RFC 9211, the MDN guide and the page on CDNs were opened.                                                               |
| E     | E9  | pass    | Private data in shared caches and guessed lifetimes are cited from RFC 9111. The advice on names with a hash is in the MDN guide. |
| E     | E10 | n/a     | nothing to correct.                                                                                                               |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                          |
| P     | P2  | pass    | Eight cases, one with two refusals.                                                                                               |
| P     | P3  | pass    | 8 of 8 failed against the starter.                                                                                                |
| P     | P4  | pass    | `practice.test.ts`, and a second implementation in Python that searches a log of all stored answers.                              |
| P     | P5  | pass    | The limits of 60, 10 and 2 s of the page, the README and the recording are in no hidden case.                                     |
| P     | P6  | pass    | Titled "Independent practice".                                                                                                    |
| P     | P7  | n/a     | no problem fits.                                                                                                                  |
| W     | W1  | pass    | Draft.                                                                                                                            |
| W     | W2  | pass    | Planned on main.                                                                                                                  |
| W     | W3  | pass    | One lesson in the commit.                                                                                                         |
| W     | W4  | pass    | Lab and recording, figures, then prose.                                                                                           |
| W     | W5  | pass    | Full gate and screenshot review.                                                                                                  |
| W     | W6  | pass    | VERIFICATION.md entry.                                                                                                            |
| W     | W7  | pass    | Conventional commit.                                                                                                              |
| W     | W8  | pass    | Owner items below and in VERIFICATION.md.                                                                                         |
| W     | W9  | pass    | Path updated.                                                                                                                     |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                             |

## Findings

### F1 · P3. No figure for `Vary` (L4)

Two requests with different languages and the copies they lead to. Skill: enhance-lesson.

### F2 · P3. No real browser or CDN (E3)

The recording has one shared cache of our own. The chain of two caches in the scene is only a model. The project's
Chromium could show a hit in a real browser cache.

## Factual errors

None left. A first recording showed that the small cache answered a POST from its store; that was fixed before the text was written.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

F2, then F1.

## Verification performed

`pnpm subject:report computer-networking/http-caching` (no flags), `pnpm lab computer-networking/http-caching` (8 of 8
failed), the lab's 17 tests, two runs of 20,000 random cases against a second implementation (39,811 distinct, none different), 30 repeats of the recording beside five busy
loops, the full gate recorded in `docs/VERIFICATION.md`, which included this file, and captures of every figure
and several scene steps at 1280 and 390 px in both themes. The cited pages were opened. Not checked: a real-device
keyboard and screen-reader pass.
