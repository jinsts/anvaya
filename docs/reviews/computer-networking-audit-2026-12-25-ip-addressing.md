---
title: Computer Networking, IP addressing and subnets lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-25
auditedCommit: 2fe9bf0
scope: lesson computer-networking/ip-addressing
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: IP addressing and subnets lesson audit

## Verdict

The lesson meets the standard for an agent draft. It teaches a CIDR block as a
count of leading bits, uses that to decide whether a host delivers a packet
itself, and splits and sizes blocks in IPv4 and IPv6. Its model reproduces
examples from _A Systems Approach_, RFC 4291 and RFC 5952, and agrees with
Python's `ipaddress` module on 1,200 of 1,200 random inputs. **P0 0, P1 0, P2
0, P3 4 (one fixed here).**

## What is present

From `pnpm subject:report computer-networking/ip-addressing` at the audited
commit: no flags.

| Lesson        | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Model disclosure | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ------------- | --: | --: | --: | ------: | ----------------- | ----------: | ---------------- | ----: | ------------------: | ------------------: | --------: | -------: |
| ip-addressing |  25 |   3 |   5 |       7 | 2 (0)             |           4 | yes              |     2 |               5 (5) |               1 (1) |         8 |        1 |

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                            |
| ----- | --- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | Addresses, prefixes, masks, subnets, private ranges and IPv6 text, as the proposal lists.                                                                         |
| C     | C2  | pass    | Routing beyond "a neighbour or the router" is left to the next page.                                                                                              |
| C     | C3  | pass    | Address resolution and binary representation; the second is the proposal's, and the first replaces the layers lesson it follows from.                             |
| C     | C4  | pass    | 25 minutes, one question: which addresses belong together.                                                                                                        |
| C     | C5  | pass    | ARP and binary place values are linked, not retaught.                                                                                                             |
| C     | C6  | pass    | The block 10.20.0.0/16 and its /18s are the ones the next page routes; the running request of Chapter 1 returns there.                                            |
| C     | C7  | n/a     | the overview is judged in the chapter audit.                                                                                                                      |
| C     | C8  | pass    | The topic moved from `planned` to `lessons`.                                                                                                                      |
| L     | L1  | pass    | Concrete summary, three demonstrable objectives, `draft` and `agent`.                                                                                             |
| L     | L2  | pass    | Five reasoning questions, one with a follow-up.                                                                                                                   |
| L     | L3  | pass    | A firewall rule that splits neighbours as the hook, a postal address as the analogy, and "The analogy stops at where the lines are cut". No other lesson uses it. |
| L     | L4  | pass    | CIDR, prefix length, block, mask, network and broadcast address, router and subnet are defined at first use.                                                      |
| L     | L5  | pass    | Two predictions, both gated.                                                                                                                                      |
| L     | L6  | pass    | The method is shown on the host's own address before the first prediction asks about four others; the second prediction's block appears nowhere earlier.          |
| L     | L7  | pass    | The site's block is split into four and the host's subnet worked in bits.                                                                                         |
| L     | L8  | pass    | /31, /32, IPv6, disagreeing prefix lengths and refusals.                                                                                                          |
| L     | L9  | pass    | Model disclosure, then "The tests check".                                                                                                                         |
| L     | L10 | pass    | `01 /` is the lab; `02 /` extends the model.                                                                                                                      |
| L     | L11 | pass    | One ConceptCheck with three explained options.                                                                                                                    |
| L     | L12 | pass    | Five bullets.                                                                                                                                                     |
| L     | L13 | pass    | Address resolution and binary representation are linked with what they showed.                                                                                    |
| V     | V1  | pass    | Bits, sizes, decisions, split and IPv6 each have one figure.                                                                                                      |
| V     | V2  | pass    | All five call the tested model.                                                                                                                                   |
| V     | V3  | pass    | No overflow at 390 or 1280 px in either theme or without JavaScript.                                                                                              |
| V     | V4  | pass    | The prefix is underlined and bold as well as tinted; tables have headers.                                                                                         |
| V     | V5  | pass    | Static.                                                                                                                                                           |
| V     | V6  | n/a     | no widget.                                                                                                                                                        |
| V     | V7  | pass    | Captions start "Model:".                                                                                                                                          |
| V     | V8  | n/a     | nothing replaced.                                                                                                                                                 |
| E     | E1  | pass    | `model.ts` and `example.ts` are imported.                                                                                                                         |
| E     | E2  | pass    | `addressingExample()` is asserted exactly.                                                                                                                        |
| E     | E3  | n/a     | the proposal plans no recording (F2).                                                                                                                             |
| E     | E4  | n/a     | no timing.                                                                                                                                                        |
| E     | E5  | n/a     | no timing.                                                                                                                                                        |
| E     | E6  | n/a     | no native tool.                                                                                                                                                   |
| E     | E7  | partial | Every figure and the worked output come from the model, but two facts in the text had no test (F1, fixed here).                                                   |
| E     | E8  | pass    | Opened on 2026-12-25: RFC 4632, 1918, 3021, 4291, 5952 and 6890, and _A Systems Approach_ 3.3.                                                                    |
| E     | E9  | partial | A cloud platform reserving more addresses has no source (F3).                                                                                                     |
| E     | E10 | pass    | Three earlier verification entries were corrected with this lesson.                                                                                               |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                                          |
| P     | P2  | pass    | Eight cases; refusals expect `RangeError`.                                                                                                                        |
| P     | P3  | pass    | 8 of 8 failed against the starter.                                                                                                                                |
| P     | P4  | pass    | `practice.test.ts`, and Python on 1,200 inputs.                                                                                                                   |
| P     | P5  | pass    | Card 01's block and the README's are not hidden cases.                                                                                                            |
| P     | P6  | pass    | Titled "Independent practice".                                                                                                                                    |
| P     | P7  | pass    | Validate IP Address applies address parsing; the difficulty and access were checked with LeetCode, the lists with their data.                                     |
| W     | W1  | pass    | Draft.                                                                                                                                                            |
| W     | W2  | pass    | Planned on main.                                                                                                                                                  |
| W     | W3  | pass    | One lesson in the commit.                                                                                                                                         |
| W     | W4  | pass    | Lab, figures, then prose.                                                                                                                                         |
| W     | W5  | pass    | Full gate and screenshot review.                                                                                                                                  |
| W     | W6  | pass    | VERIFICATION.md entry.                                                                                                                                            |
| W     | W7  | pass    | Conventional commit.                                                                                                                                              |
| W     | W8  | pass    | Owner items below and in VERIFICATION.md.                                                                                                                         |
| W     | W9  | pass    | Path, chapter list and problem counts updated.                                                                                                                    |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                             |

