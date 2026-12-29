---
title: Computer Networking, Chapter 6, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-28
auditedCommit: 0679815
scope: chapter net-web
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: Chapter 6 audit

## Verdict

Chapter 6, "Naming and the web", meets the standard for an agent draft. All four planned pages are drafted, each with an attempt lab of
eight hidden cases, a scene, figures from tested models, a single-lesson audit and a verification record. The pages follow one shop: its name
is looked up, its start page loads slowly over HTTP/1.1, faster over HTTP/2, and survives losses and a change of network over HTTP/3.
Finding F3 of the Chapter 5 audit, a server that says no to early data, is settled on the second page. **P0 0, P1 0, P2 0, P3 5.**

## What is present

From `pnpm subject:report computer-networking#net-web` at the audited commit: one chapter, four lessons, no planned topics, no flags. Together 110
minutes and 32 hidden contract cases. Three recordings are compared on every check: `dns.txt`, `http.txt` and `http2.txt`. Each was repeated at least 24 times
beside busy loops first. Every model was compared with something independent: a second DNS resolver and a second QUIC receiver in Python, and
Node's own HTTP/1.1 parser and HTTP/2 client.

| Lesson         | Min | Obj |  IQ | Src | Predict (ungated) | Check-after | Model disclosure | Cards | Checks | Recap | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| -------------- | --: | --: | --: | --: | ----------------- | ----------: | ---------------- | ----: | -----: | ----: | ------------------- | ------------------- | --------: | -------: |
| dns-resolution |  30 |   3 |   5 |  10 | 3 (0)             |           4 | yes              |     2 |      1 |     5 | 2 (2)               | 1 (1)               |         8 |        0 |
| http1          |  30 |   3 |   6 |   8 | 3 (0)             |           4 | yes              |     2 |      1 |     5 | 2 (2)               | 1 (1)               |         8 |        0 |
| http2          |  25 |   3 |   6 |   7 | 2 (0)             |           3 | yes              |     2 |      1 |     5 | 2 (2)               | 1 (1)               |         8 |        0 |
| quic-http3     |  25 |   3 |   6 |   9 | 2 (0)             |           3 | yes              |     2 |      1 |     5 | 3 (3)               | 1 (1)               |         8 |        0 |

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                                                                                                                          |
| ----- | --- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | The proposal's four units are covered. The page on DNS shows an alias circle and a lame delegation instead of a delegation loop, which its model cannot have.                                                                                                   |
| C     | C2  | pass    | Caching fields, idle connections and balancing are left to Chapter 7. WebSockets and streaming stay out, as the owner decided.                                                                                                                                  |
| C     | C3  | pass    | Each page needs the one before it or an earlier chapter. The build validated them.                                                                                                                                                                              |
| C     | C4  | pass    | 30, 30, 25 and 25 minutes, one mechanism each.                                                                                                                                                                                                                  |
| C     | C5  | pass    | Early data stays with TLS, congestion and repeats with TCP. The essentials of UDP are on the DNS page and applied on the QUIC page.                                                                                                                             |
| C     | C6  | pass    | `shop.test` and its start page run through the chapter. Three photos appear in the figures of three pages.                                                                                                                                                      |
| C     | C7  | pass    | The overview names DNS, HTTP/2 and QUIC among its mechanisms, and has experiments for `dig` and `curl`.                                                                                                                                                         |
| C     | C8  | pass    | The path section equals the outline; nothing is left planned.                                                                                                                                                                                                   |
| L     | L1  | pass    | Three objectives each; registered tags; `draft` / `agent`.                                                                                                                                                                                                      |
| L     | L2  | pass    | Five or six reasoning questions per page.                                                                                                                                                                                                                       |
| L     | L3  | pass    | Asking for a house number, a single checkout, a shared phone line, and toll booths. The checkout appears only here.                                                                                                                                             |
| L     | L4  | partial | Negative answers in DNS, pipelining and a cancelled stream have no figure (F1).                                                                                                                                                                                 |
| L     | L5  | pass    | Two or three predictions each, and two more in most scenes.                                                                                                                                                                                                     |
| L     | L6  | pass    | No ungated predictions.                                                                                                                                                                                                                                         |
| L     | L7  | pass    | One start page under three versions of HTTP.                                                                                                                                                                                                                    |
| L     | L8  | pass    | A stale record, two orders from one command, a queue that only the client sees, and a network without UDP.                                                                                                                                                      |
| L     | L9  | pass    | Tested-model disclosure and "The tests" on every page.                                                                                                                                                                                                          |
| L     | L10 | pass    | `01 /` is `pnpm lab`; `02 /` is decided on paper and explained.                                                                                                                                                                                                 |
| L     | L11 | pass    | One ConceptCheck with three explained options each.                                                                                                                                                                                                             |
| L     | L12 | pass    | Five recap points each.                                                                                                                                                                                                                                         |
| L     | L13 | pass    | The pages link each other in both directions of reading, and to TCP, TLS and NAT.                                                                                                                                                                               |
| V     | V1  | pass    | Scenes for what moves or gets lost, lanes for time, recorded text for formats.                                                                                                                                                                                  |
| V     | V2  | pass    | Every figure and scene imports its values from `labs/`.                                                                                                                                                                                                         |
| V     | V3  | pass    | Captures at 390 and 1280 px in both themes; the browser tests read every page without JavaScript.                                                                                                                                                               |
| V     | V4  | pass    | Letters, borders and line styles carry the meaning besides colour.                                                                                                                                                                                              |
| V     | V5  | pass    | One scene per page; all else is static.                                                                                                                                                                                                                         |
| V     | V6  | pass    | The scene player is the shared component; its keyboard test ran for every scene.                                                                                                                                                                                |
| V     | V7  | pass    | Invented times and names are called illustrative.                                                                                                                                                                                                               |
| V     | V8  | n/a     | no figure replaced.                                                                                                                                                                                                                                             |
| E     | E1  | pass    | Code shown is imported from `labs/` with `?raw`.                                                                                                                                                                                                                |
| E     | E2  | pass    | Every verified output is asserted.                                                                                                                                                                                                                              |
| E     | E3  | pass    | Three recordings, compared on every check. The fourth page has none, by decision (F5).                                                                                                                                                                          |
| E     | E4  | n/a     | no measurement of time.                                                                                                                                                                                                                                         |
| E     | E5  | pass    | Every page names its tools and what the model leaves out.                                                                                                                                                                                                       |
| E     | E6  | pass    | The runner knew dig and curl already; the scripts are skipped without them.                                                                                                                                                                                     |
| E     | E7  | pass    | The single-lesson audits checked the numbers against the tests and recordings.                                                                                                                                                                                  |
| E     | E8  | pass    | Every cited page was opened while drafting.                                                                                                                                                                                                                     |
| E     | E9  | partial | Advice on retries, and HTTP/2 being slower on a poor network, rest on experience or on HPBN and not on a recording here (F2, F3).                                                                                                                               |
| E     | E10 | pass    | Nothing earlier contradicted these pages.                                                                                                                                                                                                                       |
| P     | P1  | pass    | Every lab has contracts, starter, attempt test, practice test, model tests and README.                                                                                                                                                                          |
| P     | P2  | pass    | Eight `unseen case` contracts each, with refusals.                                                                                                                                                                                                              |
| P     | P3  | pass    | `pnpm lab` failed 8 of 8 against each starter.                                                                                                                                                                                                                  |
| P     | P4  | pass    | Each `practice.test.ts` runs the contracts on the model, and each model was compared with an independent one on at least 4,300 distinct cases in one run. Node drops some HTTP/2 frames silently that the model refuses; those were left out of the comparison. |
| P     | P5  | pass    | The worked cases and the predictions of the cards use inputs that no hidden case uses.                                                                                                                                                                          |
| P     | P6  | pass    | All READMEs are titled "Independent practice".                                                                                                                                                                                                                  |
| P     | P7  | n/a     | no problem fits.                                                                                                                                                                                                                                                |
| W     | W1  | pass    | Draft status throughout.                                                                                                                                                                                                                                        |
| W     | W2  | pass    | All topics were planned on main.                                                                                                                                                                                                                                |
| W     | W3  | pass    | One lesson per commit. The single-lesson audits follow in commits of their own.                                                                                                                                                                                 |
| W     | W4  | pass    | Models and recordings first, then figures, then prose.                                                                                                                                                                                                          |
| W     | W5  | pass    | Full gate on every lesson, with its audit in the same tree; screenshot review on every page.                                                                                                                                                                    |
| W     | W6  | pass    | VERIFICATION.md entries for every draft.                                                                                                                                                                                                                        |
| W     | W7  | pass    | Conventional commits.                                                                                                                                                                                                                                           |
| W     | W8  | pass    | Owner items are listed in each entry and in the pull request.                                                                                                                                                                                                   |
| W     | W9  | pass    | The path, the native README and the chapter list of the browser tests were updated.                                                                                                                                                                             |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                                                                                                                           |

