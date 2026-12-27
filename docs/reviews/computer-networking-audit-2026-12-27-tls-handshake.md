---
title: Computer Networking, TLS 1.3 handshake lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-27
auditedCommit: c2ebdcd
scope: lesson computer-networking/tls-handshake
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: TLS 1.3 handshake lesson audit

## Verdict

The lesson meets the standard for an agent draft. One recording shows every
handshake that the page explains, from both ends and from the way between them, and the
model of the order agrees with a second program. The section on the retry had no
figure (P2); its ladder was added with this audit. Nothing blocks the owner's review.
**P0 0, P1 0, P2 0 open (1 fixed), P3 3.**

## What is present

From `pnpm subject:report computer-networking/tls-handshake` at the audited commit: no
flags.

| Lesson        | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Model disclosure | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ------------- | --: | --: | --: | ------: | ----------------- | ----------: | ---------------- | ----: | ------------------: | ------------------: | --------: | -------: |
| tls-handshake |  30 |   3 |   5 |       6 | 3 (0)             |           5 | yes              |     2 |               4 (4) |               1 (1) |         8 |        0 |

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                  |
| ----- | --- | ------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | Key shares, the messages and what they prove, the retry, resumption and 0-RTT, as the proposal lists.                                   |
| C     | C2  | pass    | Cryptographic primitives belong to the planned lesson on cryptography, and certificates to the next page.                               |
| C     | C3  | pass    | `tcp-connections` and `latency-and-bandwidth` come earlier in the path.                                                                 |
| C     | C4  | pass    | 30 minutes, the upper end. A first and a second visit are one topic, because early data makes sense only after both.                    |
| C     | C5  | pass    | The cost of round trips stays in the latency lesson, which is linked and was corrected.                                                 |
| C     | C6  | pass    | The order that a client sends early is the same service as in the sockets chapter.                                                      |
| C     | C7  | n/a     | judged in the chapter audit.                                                                                                            |
| C     | C8  | pass    | The topic moved from `planned` to `lessons`.                                                                                            |
| L     | L1  | pass    | Concrete summary, three demonstrable objectives, `draft` and `agent`.                                                                   |
| L     | L2  | pass    | Five reasoning questions, four with a follow-up.                                                                                        |
| L     | L3  | pass    | One order that arrives twice, a first meeting of business partners, and "The analogy stops at the next table". No other lesson uses it. |
| L     | L4  | pass    | Every section has a figure or a table. The retry had none; its ladder was added with this audit.                                        |
| L     | L5  | pass    | Three predictions, all gated.                                                                                                           |
| L     | L6  | pass    | The ladder of the second visit and the replay are shown only inside their disclosures.                                                  |
| L     | L7  | pass    | The same handshake four times: first visit, retry, ticket and early data.                                                               |
| L     | L8  | pass    | A slow first connection for some clients, a copied certificate, a changed bit, and an order sent again.                                 |
| L     | L9  | pass    | Model disclosure, then "The tests check".                                                                                               |
| L     | L10 | pass    | `01 /` is the lab; `02 /` decides which requests may go early.                                                                          |
| L     | L11 | pass    | One ConceptCheck with three explained options.                                                                                          |
| L     | L12 | pass    | Five bullets.                                                                                                                           |
| L     | L13 | pass    | The latency lesson links here, and the connection lesson is linked for what it teaches.                                                 |
| V     | V1  | pass    | Ladders of messages, a listener's view, round trips as bars, and a replay.                                                              |
| V     | V2  | pass    | The recorded handshakes with the tested model.                                                                                          |
| V     | V3  | pass    | No overflow at 390 or 1280 px in either theme or without JavaScript.                                                                    |
| V     | V4  | pass    | Encrypted messages differ by border and weight, and are named for screen readers.                                                       |
| V     | V5  | pass    | No widget; every figure is static.                                                                                                      |
| V     | V6  | n/a     | no widget.                                                                                                                              |
| V     | V7  | pass    | Captions say computed or recorded.                                                                                                      |
| V     | V8  | n/a     | nothing replaced.                                                                                                                       |
| E     | E1  | pass    | Model, example, script and relay are imported.                                                                                          |
| E     | E2  | pass    | The output is asserted exactly.                                                                                                         |
| E     | E3  | pass    | `handshakes.txt` is compared on every native check.                                                                                     |
| E     | E4  | n/a     | no measurement of time.                                                                                                                 |
| E     | E5  | pass    | The page names OpenSSL 3.5.5, one machine, and what the model leaves out.                                                               |
| E     | E6  | pass    | The runner needs unshare, iproute2 and openssl, and skips without them.                                                                 |
| E     | E7  | pass    | Every number comes from the recording, the model or a cited page.                                                                       |
| E     | E8  | pass    | RFC 9846, 8470 and 9849 and the book chapter were opened.                                                                               |
| E     | E9  | partial | Two one-line statements, on Encrypted Client Hello and on quantum computers, are not demonstrated (F1).                                 |
| E     | E10 | pass    | The latency lesson said that a resumed session needs no round trip. Corrected with the lesson.                                          |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                |
| P     | P2  | pass    | Eight cases with refusals.                                                                                                              |
| P     | P3  | pass    | 8 of 8 failed against the starter.                                                                                                      |
| P     | P4  | pass    | `practice.test.ts`, and a second program in Python on about 20,000 random transcripts.                                                  |
| P     | P5  | pass    | Neither card is a hidden case.                                                                                                          |
| P     | P6  | pass    | Titled "Independent practice".                                                                                                          |
| P     | P7  | n/a     | no problem fits.                                                                                                                        |
| W     | W1  | pass    | Draft.                                                                                                                                  |
| W     | W2  | pass    | Planned on main.                                                                                                                        |
| W     | W3  | pass    | One lesson in the commit.                                                                                                               |
| W     | W4  | pass    | Lab and recording, figures, then prose.                                                                                                 |
| W     | W5  | pass    | Full gate and screenshot review.                                                                                                        |
| W     | W6  | pass    | VERIFICATION.md entry.                                                                                                                  |
| W     | W7  | pass    | Conventional commit.                                                                                                                    |
| W     | W8  | pass    | Owner items below and in VERIFICATION.md.                                                                                               |
| W     | W9  | pass    | Path updated.                                                                                                                           |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                   |

