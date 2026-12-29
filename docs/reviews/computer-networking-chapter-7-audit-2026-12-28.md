---
title: Computer Networking, Chapter 7, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-28
auditedCommit: c9977d1
scope: chapter net-proxies
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: Chapter 7 audit

## Verdict

Chapter 7, "Proxies, edge and connection performance", meets the standard for an agent draft. All four planned pages are drafted, each with an attempt lab
of eight hidden cases, a scene, a figure from a tested model, a recording, a single-lesson audit and a verification record. The pages follow what
stands between client and program: who gets a request, how one leaves, what happens to an idle connection, and who may answer
from a copy. **P0 0, P1 0, P2 0, P3 6.**

## What is present

From `pnpm subject:report computer-networking#net-proxies` at the audited commit: one chapter, four lessons, no planned topics, no flags. Together 95
minutes and 32 hidden contract cases. Four recordings are compared on every check: `balancer.txt`, `deploy.txt`, `pools.txt` and `caching.txt`. Each was repeated at least 30 times
beside busy loops first. Every model was compared with a second implementation in Python on more than 38,000 distinct random cases.

| Lesson              | Min | Obj |  IQ | Src | Predict (ungated) | Check-after | Model disclosure | Cards | Checks | Recap | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ------------------- | --: | --: | --: | --: | ----------------- | ----------: | ---------------- | ----: | -----: | ----: | ------------------- | ------------------- | --------: | -------: |
| load-balancing      |  25 |   3 |   6 |   4 | 2 (0)             |           3 | yes              |     2 |      1 |     5 | 2 (2)               | 1 (1)               |         8 |        0 |
| health-and-draining |  20 |   3 |   5 |   4 | 3 (0)             |           4 | yes              |     2 |      1 |     5 | 2 (2)               | 1 (1)               |         8 |        0 |
| connection-pools    |  25 |   3 |   5 |   4 | 3 (0)             |           4 | yes              |     2 |      1 |     5 | 2 (2)               | 1 (1)               |         8 |        0 |
| http-caching        |  25 |   3 |   5 |   5 | 2 (0)             |           3 | yes              |     2 |      1 |     5 | 2 (2)               | 1 (1)               |         8 |        0 |

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                           |
| ----- | --- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| C     | C1  | pass    | The proposal's four units are covered, with its hidden cases. Ejection by real answers is with the health checks.                                |
| C     | C2  | pass    | Retry protocols, consistent hashing and cluster design are left to Distributed Systems. No product is taught.                                    |
| C     | C3  | pass    | Each page needs the ones before it or an earlier chapter. The build validated them.                                                              |
| C     | C4  | pass    | 25, 20, 25 and 25 minutes.                                                                                                                       |
| C     | C5  | pass    | Stop signals stay with Operating Systems, deadlines of a socket with Chapter 4, and TTLs with DNS. All are linked.                               |
| C     | C6  | pass    | The shop grows to several backends. `relay` returns on the third page.                                                                           |
| C     | C7  | pass    | The overview names balancing, pools and idle timeouts. Caches are missing among its mechanisms; that is part of the next update of the overview. |
| C     | C8  | pass    | The path section equals the outline; nothing is left planned.                                                                                    |
| L     | L1  | pass    | Three objectives each; registered tags; `draft` / `agent`.                                                                                       |
| L     | L2  | pass    | Five or six reasoning questions per page.                                                                                                        |
| L     | L3  | pass    | A restaurant, a till that closes, taxis at a rank, and dated papers. Each appears once in the subject.                                           |
| L     | L4  | partial | Where TLS ends, `GOAWAY`, the chain of limits and `Vary` have no figure (F1).                                                                    |
| L     | L5  | pass    | One to three predictions each, and two more in most scenes.                                                                                      |
| L     | L6  | pass    | No ungated predictions.                                                                                                                          |
| L     | L7  | pass    | Requests with invented durations, a stop with a clock, one race, and one price list.                                                             |
| L     | L8  | pass    | A backend that fails fast, a clean exit that still loses requests, a payment that may run twice, and a page that lives on in browsers.           |
| L     | L9  | pass    | Tested-model disclosure and "The tests" on every page.                                                                                           |
| L     | L10 | pass    | `01 /` is `pnpm lab`; `02 /` is decided on paper and explained.                                                                                  |
| L     | L11 | pass    | One ConceptCheck with three explained options each.                                                                                              |
| L     | L12 | pass    | Five recap points each.                                                                                                                          |
| L     | L13 | pass    | Each page links the one before and the mechanisms below it.                                                                                      |
| V     | V1  | pass    | Scenes for what moves, lanes and bars for time, tables for comparison.                                                                           |
| V     | V2  | pass    | Every figure and scene imports its values from `labs/`.                                                                                          |
| V     | V3  | pass    | Captures at 390 and 1280 px in both themes; the browser tests read every page without JavaScript.                                                |
| V     | V4  | pass    | Letters, borders, underlines and names carry the meaning besides colour.                                                                         |
| V     | V5  | pass    | One scene per page; all else is static.                                                                                                          |
| V     | V6  | pass    | The scene player is the shared component; its keyboard test ran for every scene.                                                                 |
| V     | V7  | pass    | Invented times are called assumptions or examples.                                                                                               |
| V     | V8  | n/a     | no figure replaced.                                                                                                                              |
| E     | E1  | pass    | Code shown is imported from `labs/` with `?raw`.                                                                                                 |
| E     | E2  | pass    | Every verified output is asserted.                                                                                                               |
| E     | E3  | pass    | Four recordings, compared on every check. All balancers and caches in them are our own (F3).                                                     |
| E     | E4  | n/a     | no measurement of time.                                                                                                                          |
| E     | E5  | pass    | Every page names its tools and what the model leaves out.                                                                                        |
| E     | E6  | pass    | No new tool was added; the scripts are skipped without the existing ones.                                                                        |
| E     | E7  | pass    | The single-lesson audits checked the numbers against the tests and recordings.                                                                   |
| E     | E8  | pass    | Every cited page was opened while drafting.                                                                                                      |
| E     | E9  | partial | How common products behave rests on experience in five places, which the single-lesson audits name (F2).                                         |
| E     | E10 | pass    | Nothing earlier contradicted these pages.                                                                                                        |
| P     | P1  | pass    | Every lab has contracts, starter, attempt test, practice test, model tests and README.                                                           |
| P     | P2  | pass    | Eight `unseen case` contracts each, with refusals.                                                                                               |
| P     | P3  | pass    | `pnpm lab` failed 8 of 8 against each starter, run again for this audit.                                                                         |
| P     | P4  | pass    | Each `practice.test.ts` runs the contracts on the model, and a second implementation agreed on more than 38,000 distinct cases each.             |
| P     | P5  | pass    | The worked cases and the predictions of the cards use inputs that no hidden case uses.                                                           |
| P     | P6  | pass    | All READMEs are titled "Independent practice".                                                                                                   |
| P     | P7  | n/a     | no problem fits.                                                                                                                                 |
| W     | W1  | pass    | Draft status throughout.                                                                                                                         |
| W     | W2  | pass    | All topics were planned on main.                                                                                                                 |
| W     | W3  | pass    | One lesson per commit. The single-lesson audits follow in commits of their own.                                                                  |
| W     | W4  | pass    | Models and recordings first, then figures, then prose.                                                                                           |
| W     | W5  | pass    | Full gate on every lesson, with its audit in the same tree; screenshot review on every page.                                                     |
| W     | W6  | pass    | VERIFICATION.md entries for every draft.                                                                                                         |
| W     | W7  | pass    | Conventional commits.                                                                                                                            |
| W     | W8  | pass    | Owner items are listed in each entry and in the pull request.                                                                                    |
| W     | W9  | pass    | The path, the native README and the chapter list of the browser tests were updated.                                                              |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                            |

