---
title: Computer Networking audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-28
auditedCommit: 05cbae7
scope: subject
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking audit

## Verdict

Computer Networking is drafted completely and meets the standard for an agent draft: 26 pages in eight chapters, each with an attempt lab, a tested model,
a scene and a review. This audit found four P2s and fixed them. What is left is polish, and the most useful of it is a practice task on real sockets.
The next step is the owner's own study and review. **P0 0, P1 0, P2 0 open (4 fixed), P3 7 open.**

## What is present

From `pnpm subject:report computer-networking` at the audited commit: eight chapters, 26 lessons, no planned topics, and one flag.

| Lesson                   | Min | Obj |  IQ | Src | Predict (ungated) | Check-after | Model disclosure | Cards | Checks | Recap | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ------------------------ | --: | --: | --: | --: | ----------------- | ----------: | ---------------- | ----: | -----: | ----: | ------------------- | ------------------- | --------: | -------: |
| layers-and-encapsulation |  25 |   3 |   5 |   9 | 4 (0)             |           4 | yes              |     2 |      1 |     5 | 5 (5)               | 1 (1)               |         8 |        0 |
| ethernet-switching       |  20 |   3 |   5 |   5 | 2 (0)             |           2 | yes              |     2 |      1 |     5 | 4 (4)               | 1 (1)               |         8 |        0 |
| address-resolution       |  20 |   3 |   5 |   8 | 2 (0)             |           3 | yes              |     2 |      1 |     5 | 3 (3)               | 1 (1)               |         8 |        0 |
| latency-and-bandwidth    |  25 |   3 |   5 |   4 | 2 (0)             |           4 | yes              |     2 |      1 |     5 | 4 (4)               | 1 (1)               |         8 |        0 |
| ip-addressing            |  25 |   3 |   5 |   7 | 3 (0)             |           2 | yes              |     2 |      1 |     5 | 5 (5)               | 1 (1)               |         8 |        1 |
| longest-prefix-routing   |  25 |   3 |   5 |   5 | 4 (0)             |           2 | yes              |     2 |      1 |     5 | 3 (3)               | 1 (1)               |         8 |        0 |
| connection-tracking      |  30 |   3 |   5 |   5 | 4 (0)             |           3 | yes              |     2 |      1 |     5 | 3 (3)               | 1 (1)               |         8 |        0 |
| tcp-connections          |  30 |   3 |   6 |   4 | 2 (0)             |           4 | yes              |     2 |      1 |     5 | 4 (4)               | 1 (1)               |         8 |        0 |
| tcp-reliability          |  28 |   3 |   5 |   6 | 2 (0)             |           3 | yes              |     2 |      1 |     5 | 3 (3)               | 1 (1)               |         8 |        0 |
| tcp-flow-control         |  25 |   3 |   5 |   6 | 2 (0)             |           3 | yes              |     2 |      1 |     5 | 3 (3)               | 1 (1)               |         8 |        0 |
| tcp-congestion-control   |  30 |   3 |   5 |   7 | 3 (0)             |           4 | yes              |     2 |      1 |     5 | 4 (4)               | 1 (1)               |         8 |        0 |
| socket-framing           |  26 |   3 |   5 |   6 | 3 (0)             |           4 | yes              |     2 |      1 |     5 | 4 (4)               | 1 (1)               |         8 |        0 |
| socket-backlog           |  24 |   3 |   5 |   4 | 3 (0)             |           4 | yes              |     2 |      1 |     5 | 3 (3)               | 1 (1)               |         8 |        0 |
| socket-timeouts          |  27 |   3 |   5 |   6 | 2 (0)             |           4 | yes              |     2 |      1 |     5 | 3 (3)               | 1 (1)               |         8 |        0 |
| tls-handshake            |  30 |   3 |   5 |   6 | 4 (0)             |           5 | yes              |     2 |      1 |     5 | 5 (5)               | 1 (1)               |         8 |        0 |
| certificate-validation   |  25 |   3 |   5 |   5 | 3 (0)             |           4 | yes              |     2 |      1 |     5 | 3 (3)               | 1 (1)               |         8 |        0 |
| dns-resolution           |  30 |   3 |   5 |  10 | 3 (0)             |           4 | yes              |     2 |      1 |     5 | 2 (2)               | 1 (1)               |         8 |        0 |
| http1                    |  30 |   3 |   6 |   8 | 3 (0)             |           4 | yes              |     2 |      1 |     5 | 2 (2)               | 1 (1)               |         8 |        0 |
| http2                    |  25 |   3 |   6 |   7 | 2 (0)             |           3 | yes              |     2 |      1 |     5 | 2 (2)               | 1 (1)               |         8 |        0 |
| quic-http3               |  25 |   3 |   6 |   9 | 2 (0)             |           3 | yes              |     2 |      1 |     5 | 3 (3)               | 1 (1)               |         8 |        0 |
| load-balancing           |  25 |   3 |   6 |   4 | 2 (0)             |           3 | yes              |     2 |      1 |     5 | 2 (2)               | 1 (1)               |         8 |        0 |
| health-and-draining      |  20 |   3 |   5 |   4 | 3 (0)             |           4 | yes              |     2 |      1 |     5 | 2 (2)               | 1 (1)               |         8 |        0 |
| connection-pools         |  25 |   3 |   5 |   4 | 3 (0)             |           4 | yes              |     2 |      1 |     5 | 2 (2)               | 1 (1)               |         8 |        0 |
| http-caching             |  25 |   3 |   5 |   5 | 2 (0)             |           3 | yes              |     2 |      1 |     5 | 2 (2)               | 1 (1)               |         8 |        0 |
| packet-captures          |  25 |   3 |   5 |   4 | 3 (0)             |           4 | yes              |     2 |      1 |     5 | 2 (2)               | 1 (1)               |         8 |        0 |
| network-diagnosis        |  30 |   3 |   5 |   4 | 2 (0)             |           3 | yes              |     2 |      1 |     5 | 2 (2)               | 1 (1)               |         8 |        0 |

