---
title: Computer Networking, Packet captures lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-28
auditedCommit: 4760bac
scope: lesson computer-networking/packet-captures
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: Packet captures lesson audit

## Verdict

The lesson meets the standard for an agent draft. The model reads `tcpdump`'s own output of two recordings, and agrees with a second implementation on more than 36,000 distinct random captures. Nothing blocks the owner's review. **P0 0, P1 0, P2 0, P3 3.**

## What is present

From `pnpm subject:report computer-networking/packet-captures` at the audited commit: no flags.

| Lesson          | Min | Obj |  IQ | Src | Predict (ungated) | Check-after | Model disclosure | Cards | Checks | Recap | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| --------------- | --: | --: | --: | --: | ----------------- | ----------: | ---------------- | ----: | -----: | ----: | ------------------- | ------------------- | --------: | -------: |
| packet-captures |  25 |   3 |   5 |   4 | 3 (0)             |           4 | yes              |     2 |      1 |     5 | 2 (2)               | 1 (1)               |         8 |        0 |

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                        |
| ----- | --- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | Filters, one connection line by line, pauses, repeated segments and resets, and where to capture, as the proposal lists.                      |
| C     | C2  | pass    | No tour of a program: Wireshark is named where it does the same as the text.                                                                  |
| C     | C3  | pass    | Needs the TCP life cycle, reliability and TLS, all earlier.                                                                                   |
| C     | C4  | pass    | 25 minutes, one skill.                                                                                                                        |
| C     | C5  | pass    | Flags, retransmission and TLS are linked to their own pages.                                                                                  |
| C     | C6  | pass    | An order and a price list of the shop.                                                                                                        |
| C     | C7  | n/a     | judged in the chapter audit.                                                                                                                  |
| C     | C8  | pass    | The topic moved from `planned` to `lessons`.                                                                                                  |
| L     | L1  | pass    | Concrete summary, three demonstrable objectives, `draft` and `agent`.                                                                         |
| L     | L2  | pass    | Five reasoning questions, two with follow-ups.                                                                                                |
| L     | L3  | pass    | Two teams that blame each other, a flight recorder, and "The analogy stops at the voices in the cockpit".                                     |
| L     | L4  | partial | Mixed streams and the place of a capture beside a balancer have no figure (F1).                                                               |
| L     | L5  | pass    | Two predictions with a disclosure, and two in the scene.                                                                                      |
| L     | L6  | pass    | The phases are only inside their disclosure, and the scene never shows a capture that it asks for.                                            |
| L     | L7  | pass    | Ten recorded packets, and one recorded HTTPS request.                                                                                         |
| L     | L8  | pass    | A filter that is too narrow, an ACK that is no answer, a file full of secrets, and a harmless reset.                                          |
| L     | L9  | pass    | Model disclosure, then "The tests check".                                                                                                     |
| L     | L10 | pass    | `01 /` is the lab; `02 /` compares two captures on paper.                                                                                     |
| L     | L11 | pass    | One ConceptCheck with three explained options.                                                                                                |
| L     | L12 | pass    | Five bullets.                                                                                                                                 |
| L     | L13 | pass    | Links back to TCP, round trips, TLS and certificates.                                                                                         |
| V     | V1  | pass    | Bars for the phases, a scene for two captures, text for real lines.                                                                           |
| V     | V2  | pass    | The phases are computed from the recorded packets, the scene from a tested model.                                                             |
| V     | V3  | pass    | No overflow at 390 or 1280 px, checked in both themes.                                                                                        |
| V     | V4  | pass    | Each packet carries its name, and each bar its time.                                                                                          |
| V     | V5  | pass    | One scene; the bars are static.                                                                                                               |
| V     | V6  | pass    | The scene is the shared player: buttons, keys and a text version of every step.                                                               |
| V     | V7  | n/a     | the times were recorded.                                                                                                                      |
| V     | V8  | n/a     | nothing replaced.                                                                                                                             |
| E     | E1  | pass    | Model, example, script and programs are imported.                                                                                             |
| E     | E2  | pass    | The output is asserted exactly.                                                                                                               |
| E     | E3  | pass    | `capture.txt` is compared on every native check. `request.json` was recorded with provenance.                                                 |
| E     | E4  | pass    | The times come from one run on a machine with other work. Tests assert only wide limits, and the page says that both ends are on one machine. |
| E     | E5  | pass    | The page names tcpdump 4.99.6 and what the recorded lines leave out.                                                                          |
| E     | E6  | pass    | The runner needs unshare, iproute2, nft, tcpdump, curl, dig and openssl, and skips without them.                                              |
| E     | E7  | pass    | Every recorded result in the text is asserted by a test, except the reset at the end of the HTTPS request (F2).                               |
| E     | E8  | pass    | pcap-filter(7), tcpdump(1) and two sections of the Wireshark guide were opened.                                                               |
| E     | E9  | partial | The reset at the end came in 28 of 30 repeats, so it is described and not recorded (F2).                                                      |
| E     | E10 | n/a     | nothing to correct.                                                                                                                           |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                      |
| P     | P2  | pass    | Eight cases, one with two refusals.                                                                                                           |
| P     | P3  | pass    | 8 of 8 failed against the starter.                                                                                                            |
| P     | P4  | pass    | `practice.test.ts`, a second implementation in Python that splits the connections first, and the output of `tcpdump` for recorded files.      |
| P     | P5  | pass    | The recorded connections, the README example and the question at the end use other numbers than the hidden cases.                             |
| P     | P6  | pass    | Titled "Independent practice".                                                                                                                |
| P     | P7  | n/a     | no problem fits.                                                                                                                              |
| W     | W1  | pass    | Draft.                                                                                                                                        |
| W     | W2  | pass    | Planned on main.                                                                                                                              |
| W     | W3  | pass    | One lesson in the commit.                                                                                                                     |
| W     | W4  | pass    | Lab and recording, figures, then prose.                                                                                                       |
| W     | W5  | pass    | Full gate and screenshot review.                                                                                                              |
| W     | W6  | pass    | VERIFICATION.md entry.                                                                                                                        |
| W     | W7  | pass    | Conventional commit.                                                                                                                          |
| W     | W8  | pass    | Owner items below and in VERIFICATION.md.                                                                                                     |
| W     | W9  | pass    | Path updated.                                                                                                                                 |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                         |

## Findings

### F1 · P3. Two points without a figure (L4)

How two mixed connections are taken apart, and what is seen on either side of a balancer. Skill: enhance-lesson.

### F2 · P3. The harmless reset is not in the recording (E7)

It depends on which side is faster. The recorded filter leaves that port out, and the script says why.

### F3 · P3. Wireshark is not shown (C1)

It needs a screen. Its guide is cited for "Follow stream" and for the analysis of repeated segments.

## Factual errors

None left. A first version of the recording expected the reset at the end every time; the repeats under load showed that it is sometimes missing.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

F1.

## Verification performed

`pnpm subject:report computer-networking/packet-captures` (no flags), `pnpm lab computer-networking/packet-captures` (8 of 8
failed), the lab's 21 tests, two runs of 20,000 random captures against a second implementation (18,221 and 18,203 distinct, none different), 36 repeats of the recording beside five busy
loops, the full gate recorded in `docs/VERIFICATION.md`, which included this file, and captures of every figure
and several scene steps at 1280 and 390 px in both themes. The cited pages were opened. Not checked: a real-device
keyboard and screen-reader pass.
