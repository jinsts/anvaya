---
title: Computer Networking, Layers and encapsulation lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-24
auditedCommit: 8aeee9c
scope: lesson computer-networking/layers-and-encapsulation
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: Layers and encapsulation lesson audit

## Verdict

The first Computer Networking lesson meets the standard for an agent draft
once F1 below is fixed, which this audit's commit does. It reads a real SYN
byte by byte as three headers, follows each header's own fields to the next,
derives payload room from the MTU, and checks the model against a recorded
3,000-byte write frame for frame. Every number on the page comes from the lab
model or from three namespace recordings, and the capture is compared on
every check. Its eight-case attempt lab fails against the starter, and an
independent Python implementation agrees on 1,000 of 1,000 inputs. **P0 0,
P1 0, P2 1 (fixed here), P3 2.**

## What is present

From `pnpm subject:report computer-networking/layers-and-encapsulation` at
the audited commit: no flags.

| Lesson                   | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Model disclosure | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ------------------------ | --: | --: | --: | ------: | ----------------- | ----------: | ---------------- | ----: | ------------------: | ------------------: | --------: | -------: |
| layers-and-encapsulation |  25 |   3 |   5 |       9 | 2 (0)             |           4 | yes              |     2 |               4 (4) |               1 (1) |         8 |        0 |