Together 675 minutes, 208 hidden contract cases and 135 interview questions. The subject's own tests, with all native tools: 628 passed in 79 files, none skipped.

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                                                                                                                  |
| ----- | --- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | All 26 approved pages exist. The optional pages on UDP and long-lived streams stay out, as decided; UDP is taught with DNS and QUIC.                                                                                                                    |
| C     | C2  | pass    | Cryptography, retry protocols, cluster design and monitoring are left to other subjects.                                                                                                                                                                |
| C     | C3  | pass    | The build validates every prerequisite. Each chapter uses only earlier ones.                                                                                                                                                                            |
| C     | C4  | pass    | 20 to 30 minutes each, 675 in all; the outline estimated about 655.                                                                                                                                                                                     |
| C     | C5  | pass    | The duplication table of the outline holds: slow start, keepalive, idle limits, TTLs and the three limits of a sender each have one home, and other pages link it. SYN cookies appear on two pages, once as a mechanism and once as a pitfall.          |
| C     | C6  | pass    | `shop.test` runs through the subject, and `relay` through sockets and pools. Chapter 2 uses two networks (F6).                                                                                                                                          |
| C     | C7  | pass    | Every mechanism, application and experiment in the overview was compared with the pages and recordings. Fixed: caches, health checks and an experiment on certificates were missing; security groups and service meshes were promised and not taught.   |
| C     | C8  | pass    | The eight path sections equal the outline, and none has planned topics left.                                                                                                                                                                            |
| L     | L1  | pass    | Three objectives each; registered tags; `draft` / `agent`.                                                                                                                                                                                              |
| L     | L2  | pass    | Five or six reasoning questions per page. Two answers were too short and were fixed.                                                                                                                                                                    |
| L     | L3  | partial | 25 pages have an analogy with its limit. The capstone has none, by decision of the outline. Offices and shops come up more than once (F6).                                                                                                              |
| L     | L4  | partial | 13 ideas are told in prose only (F2).                                                                                                                                                                                                                   |
| L     | L5  | pass    | Two to four predictions per page, and more in the scenes.                                                                                                                                                                                               |
| L     | L6  | pass    | No ungated prediction. One in `tcp-connections` was followed by prose and was fixed.                                                                                                                                                                    |
| L     | L7  | pass    | Every page works one case through with numbers.                                                                                                                                                                                                         |
| L     | L8  | pass    | At least one pitfall, boundary or diagnosis per page.                                                                                                                                                                                                   |
| L     | L9  | pass    | Tested-model disclosure and "The tests" on every page.                                                                                                                                                                                                  |
| L     | L10 | pass    | `01 /` is `pnpm lab`; `02 /` extends the lab or is decided on paper.                                                                                                                                                                                    |
| L     | L11 | pass    | One ConceptCheck with three explained options each.                                                                                                                                                                                                     |
| L     | L12 | pass    | Five recap points each.                                                                                                                                                                                                                                 |
| L     | L13 | pass    | Fixed: no page of Chapters 1 to 5 linked a page of Chapters 6 to 8.                                                                                                                                                                                     |
| V     | V1  | pass    | Scenes for what moves, ladders and lanes for order and time, tables for comparison.                                                                                                                                                                     |
| V     | V2  | pass    | 80 of 80 figures and scenes import from `labs/`.                                                                                                                                                                                                        |
| V     | V3  | pass    | Captures at 390 and 1280 px in both themes; the browser tests read every page without JavaScript.                                                                                                                                                       |
| V     | V4  | pass    | Marks, borders and words carry the meaning besides colour.                                                                                                                                                                                              |
| V     | V5  | pass    | Every page has a scene. Only one other widget is interactive, the connection explorer.                                                                                                                                                                  |
| V     | V6  | pass    | The scene player is the shared component; its keyboard test ran for every scene.                                                                                                                                                                        |
| V     | V7  | pass    | Invented numbers are called examples or illustrative.                                                                                                                                                                                                   |
| V     | V8  | pass    | Figures that a scene replaced were removed. Five older components are used nowhere (F7).                                                                                                                                                                |
| E     | E1  | pass    | Code shown is imported from `labs/` with `?raw`.                                                                                                                                                                                                        |
| E     | E2  | pass    | Every verified output is asserted.                                                                                                                                                                                                                      |
| E     | E3  | partial | 25 artifacts are compared on every native check and 7 timed or varying ones are recorded with provenance. IPv6 and HTTP/3 are not recorded, and some claims could be (F3, F4).                                                                          |
| E     | E4  | pass    | Timed runs state their method; tests assert only wide limits.                                                                                                                                                                                           |
| E     | E5  | pass    | Every page says what its model leaves out and which system was recorded.                                                                                                                                                                                |
| E     | E6  | pass    | CI skips the recordings, because it has no native tools. The gate here ran all of them.                                                                                                                                                                 |
| E     | E7  | pass    | All numbers in the text were compared with tests or recordings in the single-lesson audits.                                                                                                                                                             |
| E     | E8  | pass    | The 54 RFCs that the pages and the source register link were looked up. One had been replaced and was fixed. Cited pages were opened while drafting.                                                                                                    |
| E     | E9  | partial | About ten statements rest on experience or inference. Each is worded so and named in a single-lesson audit (F5).                                                                                                                                        |
| E     | E10 | pass    | Corrections of earlier pages are in their audits.                                                                                                                                                                                                       |
| P     | P1  | pass    | Every lab has contracts, starter, attempt test, practice test, model tests and README.                                                                                                                                                                  |
| P     | P2  | pass    | Eight `unseen case` contracts per lab, 208 in all.                                                                                                                                                                                                      |
| P     | P3  | pass    | `pnpm lab` failed 8 of 8 cases on each of the 26 starters, run again for this audit.                                                                                                                                                                    |
| P     | P4  | pass    | Every model was compared with a second implementation or a real tool.                                                                                                                                                                                   |
| P     | P5  | pass    | A script compared the inputs of all 208 cases with every value that the labs export. Two cases of `tcp-connections` were the ones on the page, and were replaced. In the capstone the kinds of failure repeat, as the outline asks, with other details. |
| P     | P6  | pass    | All READMEs are titled "Independent practice".                                                                                                                                                                                                          |
| P     | P7  | pass    | One problem fits, on the addressing page. None was forced.                                                                                                                                                                                              |
| W     | W1  | pass    | Draft status throughout.                                                                                                                                                                                                                                |
| W     | W2  | pass    | All topics were planned on main.                                                                                                                                                                                                                        |
| W     | W3  | pass    | One lesson per commit. The change of links touches several pages, because it is one change.                                                                                                                                                             |
| W     | W4  | pass    | Models and recordings first, then figures, then prose.                                                                                                                                                                                                  |
| W     | W5  | pass    | Full gate before every commit, on a frozen copy of its tree. For the scenes and new pages, screenshots came from scripts of our own and not from `pnpm shots`.                                                                                          |
| W     | W6  | pass    | VERIFICATION.md entries for every draft.                                                                                                                                                                                                                |
| W     | W7  | pass    | Conventional commits.                                                                                                                                                                                                                                   |
| W     | W8  | pass    | Owner items are listed in each entry and in the pull request.                                                                                                                                                                                           |
| W     | W9  | pass    | The path, the overview, the links, the native README and the test lists agree with the pages.                                                                                                                                                           |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                                                                                                                   |

