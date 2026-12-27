---
title: Computer Networking, latency and bandwidth lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-25
auditedCommit: 7edd6dc
scope: lesson computer-networking/latency-and-bandwidth
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: latency and bandwidth lesson audit

## Verdict

The latency and bandwidth lesson meets the standard for an agent draft once
F1 below is fixed, which this audit's commit does. It adds up one HTTPS
request's time from handshake round trips, the server and slow-start rounds;
shows that more bandwidth barely helps a distant user; and sizes a window
from the bandwidth-delay product. Its model reproduces every number of High
Performance Browser Networking's examples that it uses, and a recorded
connection shows the round trips before each response and a new connection's
initial window. Its eight-case attempt lab fails against the starter, and an
independent Python implementation agrees on 1,000 of 1,000 inputs. **P0 0,
P1 0, P2 1 (fixed here), P3 3 (one fixed here).**

## What is present

From `pnpm subject:report computer-networking/latency-and-bandwidth` at the
audited commit: no flags.

| Lesson                | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Model disclosure | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| --------------------- | --: | --: | --: | ------: | ----------------- | ----------: | ---------------- | ----: | ------------------: | ------------------: | --------: | -------: |
| latency-and-bandwidth |  25 |   3 |   5 |       4 | 2 (0)             |           4 | yes              |     2 |               3 (3) |               1 (1) |         8 |        0 |

`RoundTrips` shows the recording, `LatencyBudget` sits inside the first
"Check after predicting" disclosure and `BandwidthGain` inside the second.

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                       |
| ----- | --- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| C     | C1  | pass    | The four delays, setup round trips, slow start, bandwidth-bound rounds, the bandwidth-delay product and window limits, as the proposal's unit lists.         |
| C     | C2  | pass    | Congestion control beyond slow start is left to the transport chapter; the page says the model has no loss or queues.                                        |
| C     | C3  | pass    | Prerequisite `computer-networking/layers-and-encapsulation`; segments and the MSS come from it.                                                              |
| C     | C4  | pass    | 25 minutes, one question: where a request's time goes.                                                                                                       |
| C     | C5  | pass    | The layers lesson is linked from the hook and, after this audit, for the segment size.                                                                       |
| C     | C6  | partial | The model used 1,460-byte segments while the layers lesson measured 1,448 with timestamps, without saying so (F1, fixed here).                               |
| C     | C7  | n/a     | The subject's overview needs no change for this lesson.                                                                                                      |
| C     | C8  | pass    | The topic moved from `planned` to `lessons`; the chapter has nothing left planned.                                                                           |
| L     | L1  | pass    | Concrete summary; three demonstrable objectives; `draft` / `agent`.                                                                                          |
| L     | L2  | pass    | Five reasoning questions (latency against bandwidth, CDNs, connection reuse, a slow transfer between data centres, time to first byte); one has a follow-up. |
| L     | L3  | pass    | The same page six times slower as the hook, a conveyor belt as the analogy and "The analogy stops at queuing". No other lesson uses it.                      |
| L     | L4  | pass    | Propagation, transmission, processing, queuing, flight, slow start, congestion window, bandwidth-bound and BDP are defined before use.                       |
| L     | L5  | pass    | Two predictions, both gated.                                                                                                                                 |
| L     | L6  | pass    | The round trips are listed before the first prediction and the bandwidth-bound rule before the second.                                                       |
| L     | L7  | pass    | The running request is worked at two round trips with every phase.                                                                                           |
| L     | L8  | pass    | DNS's assumption, the lower bound, the window cap, the bandwidth-bound switch and refusals are stated or tested.                                             |
| L     | L9  | pass    | Model disclosure, then "The tests check" paragraph.                                                                                                          |
| L     | L10 | pass    | `01 /` is `pnpm lab computer-networking/latency-and-bandwidth`; `02 /` runs the lab's tests, where the learner adds `initialWindow`.                         |
| L     | L11 | pass    | One ConceptCheck, three options, one correct, each explained with the model's numbers.                                                                       |
| L     | L12 | pass    | Five recap bullets.                                                                                                                                          |
| L     | L13 | pass    | The layers lesson is linked with what it showed.                                                                                                             |
| V     | V1  | pass    | The recording, the budget and the bandwidth table each carry one idea.                                                                                       |
| V     | V2  | pass    | `RoundTrips` reads `rounds.txt` through the tested `capture.ts`; `LatencyBudget` and `BandwidthGain` call the model.                                         |
| V     | V3  | pass    | No overflow at 390 or 1280 px in either theme, or without JavaScript (VERIFICATION.md).                                                                      |
| V     | V4  | pass    | Every bar's values are written out beside it; the tables have row and column headers.                                                                        |
| V     | V5  | pass    | Static figures; the disclosures open without JavaScript.                                                                                                     |
| V     | V6  | n/a     | No widget.                                                                                                                                                   |
| V     | V7  | pass    | Captions start "Model:" or "Recorded"; the round-trip times are labelled illustrative.                                                                       |
| V     | V8  | n/a     | No figure replaced.                                                                                                                                          |
| E     | E1  | pass    | Displayed code is `model.ts`, `example.ts` and `rounds.sh`.                                                                                                  |
| E     | E2  | pass    | `latencyExample()` is asserted with `toBe`.                                                                                                                  |
| E     | E3  | pass    | `rounds.txt` is drift-checked; its packets, flights and congestion window are asserted against the model.                                                    |
| E     | E4  | n/a     | No timing measurement (F3).                                                                                                                                  |
| E     | E5  | n/a     | No timing measurement.                                                                                                                                       |
| E     | E6  | pass    | The runner needs unshare, iproute2 and tcpdump; the native test skips when they are absent.                                                                  |
| E     | E7  | pass    | Every time, round and limit was computed by the model or read from the recording; see Verification performed.                                                |
| E     | E8  | pass    | Opened on 2026-12-25: HPBN chapters 1, 2 and 4 and ss(8).                                                                                                    |
| E     | E9  | partial | The 0-RTT step was described as sending the request with the first flight, which goes beyond HPBN's text (F2, fixed here); the segment size note is F1.      |
| E     | E10 | n/a     | No earlier record to correct.                                                                                                                                |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                                     |
| P     | P2  | pass    | Eight `unseen case` contracts; refusals expect `RangeError`.                                                                                                 |
| P     | P3  | pass    | `pnpm lab computer-networking/latency-and-bandwidth`: 8 of 8 failed against the starter.                                                                     |
| P     | P4  | pass    | `practice.test.ts` runs the contracts on `solve`; the Python implementation agreed on all 1,000 inputs.                                                      |
| P     | P5  | pass    | The README's example and card 01's request are not hidden cases.                                                                                             |
| P     | P6  | pass    | README titled "Independent practice".                                                                                                                        |
| P     | P7  | n/a     | No problem fits; the proposal lists none.                                                                                                                    |
| W     | W1  | pass    | Draft status.                                                                                                                                                |
| W     | W2  | pass    | "Latency and bandwidth: Round trips and the bandwidth-delay product" was planned on main.                                                                    |
| W     | W3  | pass    | One lesson in the commit.                                                                                                                                    |
| W     | W4  | pass    | Recording and model with tests, contracts and cross-check, figures, then prose.                                                                              |
| W     | W5  | pass    | Full gate and screenshot review (VERIFICATION.md), and the gate rerun after F1's fix.                                                                        |
| W     | W6  | pass    | VERIFICATION.md entries.                                                                                                                                     |
| W     | W7  | pass    | Conventional commit.                                                                                                                                         |
| W     | W8  | pass    | Owner items listed in VERIFICATION.md, below and in the pull request, including the change of evidence from the proposal.                                    |
| W     | W9  | pass    | The path was updated with the lesson; no e2e count depends on it.                                                                                            |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                        |