`SynBytes` opens "Three headers in one SYN", `SegmentFrames` and
`PayloadRoom` sit inside the two "Check after predicting" disclosures, and
`HeaderShare` illustrates "What headers cost". The capture script and its
normalized output are in their own disclosure.

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                                                                                     |
| ----- | --- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | Headers, encapsulation, demultiplexing keys, MTU, MSS, options, overhead, path MTU and offload are taught for Chapter 1's first page; fragmentation and path MTU discovery in depth belong to Chapter 2's IP lessons (F3). |
| C     | C2  | pass    | Path MTU discovery is one labelled paragraph pointing at RFC 1191, not half a lesson.                                                                                                                                      |
| C     | C3  | pass    | Prerequisite `operating-systems-runtime-internals/file-descriptors`; the socket is reused, not re-taught.                                                                                                                  |
| C     | C4  | pass    | 25 minutes, one mechanism (wrapping a payload in headers that must fit the MTU).                                                                                                                                           |
| C     | C5  | pass    | The file descriptors lesson is linked where the socket appears.                                                                                                                                                            |
| C     | C6  | pass    | One connection, client namespace to server namespace, runs through the SYN, the write, the pitfall and the example; the subject's later lessons reuse the setup.                                                           |
| C     | C7  | n/a     | The subject's overview predates this lesson and needs no change for it.                                                                                                                                                    |
| C     | C8  | pass    | The topic moved from `planned` to `lessons` in `net-local-delivery`; three topics remain planned.                                                                                                                          |
| L     | L1  | pass    | Concrete summary; three demonstrable objectives; `draft` / `agent`.                                                                                                                                                        |
| L     | L2  | pass    | Five reasoning questions (layering, MTU and MSS, small messages, a VPN that hangs large requests, oversized segments in a capture); one has a follow-up.                                                                   |
| L     | L3  | pass    | The 74-byte SYN as the hook, envelopes inside envelopes as the analogy and "The analogy stops at size". No other lesson uses it.                                                                                           |
| L     | L4  | pass    | Header, payload, encapsulation, demultiplexing key, MTU and MSS are defined before use; each section has a figure or a gated one.                                                                                          |
| L     | L5  | pass    | Two predictions, both gated.                                                                                                                                                                                               |
| L     | L6  | pass    | The segment sizes and the tunnel's payload sit in disclosures; the text before each prediction gives the rule, not the outcome.                                                                                            |
| L     | L7  | pass    | The 3,000-byte write is worked from the MTU to each frame length; the tunnel case is worked step by step.                                                                                                                  |
| L     | L8  | pass    | Exact fit, one byte over, no payload, IPv6, UDP, a jumbo MTU and refusals are stated and tested.                                                                                                                           |
| L     | L9  | pass    | Model disclosure, then "The tests check" paragraph.                                                                                                                                                                        |
| L     | L10 | pass    | `01 /` is `pnpm lab computer-networking/layers-and-encapsulation`; `02 /` runs the lab's tests, where the learner adds `separately` and `batched`.                                                                         |
| L     | L11 | pass    | One ConceptCheck, three options, one correct, each explained.                                                                                                                                                              |
| L     | L12 | pass    | Five recap bullets.                                                                                                                                                                                                        |
| L     | L13 | pass    | File descriptors is linked with what it provides.                                                                                                                                                                          |
| V     | V1  | pass    | The SYN's headers, the three frames, payload room per stack and payload share by size each carry one idea.                                                                                                                 |
| V     | V2  | pass    | `SynBytes` reads `syn-bytes.json`, `SegmentFrames` reads `model.ts` and `capture.txt`, and the two tables call `model.ts`. The tunnel row's 80 bytes is labelled illustrative.                                             |
| V     | V3  | pass    | No overflow at 390 or 1280 px in either theme, or without JavaScript (VERIFICATION.md).                                                                                                                                    |
| V     | V4  | pass    | Header sections are labelled with their size; the hex bytes are hidden from screen readers and their meaning is listed as text; the tables have row and column headers; the frame bars repeat their numbers in text.       |
| V     | V5  | pass    | Static figures; the disclosures open without JavaScript.                                                                                                                                                                   |
| V     | V6  | n/a     | No widget.                                                                                                                                                                                                                 |
| V     | V7  | pass    | Captions start "Model:" or "Recorded" and say where the values come from.                                                                                                                                                  |
| V     | V8  | n/a     | No figure replaced.                                                                                                                                                                                                        |
| E     | E1  | pass    | Displayed code is `model.ts`, `example.ts` and `capture.sh`.                                                                                                                                                               |
| E     | E2  | pass    | `layersExample()` is asserted with `toBe`.                                                                                                                                                                                 |
| E     | E3  | partial | `capture.txt` is drift-checked, but at the audited commit the claim that every data segment carries a 12-byte timestamp option rested on frame lengths, which the normalized capture strips of options (F1, fixed here).   |
| E     | E4  | pass    | `syn-bytes.json` and `offload.json` carry date, kernel, tool versions and command.                                                                                                                                         |
| E     | E5  | pass    | The measurements are asserted only where stable (header sizes, options, totals), not on ports, sequence numbers or timestamps.                                                                                             |
| E     | E6  | pass    | The runner needs unshare, iproute2 and tcpdump; the native test skips when they are absent, and the README says how to provide them.                                                                                       |
| E     | E7  | pass    | Every byte count was computed or read from a recording; see Verification performed.                                                                                                                                        |
| E     | E8  | pass    | Opened on 2026-12-24: A Systems Approach 1.3 and 2.6, RFCs 894, 791, 9293, 2464, 8200 and 1191, and the kernel's Segmentation Offloads page.                                                                               |
| E     | E9  | pass    | Header formats and limits are the sources'; segment sizes and offload behaviour are the recordings', and the page says which.                                                                                              |
| E     | E10 | n/a     | No earlier record to correct.                                                                                                                                                                                              |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                                                                                                   |
| P     | P2  | pass    | Eight `unseen case` contracts; refusals expect `RangeError`.                                                                                                                                                               |
| P     | P3  | pass    | `pnpm lab computer-networking/layers-and-encapsulation`: 8 of 8 failed against the starter.                                                                                                                                |
| P     | P4  | pass    | `practice.test.ts` runs the contracts on `solve`; the Python implementation agreed on all 1,000 inputs.                                                                                                                    |
| P     | P5  | pass    | The README's example (2,000 bytes over MTU 1,000) and card 01's IPv6 case are not hidden cases.                                                                                                                            |
| P     | P6  | pass    | README titled "Independent practice".                                                                                                                                                                                      |
| P     | P7  | n/a     | No problem fits; the proposal lists none.                                                                                                                                                                                  |
| W     | W1  | pass    | Draft status.                                                                                                                                                                                                              |
| W     | W2  | pass    | "Layers and encapsulation: Envelopes inside envelopes" was planned on main.                                                                                                                                                |
| W     | W3  | pass    | One lesson in the commit, with the subject's native registry it needs.                                                                                                                                                     |
| W     | W4  | pass    | Recordings and model with tests, contracts and cross-check, figures, then prose.                                                                                                                                           |
| W     | W5  | pass    | Full gate and screenshot review (VERIFICATION.md), and the gate rerun after F1's fix.                                                                                                                                      |
| W     | W6  | pass    | VERIFICATION.md entries.                                                                                                                                                                                                   |
| W     | W7  | pass    | Conventional commit.                                                                                                                                                                                                       |
| W     | W8  | pass    | Owner items listed in VERIFICATION.md, below and in the pull request.                                                                                                                                                      |
| W     | W9  | pass    | The path and the catalog test were updated together.                                                                                                                                                                       |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                                                                                      |