## Findings

### F1 · P3. Four points without a figure (L4)

Where TLS ends (page 1), what `GOAWAY` does (page 2), the limits along a chain of services (page 3) and `Vary` (page 4). The
chain is the most useful one, because its table asks the reader to compare two columns across rows. Skill: enhance-lesson.

### F2 · P3. The behaviour of products is not cited (E9)

The fields that balancers add, their limits and what they repeat come from experience. The proposal's own source for the first two pages says
little about it. The documentation of a widely used balancer would have to be registered first.

### F3 · P3. Only our own balancer and cache (E3)

They show the mechanism and nothing about a product. The owner decided against a new tool. The scripts would work with another program in the same place.

### F4 · P3. No clock in the recorded health checks (E3)

The script asks for each check itself, so that the order is the same in each run.

### F5 · P3. The race is made on purpose (E3)

A firewall rule drops the FIN. How often the race happens by chance was not measured.

### F6 · P3. No real browser cache (E3)

The second cache in the chain is only a model.

## Factual errors

None left. Two mistakes were found by running things: an expected value of a hidden case on balancing, and a cache that answered a POST.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

1. F1, with the chain of limits first.
2. F2, after a source is approved.
3. F6, with the Chromium of the browser tests.
4. F3 to F5 as they are, unless the owner wants products in the lab.

## Verification performed

`pnpm subject:report computer-networking#net-proxies` (no flags). The lessons were read and compared with the proposal's entries, its duplication
table and the subject overview. The four labs were run together: all 70 model, practice and scene tests passed, and every
`pnpm lab` case failed on its starter. The full gate was run on a tree that contains this file, as VERIFICATION.md records.
Not checked: a real-device keyboard and screen-reader pass.
