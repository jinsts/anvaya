---
title: Computer Networking, DNS lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-28
auditedCommit: e69e693
scope: lesson computer-networking/dns-resolution
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: DNS lesson audit

## Verdict

The lesson meets the standard for an agent draft. The model agrees with a second program on 20,000 random sets of zones and queries, and its resolver answered real questions from `dig`. Nothing blocks the owner's review. **P0 0, P1 0, P2 0, P3 3.**

## What is present

From `pnpm subject:report computer-networking/dns-resolution` at the audited commit: no flags.

| Lesson         | Min | Obj |  IQ | Src | Predict (ungated) | Check-after | Model disclosure | Cards | Checks | Recap | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| -------------- | --: | --: | --: | --: | ----------------- | ----------: | ---------------- | ----: | -----: | ----: | ------------------- | ------------------- | --------: | -------: |
| dns-resolution |  30 |   3 |   5 |  10 | 3 (0)             |           4 | yes              |     2 |      1 |     5 | 2 (2)               | 1 (1)               |         8 |        0 |

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                        |
| ----- | --- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | Stub, resolver and authoritative servers, referrals, aliases, TTL expiry and negative caching, as the proposal lists. UDP is taught here, as decided.         |
| C     | C2  | pass    | Signatures (DNSSEC) and encrypted DNS are named or left out; HTTP caching has its own page.                                                                   |
| C     | C3  | pass    | Needs packets and TCP connections, both earlier.                                                                                                              |
| C     | C4  | pass    | 30 minutes. One question: who still uses the old address, and for how long?                                                                                   |
| C     | C5  | pass    | Connections are linked, not explained again.                                                                                                                  |
| C     | C6  | pass    | `shop.test` of the TLS chapter gets a new machine.                                                                                                            |
| C     | C7  | n/a     | judged in the chapter audit.                                                                                                                                  |
| C     | C8  | pass    | The topic moved from `planned` to `lessons`.                                                                                                                  |
| L     | L1  | pass    | Concrete summary, three demonstrable objectives, `draft` and `agent`.                                                                                         |
| L     | L2  | pass    | Five reasoning questions, three with a follow-up.                                                                                                             |
| L     | L3  | pass    | A failover that half of the customers do not see, asking for a room in an office building, and "The analogy stops at an empty room". No other lesson uses it. |
| L     | L4  | partial | Negative answers and the change to TCP are recorded, but have no figure (F1).                                                                                 |
| L     | L5  | pass    | Three predictions, all gated; the scene asks three more.                                                                                                      |
| L     | L6  | pass    | The time line of the change is only inside its disclosure.                                                                                                    |
| L     | L7  | pass    | One shop with the same three zones from the scene to the recording.                                                                                           |
| L     | L8  | pass    | A lowered TTL that comes too late, caches beyond the TTL, a name announced before it exists, and port 53 open only for UDP.                                   |
| L     | L9  | pass    | Model disclosure, then "The tests check".                                                                                                                     |
| L     | L10 | pass    | `01 /` is the lab; `02 /` plans a move.                                                                                                                       |
| L     | L11 | pass    | One ConceptCheck with three explained options.                                                                                                                |
| L     | L12 | pass    | Five bullets.                                                                                                                                                 |
| L     | L13 | pass    | Links back to the TCP, packet and TLS pages; the next pages of the chapter will link here.                                                                    |
| V     | V1  | pass    | A scene for the way through the zones and the cache, bars over time for the change.                                                                           |
| V     | V2  | pass    | Both compute their values from the tested resolver.                                                                                                           |
| V     | V3  | pass    | No overflow at 390 or 1280 px, checked in both themes.                                                                                                        |
| V     | V4  | pass    | The key names every fill, and the scene marks entries with words.                                                                                             |
| V     | V5  | pass    | One scene; the time line is static.                                                                                                                           |
| V     | V6  | pass    | The scene is the shared player: buttons, keys and a text version of every step.                                                                               |
| V     | V7  | pass    | TTLs and times are labelled as invented or illustrative.                                                                                                      |
| V     | V8  | n/a     | nothing replaced.                                                                                                                                             |
| E     | E1  | pass    | Model, example, script and programs are imported.                                                                                                             |
| E     | E2  | pass    | The output is asserted exactly.                                                                                                                               |
| E     | E3  | pass    | `dns.txt` is compared on every native check.                                                                                                                  |
| E     | E4  | n/a     | no measurement of time.                                                                                                                                       |
| E     | E5  | pass    | The page names dig 9.20, one machine, and what the small resolver leaves out.                                                                                 |
| E     | E6  | pass    | The runner needs unshare, iproute2, dig and tcpdump, and skips without them.                                                                                  |
| E     | E7  | pass    | The recorded answers, statuses and packets match the text.                                                                                                    |
| E     | E8  | pass    | RFC 768, 1034, 1035, 2308, 6891, 7766 and 8767, the textbook section and the Java page were opened.                                                           |
| E     | E9  | partial | How long programs and operating systems keep an address is supported for Java only (F2).                                                                      |
| E     | E10 | n/a     | nothing to correct.                                                                                                                                           |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                                      |
| P     | P2  | pass    | Eight cases with refusals.                                                                                                                                    |
| P     | P3  | pass    | 8 of 8 failed against the starter.                                                                                                                            |
| P     | P4  | pass    | `practice.test.ts`, and a second implementation in Python on 20,000 random cases.                                                                             |
| P     | P5  | pass    | The worked queries and the prediction of card 01 use other TTLs and times than any hidden case.                                                               |
| P     | P6  | pass    | Titled "Independent practice".                                                                                                                                |
| P     | P7  | n/a     | no problem fits.                                                                                                                                              |
| W     | W1  | pass    | Draft.                                                                                                                                                        |
| W     | W2  | pass    | Planned on main.                                                                                                                                              |
| W     | W3  | pass    | One lesson in the commit.                                                                                                                                     |
| W     | W4  | pass    | Lab and recording, figures, then prose.                                                                                                                       |
| W     | W5  | pass    | Full gate and screenshot review.                                                                                                                              |
| W     | W6  | pass    | VERIFICATION.md entry.                                                                                                                                        |
| W     | W7  | pass    | Conventional commit.                                                                                                                                          |
| W     | W8  | pass    | Owner items below and in VERIFICATION.md.                                                                                                                     |
| W     | W9  | pass    | Path updated.                                                                                                                                                 |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                         |

## Findings

### F1 · P3. Negative answers and TCP have no figure (L4)

Both were recorded and are described in prose. A small ladder with the truncated answer and the second question over TCP would
show the extra round trips.

### F2 · P3. Only Java's own cache has a source (E9)

The page says that operating systems and other programs also keep addresses. That is general experience. A recording with a
long-running Node.js client that keeps its connection could prove the most common case.

### F3 · P3. One server for each zone (C1)

A real zone has several servers, and a resolver tries another one when the first is silent. The page only
says so inside a disclosure. Its interview question about an address that stops answering touches the same idea for
clients.

## Factual errors

None found.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

F2, then F1 and F3.

## Verification performed

`pnpm subject:report computer-networking/dns-resolution` (no flags), `pnpm lab computer-networking/dns-resolution` (8 of 8
failed), the lab's 21 tests, the comparison with the Python program, 24 repeats of the recording beside six busy loops, the full
gate recorded in `docs/VERIFICATION.md`, which included this file, and captures of the figure and several scene steps at 1280 and 390 px
in both themes. The cited pages were opened. Not checked: a real-device keyboard and screen-reader pass.