## Findings

### F1 · P2. The segment size disagreed with the layers lesson, unexplained (C6, E9) — fixed

The model sends 1,460-byte segments, HPBN's figure and the MSS the recorded
SYN announces, but the chapter's first lesson measured 1,448 bytes in each
data segment once TCP timestamps take 12 bytes. A learner reading both would
see two numbers for one thing. The page now explains the difference and
links the layers lesson, the model's comment says which figure it uses, and a
new test checks that 1,448-byte segments give the same segment count for the
page and the same three rounds for HPBN's file.

### F2 · P3. The 0-RTT step said more than the source (E9) — fixed

The page said a resumed TLS 1.3 session "sends the request with its first
flight", which HPBN's chapter does not say. It now says only that it costs no
round trips, as HPBN does.

### F3 · P3. No time is measured (E3)

The recording counts round trips and reads the initial window, but measures
no times, because the link has no delay to measure. Smallest fix: add `tc`
with netem to the shared runner as a declared tool, with its refusal path,
delay the veth pair by a known amount, and record first-byte and completion
times against the model's.

### F4 · P3. The evidence differs from the proposal (W8)

The proposal planned `curl -w` timings on loopback, as provenance only. The
lesson records a packet capture instead, because the runner does not declare
`curl` and loopback timings show no round-trip cost; VERIFICATION.md explains
the change. The owner may prefer to add `curl` as a declared tool for the
HTTP chapters, which plan to use it anyway.

## Factual errors

None found at the audited commit. Every number on the page is computed by
the model or read from the recording and asserted by
`labs/computer-networking/latency-and-bandwidth/model.test.ts`. One test
expectation, not the model, was wrong while drafting, and is recorded in
VERIFICATION.md.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

1. F1 and F2 are fixed in this commit.
2. F3 and F4 are tooling decisions for the owner.

## Verification performed

`pnpm subject:report computer-networking/latency-and-bandwidth` (no flags),
`pnpm lab computer-networking/latency-and-bandwidth` (8 of 8 failed),
`pnpm exec vitest run labs/computer-networking/latency-and-bandwidth/` (24
passed after F1's test), the Python cross-check (1,000 of 1,000 agree),
`node labs/computer-networking/native/registry.ts --record --only rounds` and
two reruns showing `same`, the full gate recorded in `docs/VERIFICATION.md`
and its rerun after F1's fix, `pnpm shots
computer-networking/latency-and-bandwidth` plus a Playwright capture with
every disclosure open at 1280 and 390 px in both themes and the page without
JavaScript (every image opened), and the cited pages opened. Not checked: a
real-device keyboard and screen-reader pass.
