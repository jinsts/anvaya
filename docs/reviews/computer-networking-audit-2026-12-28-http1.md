---
title: Computer Networking, HTTP/1.1 lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-28
auditedCommit: f28eb4c
scope: lesson computer-networking/http1
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: HTTP/1.1 lesson audit

## Verdict

The lesson meets the standard for an agent draft. The parser reads 40,000 random byte streams like Node's own, apart from three rules that are stricter or simpler on purpose, and every claim about curl was recorded. It also settles finding F3 of the Chapter 5 audit. Nothing blocks the owner's review. **P0 0, P1 0, P2 0, P3 3.**

## What is present

From `pnpm subject:report computer-networking/http1` at the audited commit: no flags.

| Lesson | Min | Obj |  IQ | Src | Predict (ungated) | Check-after | Model disclosure | Cards | Checks | Recap | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ------ | --: | --: | --: | --: | ----------------- | ----------: | ---------------- | ----: | -----: | ----: | ------------------- | ------------------- | --------: | -------: |
| http1  |  30 |   3 |   6 |   8 | 3 (0)             |           4 | yes              |     2 |      1 |     5 | 2 (2)               | 1 (1)               |         8 |        0 |

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                     |
| ----- | --- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | Methods, status codes and fields, kept connections and head-of-line blocking, as the proposal lists, with the 425 answer to early data.                    |
| C     | C2  | pass    | Streams belong to the next page, idle connections that close too soon to the page on pools, caching fields to the page on caches.                          |
| C     | C3  | pass    | Needs framing and round trips, both earlier.                                                                                                               |
| C     | C4  | pass    | 30 minutes. One idea: a connection carries one answer at a time, and an answer may never come.                                                             |
| C     | C5  | pass    | Framing is linked, and early data is not explained again.                                                                                                  |
| C     | C6  | pass    | The shop of the chapter, with its start page and its orders.                                                                                               |
| C     | C7  | n/a     | judged in the chapter audit.                                                                                                                               |
| C     | C8  | pass    | The topic moved from `planned` to `lessons`.                                                                                                               |
| L     | L1  | pass    | Concrete summary, three demonstrable objectives, `draft` and `agent`.                                                                                      |
| L     | L2  | pass    | Six reasoning questions, four with a follow-up.                                                                                                            |
| L     | L3  | pass    | Photos that wait for a list of offers, a shop with one checkout, and "The analogy stops at handing over several baskets at once". No other lesson uses it. |
| L     | L4  | partial | Pipelining and the refused early data are recorded, but have no figure (F1).                                                                               |
| L     | L5  | pass    | Two predictions with a disclosure, and two in the scene.                                                                                                   |
| L     | L6  | pass    | The six connections are drawn only inside their disclosure.                                                                                                |
| L     | L7  | pass    | One start page for all three waterfalls, and one order for every kind of failure.                                                                          |
| L     | L8  | pass    | Two lengths for one body, a library that repeats a POST by itself, and a body that is longer than its length says.                                         |
| L     | L9  | pass    | Model disclosure, then "The tests check".                                                                                                                  |
| L     | L10 | pass    | `01 /` is the lab; `02 /` designs addresses.                                                                                                               |
| L     | L11 | pass    | One ConceptCheck with three explained options.                                                                                                             |
| L     | L12 | pass    | Five bullets.                                                                                                                                              |
| L     | L13 | pass    | Links back to framing, TCP and TLS.                                                                                                                        |
| V     | V1  | pass    | Waterfalls for time, a scene for lost messages, recorded text for the format.                                                                              |
| V     | V2  | pass    | Both compute their values from the tested models.                                                                                                          |
| V     | V3  | pass    | No overflow at 390 or 1280 px, checked in both themes.                                                                                                     |
| V     | V4  | pass    | Waiting, handshake and answer differ in form as well as colour, and the scene names what is lost.                                                          |
| V     | V5  | pass    | One scene; the waterfalls are static.                                                                                                                      |
| V     | V6  | pass    | The scene is the shared player: buttons, keys and a text version of every step.                                                                            |
| V     | V7  | pass    | The times are labelled illustrative.                                                                                                                       |
| V     | V8  | n/a     | nothing replaced.                                                                                                                                          |
| E     | E1  | pass    | Model, example, script and programs are imported.                                                                                                          |
| E     | E2  | pass    | The output is asserted exactly.                                                                                                                            |
| E     | E3  | pass    | `http.txt` is compared on every native check.                                                                                                              |
| E     | E4  | n/a     | no measurement of time; the waterfalls say that they are computed.                                                                                         |
| E     | E5  | pass    | The page names curl 8.18, Node.js 24 and one machine, and what the page model leaves out.                                                                  |
| E     | E6  | pass    | The runner needs unshare, iproute2, curl and openssl, and skips without them.                                                                              |
| E     | E7  | pass    | Connections, orders and statuses match the recording, and tests compare them.                                                                              |
| E     | E8  | pass    | RFC 8470, 9110 and 9112, the MDN page and the HPBN chapter were opened.                                                                                    |
| E     | E9  | partial | How Retry-After, randomness and keys are used in practice is general experience in the interview answers (F2).                                             |
| E     | E10 | n/a     | nothing to correct.                                                                                                                                        |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                                   |
| P     | P2  | pass    | Eight cases, two of them refusals.                                                                                                                         |
| P     | P3  | pass    | 8 of 8 failed against the starter.                                                                                                                         |
| P     | P4  | pass    | `practice.test.ts`, and Node's HTTP parser on 40,000 random streams.                                                                                       |
| P     | P5  | pass    | The worked stream and the prediction of card 01 use other bytes than any hidden case.                                                                      |
| P     | P6  | pass    | Titled "Independent practice".                                                                                                                             |
| P     | P7  | n/a     | no problem fits.                                                                                                                                           |
| W     | W1  | pass    | Draft.                                                                                                                                                     |
| W     | W2  | pass    | Planned on main.                                                                                                                                           |
| W     | W3  | pass    | One lesson in the commit.                                                                                                                                  |
| W     | W4  | pass    | Lab and recording, figures, then prose.                                                                                                                    |
| W     | W5  | pass    | Full gate and screenshot review.                                                                                                                           |
| W     | W6  | pass    | VERIFICATION.md entry.                                                                                                                                     |
| W     | W7  | pass    | Conventional commit.                                                                                                                                       |
| W     | W8  | pass    | Owner items below and in VERIFICATION.md.                                                                                                                  |
| W     | W9  | pass    | Path updated.                                                                                                                                              |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                      |

## Findings

### F1 · P3. Pipelining has no figure (L4)

It was recorded that the server had the fast answer ready first and sent it second. Two short lanes, ready and
sent, would show it at a glance.

### F2 · P3. Advice on retries has no source (E9)

RFC 9110 covers which methods may be repeated. Waiting longer each time and adding randomness are common practice without a
registered source. The page on connection pools comes back to it.

### F3 · P3. Redirects, cookies and content negotiation are only touched (C1)

The page names `3` as "look elsewhere" and cookies in one sentence. That is enough for this path. A lesson on the web
platform could own them.

## Factual errors

None found.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

F1, then F2 with the page on pools, then F3 if the owner wants it.

## Verification performed

`pnpm subject:report computer-networking/http1` (no flags), `pnpm lab computer-networking/http1` (8 of 8
failed), the lab's 22 tests, the comparison with Node's parser, 120 repeats of the recording beside five busy loops after two races in
the lab's own programs were fixed, the full gate recorded in `docs/VERIFICATION.md`, which included this file, and captures of every figure
and several scene steps at 1280 and 390 px in both themes. The cited pages were opened. Not checked: a real-device
keyboard and screen-reader pass.