## Findings

### F1 · P2. The timestamp option on data segments was inferred, not recorded (E3, E9) — fixed

The page said each data segment carries a 12-byte timestamp option. The
normalized capture keeps only the SYN's MSS option, and the frame length
shows only that the TCP header is 32 bytes, not what fills it. This audit's
commit adds a measurement, `segment-bytes.sh`, that records the first data
segment's 66 header bytes. It shows a 1500-byte packet whose TCP header holds
two no-operation bytes and the 10-byte timestamp option. A test asserts this,
and the check-after text now cites the recording.

### F2 · P3. Small wording issues (L4)

A parenthesis "(RFC 2464 is the reference)" interrupted a sentence, and a
pitfall line was wrapped mid-sentence in the source. Both are tidied in this
commit; neither changed meaning.

### F3 · P3. Path MTU discovery is one paragraph with no evidence (C1)

The don't-fragment bit is recorded and asserted, but the "Datagram Too Big"
exchange and black-holed large packets are described from RFC 1191 only. The
proposal places fragmentation and path MTU in Chapter 2. Smallest fix: when
that chapter is drafted, record a namespace path with a smaller MTU on a
router link and link back here.

## Factual errors

None found at the audited commit beyond F1's unsupported specificity. Every
number is asserted by
`labs/computer-networking/layers-and-encapsulation/model.test.ts` against the
model or a recording, and the cited claims were checked against the pages
listed under E8. Screenshot review before this audit caught a missing space
in the frame labels, recorded in VERIFICATION.md; writing the offload
measurement showed that the receiver's capture also merges segments, and the
pitfall was corrected before the draft was committed.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

1. F1 and F2 are fixed in this commit.
2. F3 waits for Chapter 2.

## Verification performed

`pnpm subject:report computer-networking/layers-and-encapsulation` (no
flags), `pnpm lab computer-networking/layers-and-encapsulation` (8 of 8
failed), `pnpm exec vitest run labs/computer-networking/` (26 passed, the
native test skipped without its tools there; 4 passed with `ANVAYA_UNSHARE`,
`ANVAYA_IPROUTE2` and `ANVAYA_TCPDUMP` set), the Python cross-check (1,000 of
1,000 agree), `node labs/computer-networking/native/registry.ts
--record-measurements --only segment-bytes`, the full gate recorded in
`docs/VERIFICATION.md` and its rerun after F1's fix, `pnpm shots
computer-networking/layers-and-encapsulation` plus a Playwright capture with
every disclosure open at 1280 and 390 px in both themes and the page without
JavaScript (every image opened), and the cited pages opened. Not checked: a
real-device keyboard and screen-reader pass.
