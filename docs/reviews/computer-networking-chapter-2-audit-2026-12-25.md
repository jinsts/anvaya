---
title: Computer Networking, Chapter 2, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-25
auditedCommit: 6b42496
scope: chapter net-ip
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: Chapter 2 audit

## Verdict

Chapter 2, "IP networking", meets the standard for an agent draft. All three
planned pages are drafted, each with an attempt lab of eight hidden cases,
figures computed from its model or recordings, a single-lesson audit and a
verification record. The pages follow one question: is a destination a
neighbour, if not which router gets the packet, and how does an answer come
back to a private address. No factual error was found. **P0 0, P1 0, P2 0,
P3 5.**

## What is present

From `pnpm subject:report computer-networking#net-ip` at 6b42496: one
chapter, three lessons, no planned topics, no flags.

| Lesson                 | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ---------------------- | --: | --: | --: | ------: | ----------------- | ----------: | ----: | ------------------: | ------------------: | --------: | -------: |
| ip-addressing          |  25 |   3 |   5 |       7 | 2 (0)             |           4 |     2 |               5 (5) |               1 (1) |         8 |        1 |
| longest-prefix-routing |  25 |   3 |   5 |       5 | 2 (0)             |           4 |     2 |               5 (5) |               1 (1) |         8 |        0 |
| connection-tracking    |  30 |   3 |   5 |       5 | 2 (0)             |           4 |     2 |               4 (4) |               1 (1) |         8 |        0 |

Total 80 minutes and 24 hidden contract cases. Evidence, both drift-checked
through `labs/computer-networking/native/registry.ts`:

- `routes.txt`: a routing table, the kernel's choices from it, and the ICMP report each of four probes caused;
- `nat.txt`: connections on both sides of a NAT router, the kernel's tracked connections, a refused connection and an entry that expired.

Page 1 has a model only, as the proposal plans. Each model has an independent
Python cross-check, recorded in VERIFICATION.md, that agreed on every input:
1,200 blocks, 1,500 tables and 10,000 packets.

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                                                                          |
| ----- | --- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | The proposal's Chapter 2 units are covered: prefixes, masks, private ranges and IPv6 text; longest match, default routes and next hops; source NAT, stateful filtering and expiry.                              |
| C     | C2  | pass    | Routing protocols, TCP's states and policy routing are named as left out; page 3 says it covers source translation.                                                                                             |
| C     | C3  | pass    | Prerequisites run in path order: address resolution, then addressing, routing and connection tracking. The build validated them.                                                                                |
| C     | C4  | pass    | 25, 25 and 30 minutes, one mechanism each.                                                                                                                                                                      |
| C     | C5  | partial | Each concept has one home within the chapter. Page 3 teaches TCP's keepalive and idle timeouts on the path, which pages 15, 22 and 25 also touch, and the duplication table has no row for them (F1).           |
| C     | C6  | partial | Pages 2 and 3 share the client, router and server addresses of Chapter 1. Page 1 uses 10.20.0.0/16, which page 2 routes with another topology (F2).                                                             |
| C     | C7  | partial | The overview lists routing tables and connection tracking, but not prefixes and subnets, stateful filtering, or the TTL, among its mechanisms, and none of its experiments uses this chapter's recordings (F3). |
| C     | C8  | pass    | The path section equals the outline; nothing is left planned in the chapter.                                                                                                                                    |
| L     | L1  | pass    | Three objectives each; registered tags; `draft` / `agent`.                                                                                                                                                      |
| L     | L2  | pass    | Five reasoning questions per page, one follow-up each.                                                                                                                                                          |
| L     | L3  | partial | Every page has a hook and an "analogy stops at" sentence. Page 1's postal address is close to the postal envelope of Chapter 1's first page (F4).                                                               |
| L     | L4  | pass    | Every mechanism has a figure; models state their limits.                                                                                                                                                        |
| L     | L5  | pass    | Two predictions per page.                                                                                                                                                                                       |
| L     | L6  | pass    | No ungated predictions.                                                                                                                                                                                         |
| L     | L7  | pass    | Worked examples from a model (page 1) and from recordings compared with the model (pages 2 and 3).                                                                                                              |
| L     | L8  | pass    | Pitfalls: disagreeing prefix lengths, expecting a metric to beat a longer prefix, a keepalive slower than the router.                                                                                           |
| L     | L9  | pass    | Tested-model disclosure and "The tests check …" on every page.                                                                                                                                                  |
| L     | L10 | pass    | `01 /` is `pnpm lab`; `02 /` runs the lab's tests where the learner extends the model.                                                                                                                          |
| L     | L11 | pass    | One ConceptCheck with three explained options each.                                                                                                                                                             |
| L     | L12 | pass    | Five recap points each.                                                                                                                                                                                         |
| L     | L13 | pass    | Each page links the ones before it and says what question they left; page 1 also links forward to both.                                                                                                         |
| V     | V1  | pass    | Real figures of state on every page.                                                                                                                                                                            |
| V     | V2  | pass    | Every figure imports its values from `labs/`.                                                                                                                                                                   |
| V     | V3  | pass    | Captures at 390 and 1280 px in both themes and without JavaScript; each page's review fixed at least one figure problem.                                                                                        |
| V     | V4  | pass    | Tables have headers; chosen, rewritten and dropped items are also marked in words or by line.                                                                                                                   |
| V     | V5  | pass    | No widget; every page reads without JavaScript.                                                                                                                                                                 |
| V     | V6  | n/a     | no widget; page 3 has a list where the proposal planned a stepper.                                                                                                                                              |
| V     | V7  | pass    | Captions start "Model:" or "Recorded:".                                                                                                                                                                         |
| V     | V8  | n/a     | no figure replaced.                                                                                                                                                                                             |
| E     | E1  | pass    | Code shown is imported from `labs/` with `?raw`.                                                                                                                                                                |
| E     | E2  | pass    | Every verified output is asserted.                                                                                                                                                                              |
| E     | E3  | partial | Both recordings are compared on every check. Three claims are model-only or rest on documentation: disagreeing prefix lengths, IPv6 routes and the recovery when a client speaks first (F5).                    |
| E     | E4  | n/a     | no timing.                                                                                                                                                                                                      |
| E     | E5  | n/a     | no timing.                                                                                                                                                                                                      |
| E     | E6  | pass    | The runner needs its declared tools and refuses others; the native test skips when they are absent.                                                                                                             |
| E     | E7  | pass    | The single-lesson audits checked the numbers against the tests and recordings.                                                                                                                                  |
| E     | E8  | pass    | Every cited page was opened while drafting.                                                                                                                                                                     |
| E     | E9  | pass    | Inferences are worded as such and listed for the owner in VERIFICATION.md.                                                                                                                                      |
| E     | E10 | pass    | Three Chapter 1 entries that misreported a type-check hint were corrected.                                                                                                                                      |
| P     | P1  | pass    | Every lab has contracts, starter, attempt test, practice test, model tests and README.                                                                                                                          |
| P     | P2  | pass    | Eight `unseen case` contracts each, with refusals.                                                                                                                                                              |
| P     | P3  | pass    | `pnpm lab` failed 8 of 8 against each starter.                                                                                                                                                                  |
| P     | P4  | pass    | Each `practice.test.ts` runs the contracts on the model.                                                                                                                                                        |
| P     | P5  | pass    | README examples and card answers are not hidden cases.                                                                                                                                                          |
| P     | P6  | pass    | Every README is titled "Independent practice".                                                                                                                                                                  |
| P     | P7  | pass    | One problem, Validate IP Address; none fits the other two.                                                                                                                                                      |
| W     | W1  | pass    | Draft status throughout.                                                                                                                                                                                        |
| W     | W2  | pass    | All three topics were planned on main.                                                                                                                                                                          |
| W     | W3  | pass    | One lesson per commit, each followed by its audit commit.                                                                                                                                                       |
| W     | W4  | pass    | Recordings and models first, then figures, then prose.                                                                                                                                                          |
| W     | W5  | pass    | Full gate on every lesson and audit; screenshot review on every page.                                                                                                                                           |
| W     | W6  | pass    | VERIFICATION.md entries for every draft and audit.                                                                                                                                                              |
| W     | W7  | pass    | Conventional commits.                                                                                                                                                                                           |
| W     | W8  | pass    | Owner items are listed in each entry and in the pull request.                                                                                                                                                   |
| W     | W9  | pass    | The path section was updated with each lesson.                                                                                                                                                                  |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                                                                           |