## Findings

### Fixed · P2. The retry had no figure (L4)

"When the guess is wrong" described four flights in prose only, and the bars of round
trips come two sections later. The ladder component could draw it already.

### F1 · P3. Two extensions are named and not shown (E9)

Encrypted Client Hello hides the server's name, and the default key share is meant to
withstand quantum computers. Each has one sentence. Ubuntu's OpenSSL 3.5.5 has no Encrypted
Client Hello, so the first cannot be recorded with the present tools.

### F2 · P3. Early data is not connected to HTTP by a recording (L8)

The rules for `GET` and `425 Too Early` are cited from RFC 8470. A small server that
answers 425 would show the retry. The planned page on HTTP semantics would be the place.

### F3 · P3. The page is at the upper end of its time (C4)

30 minutes for seven sections. If learners stop before early data, the page can be
split after "The second visit".

## Factual errors

None left. The lesson's own claims were compared with the recording. An error in the latency
lesson was corrected in the lesson's commit.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

F2 with the page on HTTP semantics, then F1 when the tools allow it, and F3 after the owner's reading.

## Verification performed

`pnpm subject:report computer-networking/tls-handshake` (no flags),
`pnpm lab computer-networking/tls-handshake` (8 of 8 failed), the lab's 21 tests, the
comparison with the second program, repeats of the recording under load, the full
gate recorded in `docs/VERIFICATION.md` and its rerun with this audit, captures of every
figure with every disclosure open at 1280 and 390 px in both themes, and the cited
pages opened. Not checked: a real-device keyboard and screen-reader pass.