## Findings

### F1 · P3. Three points without a figure (L4)

A negative answer that is cached (page 1), pipelined answers that wait (page 2) and a late frame after a cancellation
(page 3) are told in prose. Two short time lines each would do. Skill: enhance-lesson.

### F2 · P3. Advice on retries has no source (E9)

Waiting longer each time, with some randomness, is common practice. The page on connection pools is the place for a source.

### F3 · P3. HTTP/2 under loss is not measured (E9)

The kernel here has no netem. A run on the owner's machine could compare one and six connections with one percent of loss.

### F4 · P3. The limit of open streams is not recorded (E7)

Page 3 warns of a queue in the client. A server that allows two streams would show it with `curl`. Skill: enhance-lesson.

### F5 · P3. No real QUIC packets (E3)

A decision of the owner. A capture would become possible if a tool with HTTP/3 joined the toolchain.

## Factual errors

None left. Wrong statements that were found while drafting are named in the single-lesson audits.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

1. F4, a small addition to an existing recording.
2. F2 with the page on connection pools.
3. F1 with enhance-lesson, one page at a time.
4. F3 on a machine with netem, and F5 if the toolchain grows.

## Verification performed

`pnpm subject:report computer-networking#net-web` (no flags). All four lessons were read in one go and compared with the proposal's entries, its duplication
table and the subject overview. The four labs were run together: all model, practice and scene tests passed, and every
`pnpm lab` case failed on its starter. The full gate was run on a tree that contains this file, as VERIFICATION.md records.
Not checked: a real-device keyboard and screen-reader pass.
