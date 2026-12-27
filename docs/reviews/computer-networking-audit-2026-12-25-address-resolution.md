---
title: Computer Networking, address resolution lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-25
auditedCommit: 1f8dadc
scope: lesson computer-networking/address-resolution
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: address resolution lesson audit

## Verdict

The address resolution lesson meets the standard for an agent draft once F1
below is fixed, which this audit's commit does. It records the ARP request
and reply that come before a host's first datagram to a neighbour, and both
neighbour tables afterwards; traces a host's cache under RFC 826's reception
algorithm through waiting packets, an overheard request, an announcement and
expiry; and computes IPv6 solicited-node groups and their Ethernet addresses.
Its eight-case attempt lab fails against the starter, and an independent
Python implementation agrees on 1,000 of 1,000 inputs. **P0 0, P1 0, P2 1
(fixed here), P3 3 (one fixed here).**

## What is present

From `pnpm subject:report computer-networking/address-resolution` at the
audited commit: no flags.

| Lesson             | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Model disclosure | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ------------------ | --: | --: | --: | ------: | ----------------- | ----------: | ---------------- | ----: | ------------------: | ------------------: | --------: | -------: |
| address-resolution |  20 |   3 |   5 |       8 | 2 (0)             |           4 | yes              |     2 |               3 (3) |               1 (1) |         8 |        0 |

`ArpExchange` shows the recording, `CacheTrace` sits inside the first "Check
after predicting" disclosure and `SolicitedNode` inside the second.

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                                    |
| ----- | --- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | Cache, request and reply, who adds or updates, waiting packets, expiry, announcements, ARP's lack of authentication, Linux's states as a boundary, solicited-node groups. |
| C     | C2  | pass    | Neighbour Unreachability Detection is named as the model's boundary, not half taught.                                                                                     |
| C     | C3  | pass    | Prerequisite `computer-networking/ethernet-switching`; MAC delivery and EtherTypes are reused from the first two lessons.                                                 |
| C     | C4  | pass    | 20 minutes, one mechanism (address resolution), as the proposal joins ARP and IPv6.                                                                                       |
| C     | C5  | pass    | The switching and layers lessons are linked where they apply.                                                                                                             |
| C     | C6  | pass    | The recording uses the layers lesson's addresses and MAC addresses; the model's hosts are the recording's.                                                                |
| C     | C7  | n/a     | The subject's overview needs no change for this lesson.                                                                                                                   |
| C     | C8  | pass    | The topic moved from `planned` to `lessons` in `net-local-delivery`; one topic remains planned.                                                                           |
| L     | L1  | pass    | Concrete summary; three demonstrable objectives; `draft` / `agent`.                                                                                                       |
| L     | L2  | pass    | Five reasoning questions (first packet, why the target adds the asker, failover, IPv6, ARP spoofing); one has a follow-up.                                                |
| L     | L3  | pass    | Two frames nobody wrote as the hook, an office call-out as the analogy and "The analogy stops at who else writes something down". No other lesson uses it.                |
| L     | L4  | pass    | ARP, Neighbour Discovery, cache, request, reply, announcement, solicitation and solicited-node address are defined before use.                                            |
| L     | L5  | pass    | Two predictions, both gated.                                                                                                                                              |
| L     | L6  | pass    | The rules are stated before the first prediction and the address formation before the second.                                                                             |
| L     | L7  | pass    | Seven events are worked with the frames and cache after each.                                                                                                             |
| L     | L8  | partial | Overheard requests, expiry at the boundary, refusals and the no-IPv6 limit are stated, but the page did not say what happens when no reply comes (F1, fixed here).        |
| L     | L9  | pass    | Model disclosure, then "The tests check" paragraph.                                                                                                                       |
| L     | L10 | pass    | `01 /` is `pnpm lab computer-networking/address-resolution`; `02 /` runs the lab's tests, where the learner adds `queueLimit`.                                            |
| L     | L11 | pass    | One ConceptCheck, three options, one correct, each explained.                                                                                                             |
| L     | L12 | pass    | Five recap bullets.                                                                                                                                                       |
| L     | L13 | pass    | The two earlier lessons are linked with what they showed.                                                                                                                 |
| V     | V1  | pass    | The recording, the trace and the IPv6 mapping each carry one idea.                                                                                                        |
| V     | V2  | pass    | `ArpExchange` reads `neigh.txt` and names hosts from the model's addresses; `CacheTrace` and `SolicitedNode` call the model.                                              |
| V     | V3  | pass    | No overflow at 390 or 1280 px in either theme, or without JavaScript (VERIFICATION.md).                                                                                   |
| V     | V4  | pass    | The tables have row and column headers; the IPv6 figure is a definition list.                                                                                             |
| V     | V5  | pass    | Static figures; the disclosures open without JavaScript.                                                                                                                  |
| V     | V6  | n/a     | No widget.                                                                                                                                                                |
| V     | V7  | pass    | Captions start "Model:" or "Recorded" and say what is shortened and what is not recorded.                                                                                 |
| V     | V8  | n/a     | No figure replaced.                                                                                                                                                       |
| E     | E1  | pass    | Displayed code is `model.ts`, `example.ts` and `neigh.sh`.                                                                                                                |
| E     | E2  | pass    | `resolutionExample()` is asserted with `toBe`.                                                                                                                            |
| E     | E3  | pass    | `neigh.txt` is drift-checked and asserted frame by frame, with both tables; after this audit, also the EtherTypes the page cites.                                         |
| E     | E4  | n/a     | No measurements.                                                                                                                                                          |
| E     | E5  | n/a     | No measurements.                                                                                                                                                          |
| E     | E6  | pass    | The runner needs unshare, iproute2 and tcpdump; the native test skips when they are absent.                                                                               |
| E     | E7  | pass    | Every frame, cache and group was computed or read from the recording; see Verification performed.                                                                         |
| E     | E8  | pass    | Opened on 2026-12-24 and 2026-12-25: A Systems Approach 3.3.6, RFCs 826, 5227, 4861, 4291 and 2464, ip-neighbour(8) and the kernel's ip-sysctl page.                      |
| E     | E9  | pass    | The reception rules are RFC 826's and the book's; the announcement's effect on Linux is the kernel documentation's; the IPv6 part is labelled model-only.                 |
| E     | E10 | n/a     | No earlier record to correct.                                                                                                                                             |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                                                  |
| P     | P2  | pass    | Eight `unseen case` contracts; refusals expect `RangeError`.                                                                                                              |
| P     | P3  | pass    | `pnpm lab computer-networking/address-resolution`: 8 of 8 failed against the starter.                                                                                     |
| P     | P4  | pass    | `practice.test.ts` runs the contracts on `solve`; the Python implementation agreed on all 1,000 inputs.                                                                   |
| P     | P5  | pass    | The README's example and card 01's cache are not hidden cases.                                                                                                            |
| P     | P6  | pass    | README titled "Independent practice".                                                                                                                                     |
| P     | P7  | n/a     | No problem fits; the proposal lists none.                                                                                                                                 |
| W     | W1  | pass    | Draft status.                                                                                                                                                             |
| W     | W2  | pass    | "Address resolution: ARP and IPv6 neighbour discovery" was planned on main.                                                                                               |
| W     | W3  | pass    | One lesson in the commit.                                                                                                                                                 |
| W     | W4  | pass    | Recording and model with tests, contracts and cross-check, figures, then prose.                                                                                           |
| W     | W5  | pass    | Full gate and screenshot review (VERIFICATION.md), and the gate rerun after F1's fix.                                                                                     |
| W     | W6  | pass    | VERIFICATION.md entries.                                                                                                                                                  |
| W     | W7  | pass    | Conventional commit.                                                                                                                                                      |
| W     | W8  | pass    | Owner items listed in VERIFICATION.md, below and in the pull request.                                                                                                     |
| W     | W9  | pass    | The path was updated with the lesson; no e2e count depends on it.                                                                                                         |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                                     |

