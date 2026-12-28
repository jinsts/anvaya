---
title: Computer Networking, QUIC and HTTP/3 lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-28
auditedCommit: 0679815
scope: lesson computer-networking/quic-http3
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: QUIC and HTTP/3 lesson audit

## Verdict

The lesson meets the standard for an agent draft. The receiver agrees with a second implementation on 38,544 distinct random cases, and the comparison with TCP uses the model of the page before. Nothing was recorded, as the owner had decided. Nothing blocks the owner's review. **P0 0, P1 0, P2 0, P3 1.**

## What is present

From `pnpm subject:report computer-networking/quic-http3` at the audited commit: no flags.

| Lesson     | Min | Obj |  IQ | Src | Predict (ungated) | Check-after | Model disclosure | Cards | Checks | Recap | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ---------- | --: | --: | --: | --: | ----------------- | ----------: | ---------------- | ----: | -----: | ----: | ------------------- | ------------------- | --------: | -------: |
| quic-http3 |  25 |   3 |   6 |   9 | 2 (0)             |           3 | yes              |     2 |      1 |     5 | 3 (3)               | 1 (1)               |         8 |        0 |

## Scores

| Group | ID  | Score | Evidence or exceptions                                                                                                                                               |
| ----- | --- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass  | Independent streams, one handshake for transport and encryption, and migration, as the proposal lists, with the essentials of UDP linked and applied.                |
| C     | C2  | pass  | The replay of early data belongs to the TLS page, UDP itself to the DNS page.                                                                                        |
| C     | C3  | pass  | Needs HTTP/2 and TLS, both earlier.                                                                                                                                  |
| C     | C4  | pass  | 25 minutes. One idea: the transport knows its streams and its connection by numbers of its own.                                                                      |
| C     | C5  | pass  | Congestion control, NAT and early data are linked, not repeated.                                                                                                     |
| C     | C6  | pass  | The three photos of the last page, with the same loss.                                                                                                               |
| C     | C7  | n/a   | judged in the chapter audit.                                                                                                                                         |
| C     | C8  | pass  | The topic moved from `planned` to `lessons`.                                                                                                                         |
| L     | L1  | pass  | Concrete summary, three demonstrable objectives, `draft` and `agent`.                                                                                                |
| L     | L2  | pass  | Six reasoning questions, three with a follow-up.                                                                                                                     |
| L     | L3  | pass  | A download that leaves the house, toll booths for each lane, and "The analogy stops at the way to the booths".                                                       |
| L     | L4  | ok    | Loss, setup and migration each have a figure or a scene.                                                                                                             |
| L     | L5  | pass  | One prediction with a disclosure, and two in the scene.                                                                                                              |
| L     | L6  | pass  | The outcome with QUIC is drawn only inside its disclosure.                                                                                                           |
| L     | L7  | pass  | Two files with one lost packet, as two streams and as one row.                                                                                                       |
| L     | L8  | pass  | Packets with several streams, the shared window, and a page that needs every file.                                                                                   |
| L     | L9  | pass  | Model disclosure, then "The tests check".                                                                                                                            |
| L     | L10 | pass  | `01 /` is the lab; `02 /` fills packets on paper.                                                                                                                    |
| L     | L11 | pass  | One ConceptCheck with three explained options.                                                                                                                       |
| L     | L12 | pass  | Five bullets.                                                                                                                                                        |
| L     | L13 | pass  | Links back to HTTP/2, TLS, TCP and the page on NAT.                                                                                                                  |
| V     | V1  | pass  | Rows for time, boxes for round trips, a scene for the change of address.                                                                                             |
| V     | V2  | pass  | All compute their values from the tested models.                                                                                                                     |
| V     | V3  | pass  | No overflow at 390 or 1280 px, checked in both themes.                                                                                                               |
| V     | V4  | pass  | Arrived, lost and usable differ in form as well as colour.                                                                                                           |
| V     | V5  | pass  | One scene; the figures are static.                                                                                                                                   |
| V     | V6  | pass  | The scene is the shared player: buttons, keys and a text version of every step.                                                                                      |
| V     | V7  | pass  | The slots are labelled illustrative.                                                                                                                                 |
| V     | V8  | n/a   | nothing replaced.                                                                                                                                                    |
| E     | E1  | pass  | Model, example, script and programs are imported.                                                                                                                    |
| E     | E2  | pass  | The output is asserted exactly.                                                                                                                                      |
| E     | E3  | n/a   | no recording (F1). The tools here do not speak QUIC, and the page says so.                                                                                           |
| E     | E4  | n/a   | no measurement.                                                                                                                                                      |
| E     | E5  | pass  | The page names what the models leave out.                                                                                                                            |
| E     | E6  | n/a   | no native tool.                                                                                                                                                      |
| E     | E7  | pass  | The times of the figure agree with the receiver for every packet that could be lost.                                                                                 |
| E     | E8  | pass  | RFC 9000, 9001, 9002, 9114, 9204 and 9308 and the MDN page were opened. None of them has been replaced.                                                              |
| E     | E9  | ok    | How much faster HTTP/3 is in practice is not claimed. The share of networks that block UDP comes from two studies of 2016 that RFC 9308 cites, and the page says so. |
| E     | E10 | n/a   | nothing to correct.                                                                                                                                                  |
| P     | P1  | pass  | Contracts, starter, attempt test, practice test, model tests and README.                                                                                             |
| P     | P2  | pass  | Eight cases, two of them with refusals.                                                                                                                              |
| P     | P3  | pass  | 8 of 8 failed against the starter.                                                                                                                                   |
| P     | P4  | pass  | `practice.test.ts`, and a second implementation in Python with intervals instead of single characters.                                                               |
| P     | P5  | pass  | The worked packets and the prediction of card 01 are in no hidden case.                                                                                              |
| P     | P6  | pass  | Titled "Independent practice".                                                                                                                                       |
| P     | P7  | n/a   | no problem fits.                                                                                                                                                     |
| W     | W1  | pass  | Draft.                                                                                                                                                               |
| W     | W2  | pass  | Planned on main.                                                                                                                                                     |
| W     | W3  | pass  | One lesson in the commit.                                                                                                                                            |
| W     | W4  | pass  | Lab and recording, figures, then prose.                                                                                                                              |
| W     | W5  | pass  | Full gate and screenshot review.                                                                                                                                     |
| W     | W6  | pass  | VERIFICATION.md entry.                                                                                                                                               |
| W     | W7  | pass  | Conventional commit.                                                                                                                                                 |
| W     | W8  | pass  | Owner items below and in VERIFICATION.md.                                                                                                                            |
| W     | W9  | pass  | Path updated.                                                                                                                                                        |
| W     | W10 | pass  | Pushed only to the authorized branch.                                                                                                                                |

## Findings

### F1 · P3. No real QUIC packets (E3)

The owner decided on a model only. If a tool with HTTP/3 joins the toolchain later, a capture would show how little
of a QUIC packet can be read from outside.

## Factual errors

None found. Two gaps were closed during the review: the year of the studies on blocked UDP, and a sentence on header compression.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

F1, if the toolchain grows.

## Verification performed

`pnpm subject:report computer-networking/quic-http3` (no flags), `pnpm lab computer-networking/quic-http3` (8 of 8
failed), the lab's 16 tests, two runs of 20,000 random cases against a second implementation (38,544 distinct, none different), the full gate
recorded in `docs/VERIFICATION.md`, which included this file, and captures of every figure and several scene steps at 1280 and 390 px in
both themes. The cited pages were opened. Not checked: a real-device keyboard and screen-reader pass.