## Findings

### F1 · P3. Two facts in the text had no test (E7) — fixed

The page says that a /56 holds 256 /64s, and the concept check that
192.168.5.100/26 and 192.168.5.70 share a subnet that 192.168.5.130 is not in.
Both are right, but nothing would have caught a later mistake. The model's
tests now assert them.

### F2 · P3. The pitfall is modelled, not recorded (E3)

Two hosts with different prefix lengths decide differently in the model. The
runner could now record it: one namespace with a /16, one with a /18 behind a
router, and the unanswered ARP request on the first one's link. The proposal
plans no recording for this page, so it is left to the owner.

### F3 · P3. Reserved cloud addresses have no source (E9)

The text and one interview answer say that a cloud platform may reserve more
addresses of a subnet. That is worded as a possibility and no platform is
named, because no cloud provider's documentation is registered. Smallest fix:
register one and give its number, or remove the remark.

### F4 · P3. "The next lesson" is not a link (L13)

Two sentences point to the routing and NAT pages, which do not exist at this
commit. Smallest fix: link each when its lesson is added.

## Factual errors

None found.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

1. F1 is fixed in this commit.
2. F4 with the next two lessons.
3. F2 and F3 are the owner's to decide.

## Verification performed

`pnpm subject:report computer-networking/ip-addressing` (no flags), `pnpm lab
computer-networking/ip-addressing` (8 of 8 failed), `pnpm exec vitest run
labs/computer-networking/ip-addressing/` (24 passed with F1's test), the Python
cross-check (1,200 of 1,200 agree), the full gate recorded in
`docs/VERIFICATION.md` and its rerun with this audit, captures of every figure
with every disclosure open at 1280 and 390 px in both themes and of the page
without JavaScript, and the cited pages opened. Not checked: a real-device
keyboard and screen-reader pass.