## Findings

### F1 · P2. What happens without a reply was not stated (L8) — fixed

The model holds waiting packets until a reply comes, however long, and the
page did not say so or what a real host does instead. The page now states the
boundary beside the waiting queue: RFC 4861 resends a solicitation about every
second (`RETRANS_TIMER`) and after three unanswered (`MAX_MULTICAST_SOLICIT`)
discards the waiting packets and reports the address unreachable. This also
answers the first interview question's follow-up.

### F2 · P3. ARP's EtherType was in the recording but not on the page (C3) — fixed

The recorded output shows ARP frames with EtherType `0x0806` beside IPv4's
`0x0800`, the field the layers lesson introduced, but the page did not point
it out. It now does, and a test asserts both values.

### F3 · P3. The announcement is not recorded (E3)

The announcement's effect rests on RFC 826, RFC 5227 and the kernel's
`arp_accept` text and is shown by the model, but not recorded, because the
toolchain has nothing that sends an arbitrary ARP packet. Smallest fix: add
a sender (such as `arping`) to the shared runner as a declared tool, with its
refusal path, and record a host updating an existing entry and a host
without one ignoring it.

### F4 · P3. IPv6 is model-only (E3)

The kernel the recordings run on has no IPv6, so the solicitation and its
multicast frame are computed, checked against RFC 4291's own example, but not
captured. Smallest fix: record `neigh-v6.sh` on a kernel with IPv6 and add it
to the registry.

## Factual errors

None found at the audited commit. Every frame, cache and group is asserted by
`labs/computer-networking/address-resolution/model.test.ts`. Card 01's test
expectation, which first expected an empty cache, was corrected by hand
before it ran, as VERIFICATION.md records.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

1. F1 and F2 are fixed in this commit.
2. F3 and F4 need tooling the owner can choose to add.

## Verification performed

`pnpm subject:report computer-networking/address-resolution` (no flags),
`pnpm lab computer-networking/address-resolution` (8 of 8 failed),
`pnpm exec vitest run labs/computer-networking/address-resolution/` (17
passed), the Python cross-check (1,000 of 1,000 agree),
`node labs/computer-networking/native/registry.ts --record --only neigh` and
two reruns showing `same`, the full gate recorded in `docs/VERIFICATION.md`
and its rerun after F1's fix, `pnpm shots
computer-networking/address-resolution` plus a Playwright capture with every
disclosure open at 1280 and 390 px in both themes and the page without
JavaScript (every image opened), and the cited pages opened. Not checked: a
real-device keyboard and screen-reader pass.