## Findings

### F1 · P3. Keepalive and idle timeouts need a recorded home (C5)

Page 3 teaches TCP's keepalive, its two-hour default and the idle limits of
the devices on the path, because they explain its hook. The proposal plans
idle timeouts for pages 15 and 25 and names them in page 22, and its
duplication table has no row for either. Smallest fix: a planning change with
one row, in which page 3 owns TCP keepalive against middlebox timeouts, page
15 a socket's own deadlines and page 25 idle timeouts between pools and
proxies. Slow start's row, still undecided from the Chapter 1 audit, can go in
the same change.

### F2 · P3. The chapter has two networks (C6)

Page 1 works in `10.20.0.0/16` with the host `10.20.40.7`. Page 2's client is
`10.0.0.1`, and `10.20.0.0/16` is remote for it. The pages do not contradict
each other, but a learner meets `10.20.64.10` as a refused copy on page 1 and
as a service with its own /32 on page 2. Smallest fix: one sentence on page 2
saying that its client looks at page 1's network from outside. Skill:
enhance-lesson.

### F3 · P3. The overview omits parts of the chapter (C7)

`overview.mechanisms` does not mention prefixes and subnets, the TTL or
stateful filtering, and `overview.experiments` has none from this chapter.
Smallest fix: extend the line on routing tables, and add one experiment, for
example comparing a capture on both sides of a NAT router. It joins the
Chapter 1 audit's F4 on the same file. Skill: a subject change under
add-subject-or-path.

### F4 · P3. Two postal analogies (L3)

Page 1 reads a postal address from its last line, and Chapter 1's first page
puts office mail inside postal mail. They make different points, prefixes and
encapsulation, and no analogy repeats. Smallest fix, if the owner wants one:
telephone numbers with country and area codes for page 1.

### F5 · P3. Three claims are not recorded (E3)

Two hosts with different prefix lengths, IPv6 routes and the recovery of an
expired connection when the client speaks first rest on models or
documentation. The runner can record the first and the third now. IPv6 needs a
machine whose kernel has it enabled. Skill: enhance-lesson for each page.

The lesson audits also list a trie figure and a stepper that the proposal
planned differently, and a remark on cloud platforms without a source.

## Factual errors

None found at 6b42496.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

1. F1, with slow start's home, before Chapter 3 is drafted.
2. F5's first and third recordings.
3. F2, F3 and F4 are small edits for enhance-lesson and the subject file.

## Verification performed

`pnpm subject:report computer-networking#net-ip` (no flags). Every lesson,
lab, figure and VERIFICATION.md entry in the chapter was read, and the three
pages were compared with the proposal's entries, its duplication table and the
subject overview. Each lab's tests and `pnpm lab` were run during its draft and
audit, and the networking native registry reported every capture as `same`.
The full gate was run with this audit, as VERIFICATION.md records. Not
checked: a real-device keyboard and screen-reader pass.