## Findings

### Fixed · P2. Two hidden cases were on the page (P5)

In `tcp-connections`, cases 1 and 4 were the handshake and the refusal that the lesson shows. A learner could copy them. They are now a server that listens too
late and a listener that closes while the SYN is on its way.

### Fixed · P2. A practice card out of order in time (L10)

Card 01 of `address-resolution` used a cache entry 15 seconds before it was updated. The times now follow each other, and the answer is the same.

### Fixed · P2. A replaced RFC (E8)

`ethernet-switching` cited RFC 7042. RFC 9542 replaced it in 2024, and says the same about the bit in question.

### Fixed · P2. Overview and links behind the pages (C7, L13, W9)

The overview promised two things that no page teaches and left out caches. No early page linked the new ones.

Two smaller points were fixed with these: a prediction that was followed by prose (L6), and two answers of two sentences (L2).

### F1 · P3. No task on real sockets, and a capstone that starts from prepared evidence (P1, P2)

All labs ask for pure functions, because hidden cases have to be exact. One card could give `relay` a deadline and let it drain a refused message. Another
could start the capstone from raw captures, with a failure that has two causes. From F2 of Chapter 4, and F4 and F5 of Chapter 8. Skill: enhance-lesson.

### F2 · P3. Ideas without a figure (L4)

In this order of use:

1. an accept queue under lasting overload (`socket-backlog`), a frequent interview question;
2. the limits along a chain of services (`connection-pools`);
3. a stolen key and the day it is noticed (`certificate-validation`);
4. how BBR finds its rate (`tcp-congestion-control`), which an objective asks for;
5. `Vary` (`http-caching`), a cached negative answer (`dns-resolution`), and where TLS ends (`load-balancing`);
6. selective acknowledgements, pipelining, a cancelled stream, `GOAWAY`, framing by a delimiter, and mixed connections in a capture.

### F3 · P3. Claims that today's tools could record (E3, E9)

A Java client that misses an intermediate, as in the opening story of `certificate-validation`; a server's limit of open streams (`http2`); a sender at its congestion window in `ss`
(`network-diagnosis`); an ARP announcement (`address-resolution`); two prefix lengths on one link (`ip-addressing`); a forgotten connection whose client speaks first
(`connection-tracking`); and the reset at the end of an HTTPS request (`packet-captures`).

### F4 · P3. Claims that need another machine or tool (E3)

HTTP/2 under loss and times on a delayed link need netem, which the kernel here lacks. IPv6 needs a kernel with IPv6. QUIC packets, a real balancer and a real CDN need new tools, which
the owner decided against for now.

### F5 · P3. Practice without a source (E9)

Waiting longer before each retry, usual idle limits, and what common balancers do rest on experience. A book on site reliability and the documentation of one balancer would have to be
registered first. Skill: add-source, then enhance-lesson.

### F6 · P3. Settings that repeat (L3, C6)

Four pages compare something with an office (`layers-and-encapsulation`, `ethernet-switching`, `address-resolution`, `dns-resolution`) and two with a till in a shop (`http1`, `health-and-draining`).
Each makes another point. `longest-prefix-routing` also does not say that its client looks at the network of `ip-addressing` from outside.

### F7 · P3. Five unused components (W9)

`FlowStory`, `IdleUpdate`, `RouteChoices`, `HopByHop` and `ProbeReports` lost their last use when scenes replaced them in Chapters 1 and 2. They can be deleted if the owner agrees.

### Settled findings of the chapter audits

Chapter 1: F1, F3 in part, F4. Chapter 2: F1, F3. Chapter 3: F1, F2, F3. Chapter 4: F1. Chapter 5: F3, F4. Everything else that was open is in F1 to F6 above, or is a limit
that its page states.

## Factual errors

None left. The pages of Chapters 1 to 5 were read again in full, and those of Chapters 6 to 8 while they were drafted. Numbers and claims were compared between pages.
The replaced RFC above was the only wrong reference.

## Report flags that are not findings

L3, `network-diagnosis`: the approved outline gives the capstone no analogy. It uses the limits of the earlier ones.

## Standard feedback

- P5 could be checked by a script. The one used here compares the inputs of the hidden cases with every exported value of a lab, and took a few seconds.
- L3 has no exception for a capstone. A line such as "a capstone may use the analogies of its subject" would settle the flag.

## Recommended sequence

1. The owner studies the pages in path order and attempts each lab first.
2. F1, as one more practice card on `socket-timeouts` and one on `network-diagnosis`.
3. F2, the first four points, one lesson each.
4. F3, together with the lesson it belongs to.
5. F7, one small deletion.
6. F5, once the sources are registered.
7. F6 and the rest of F2 when a page is changed anyway. F4 waits for a decision.

## Verification performed

- `pnpm subject:report computer-networking`: one flag, explained above.
- `pnpm lab` on all 26 lessons: 8 of 8 cases failed on each starter.
- The subject's tests with all native tools: 628 passed, none skipped.
- A script for P5, over all 208 cases.
- The RFC Editor's index for 54 RFCs.
- The full gate on this file's tree, recorded in `docs/VERIFICATION.md`.
- Screenshots of the new figures and scenes at 390 and 1280 px in both themes, looked at while each was made. The older figures of Chapters 1 and 2 were not captured again.

Not checked: a keyboard and screen-reader pass on a real device, and the recordings on another machine.
