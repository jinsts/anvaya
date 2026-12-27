---
title: Computer Networking, Chapter 1, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-25
auditedCommit: 750777d
scope: chapter net-local-delivery
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: Chapter 1 audit

## Verdict

Chapter 1, "Network architecture and local delivery", meets the standard for
an agent draft. All four planned pages are drafted, each with an attempt lab
of eight hidden cases, figures computed from its model or recordings,
evidence recorded in network namespaces through the shared runner and
compared on every check, a single-lesson audit whose P2 was fixed, and a
verification record. The pages share one running scenario, a client and a
server on a veth pair with the same addresses, and each builds on the one
before. No factual error was found. The one P2 is a teaching-home question
for slow start between this chapter and the planned congestion control page;
it needs the owner's decision, so this audit records it and changes no
lesson. **P0 0, P1 0, P2 1, P3 4.**

## What is present

From `pnpm subject:report computer-networking#net-local-delivery` at 750777d:
one chapter, four lessons, no planned topics, no flags.

| Lesson                   | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ------------------------ | --: | --: | --: | ------: | ----------------- | ----------: | ----: | ------------------: | ------------------: | --------: | -------: |
| layers-and-encapsulation |  25 |   3 |   5 |       9 | 2 (0)             |           4 |     2 |               4 (4) |               1 (1) |         8 |        0 |
| ethernet-switching       |  20 |   3 |   5 |       5 | 2 (0)             |           4 |     2 |               4 (4) |               1 (1) |         8 |        0 |
| address-resolution       |  20 |   3 |   5 |       8 | 2 (0)             |           4 |     2 |               3 (3) |               1 (1) |         8 |        0 |
| latency-and-bandwidth    |  25 |   3 |   5 |       4 | 2 (0)             |           4 |     2 |               3 (3) |               1 (1) |         8 |        0 |

Total 90 minutes and 32 hidden contract cases. Evidence, all from
`labs/computer-networking/native/registry.ts`:

- drift-checked captures: `capture.txt` (a SYN and a 3,000-byte write), `learning.txt` (a learning bridge's ports), `neigh.txt` (an ARP exchange and both neighbour tables) and `rounds.txt` (round trips before two responses, and a new connection's window);
- parsed recordings: `syn-bytes.json` and `segment-bytes.json` (header bytes) and `offload.json` (one kernel's segmentation offload).

Each lesson's model also has an independent Python cross-check, recorded in
VERIFICATION.md, which agreed on all 1,000 inputs each time.

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                                                                |
| ----- | --- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | The proposal's Chapter 1 units are covered: layers and encapsulation, MTU and offload; learning switches, loops and broadcast domains; ARP and IPv6 neighbour discovery; latency budgets and the BDP. |
| C     | C2  | pass    | Each page names what it leaves to later pages or other subjects: spanning tree's algorithm, Neighbour Unreachability Detection, congestion control beyond slow start, namespaces (OS).                |
| C     | C3  | pass    | Prerequisites run in path order: OS `file-descriptors`, then layers, then switching, then address resolution; latency needs only layers. The build validated them.                                    |
| C     | C4  | pass    | 20–25 minutes each, one mechanism each.                                                                                                                                                               |
| C     | C5  | partial | Each concept has one home within the chapter, and the MSS is reminded and linked, not retaught. But page 4 explains slow start's initial window and doubling, which the proposal gives page 12 (F1).  |
| C     | C6  | pass    | Pages 1, 3 and 4 use the same client and server, 10.0.0.1 and 10.0.0.2 with MAC addresses ending 01 and 02; page 2's bridge keeps those MAC addresses for a and b.                                    |
| C     | C7  | partial | The overview's experiments and applications match what the pages record and teach, but its mechanisms omit learning switches and the bandwidth-delay product (F4).                                    |
| C     | C8  | pass    | The path section equals the outline; nothing is left planned in the chapter.                                                                                                                          |
| L     | L1  | pass    | Three objectives each; registered tags; `draft` / `agent`.                                                                                                                                            |
| L     | L2  | pass    | Five reasoning questions per page, each with assumptions; one follow-up each.                                                                                                                         |
| L     | L3  | partial | Every page has a hook and an "analogy stops at" sentence, and no analogy repeats. Three of them are set in an office, though, and page 3 uses sticky notes as the microtasks lesson does (F2).        |
| L     | L4  | pass    | Every mechanism has a figure; models state their limits (no spanning tree algorithm, no unreachability detection, no loss or queues).                                                                 |
| L     | L5  | pass    | Two predictions per page.                                                                                                                                                                             |
| L     | L6  | pass    | No ungated predictions.                                                                                                                                                                               |
| L     | L7  | pass    | Worked examples from recordings, each compared with the model.                                                                                                                                        |
| L     | L8  | pass    | Pitfalls: trusting segment sizes in a host's capture, the bridge's ageing-time unit, expecting an announcement to reach every host, blaming the link for a window limit.                              |
| L     | L9  | pass    | Tested-model disclosure and "The tests check …" on every page.                                                                                                                                        |
| L     | L10 | pass    | `01 /` is `pnpm lab` on every page; `02 /` runs the lab's tests where the learner extends the model.                                                                                                  |
| L     | L11 | pass    | One ConceptCheck with three explained options each.                                                                                                                                                   |
| L     | L12 | pass    | Five recap points each.                                                                                                                                                                               |
| L     | L13 | pass    | Links name what the target teaches; the build validated every link. Links go only backward within the chapter (F3).                                                                                   |
| V     | V1  | pass    | Real figures of state on every page.                                                                                                                                                                  |
| V     | V2  | pass    | Every figure imports its values from `labs/`.                                                                                                                                                         |
| V     | V3  | pass    | Captures at 390 and 1280 px in both themes and without JavaScript; each page's review fixed at least one figure problem.                                                                              |
| V     | V4  | pass    | SVGs have titles and descriptions; tables have headers; bars have their values in text.                                                                                                               |
| V     | V5  | pass    | No widget; every page reads without JavaScript.                                                                                                                                                       |
| V     | V6  | n/a     | The proposal plans no widget for this chapter.                                                                                                                                                        |
| V     | V7  | pass    | Captions start "Model:" or "Recorded"; illustrative values are labelled.                                                                                                                              |
| V     | V8  | n/a     | No figure replaced.                                                                                                                                                                                   |
| E     | E1  | pass    | Code shown is imported from `labs/` with `?raw`.                                                                                                                                                      |
| E     | E2  | pass    | Every verified output is asserted.                                                                                                                                                                    |
| E     | E3  | partial | Every recording is compared or parsed on every check, but four claims are model-only for lack of tools: IPv6, an ARP announcement, timings on a delayed link and `curl` timings (F5).                 |
| E     | E4  | pass    | The one measurement, `offload.json`, records its provenance and is not compared.                                                                                                                      |
| E     | E5  | pass    | It is presented as one kernel's behaviour.                                                                                                                                                            |
| E     | E6  | pass    | The runner needs unshare, iproute2 and tcpdump and refuses undeclared tcpdump or dig; the native test skips when they are absent. Other tools on PATH stay reachable (F5).                            |
| E     | E7  | pass    | The single-lesson audits checked every number against the tests and recordings.                                                                                                                       |
| E     | E8  | pass    | Every cited page was opened while drafting, and is listed in VERIFICATION.md.                                                                                                                         |
| E     | E9  | pass    | Inferences are labelled as such (the ageing-time unit, the DNS round trip, 1,448 against 1,460).                                                                                                      |
| E     | E10 | n/a     | No earlier record to correct.                                                                                                                                                                         |
| P     | P1  | pass    | Every lab has contracts, starter, attempt test, practice test, model tests and README.                                                                                                                |
| P     | P2  | pass    | Eight `unseen case` contracts each; refusals expect `RangeError`.                                                                                                                                     |
| P     | P3  | pass    | `pnpm lab` failed 8 of 8 against each starter.                                                                                                                                                        |
| P     | P4  | pass    | Each `practice.test.ts` runs the contracts on the model.                                                                                                                                              |
| P     | P5  | pass    | README examples and card answers are not hidden cases.                                                                                                                                                |
| P     | P6  | pass    | Every README is titled "Independent practice".                                                                                                                                                        |
| P     | P7  | n/a     | No problem fits; the proposal lists none for this chapter.                                                                                                                                            |
| W     | W1  | pass    | Draft status throughout.                                                                                                                                                                              |
| W     | W2  | pass    | All four topics were planned on main.                                                                                                                                                                 |
| W     | W3  | pass    | One lesson per commit, each followed by its audit commit.                                                                                                                                             |
| W     | W4  | pass    | Recordings and models first, then figures, then prose.                                                                                                                                                |
| W     | W5  | pass    | Full gate on every commit; screenshot review on every page.                                                                                                                                           |
| W     | W6  | pass    | VERIFICATION.md entries for every draft and audit.                                                                                                                                                    |
| W     | W7  | pass    | Conventional commits.                                                                                                                                                                                 |
| W     | W8  | pass    | Owner items are listed in each entry and in the pull request.                                                                                                                                         |
| W     | W9  | pass    | The path section was updated with each lesson; the catalog test was updated with the subject's first lesson.                                                                                          |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                                                                 |

## Findings

### F1 · P2. Slow start has two candidate homes (C5)

Page 4 explains that a new connection may send ten segments before its
first acknowledgment and that the window doubles each round trip, because
the latency of a small response is counted in those rounds. The proposal
gives slow start's teaching home to page 12, "Congestion control: Slow
start, CUBIC and BBR", and its duplication table lists only the
bandwidth-delay product for page 4. Without a decision, page 12 will either
reteach the same rounds or contradict page 4's model. Smallest fix: a
planning change that adds a row to the proposal's duplication table, with
page 4 owning slow start's rounds as a latency cost and page 12 owning the
congestion window's growth, avoidance and loss and linking page 4 for the
rounds. Page 12 can then reuse page 4's `fetchTiming` rounds. Skill: a
planning change, then draft-lesson for page 12.

### F2 · P3. Three office analogies in a row (L3)

Page 1 uses office mail inside postal mail, page 2 a receptionist sending
parcels down corridors, and page 3 someone calling out across an office and
writing on a sticky note, a prop the microtasks lesson also uses. No
analogy repeats, but a learner reading the chapter in one sitting may blur
pages 2 and 3. Smallest fix: give page 3 a setting other than an office,
keeping its "stops at who else writes something down" point. Skill:
enhance-lesson.

### F3 · P3. Links run only backward (L13)

Each page links the pages before it, but page 1, which shows a frame's
destination MAC address, does not say that page 3 explains how a host finds
it, and page 2 does not point ahead to ARP's broadcasts as the frames it
floods. One forward sentence on pages 1 and 2 would show the chapter's
thread. Skill: enhance-lesson.

### F4 · P3. The overview's mechanisms omit two of the chapter's (C7)

The subject overview lists encapsulation and address resolution among its
mechanisms, but not learning switches and broadcast domains, or the
bandwidth-delay product, which pages 2 and 4 teach. Its applications already
mention round trips before the first byte. Smallest fix: add both to
`overview.mechanisms` in `src/content/subjects/computer-networking.yaml`.
Skill: a subject change under add-subject-or-path.

### F5 · P3. Four claims are model-only for lack of tools (E3)

IPv6 neighbour discovery (the kernel has no IPv6), an ARP announcement
(nothing here sends one), first-byte and completion times on a delayed link
(no `tc`) and the proposal's `curl` timings (`curl` is not a declared tool)
rest on sources and models only. Each lesson says so. Drafting also showed
that the runner refuses only undeclared `tcpdump` and `dig`: any other tool on
the machine's PATH, such as `curl`, is reachable from a script without being
declared or recorded in `toolchain.json`. Smallest fix: one
platform change to the shared runner that declares `tc`, an ARP sender and
`curl` with tested refusal paths, and limits a script's PATH to its declared
tools, as Phase 3 did for tcpdump, ip, ss and dig,
then a recording for each claim. The HTTP chapters plan to use `curl`, so
declaring it serves them too. Skill: the native-runner platform change, then
enhance-lesson for each page.

## Factual errors

None found at 750777d. The single-lesson audits found and fixed one P2 per
page before this audit:

- page 1: a timestamp option that was inferred, not recorded;
- page 2: spanning tree being off, which was stated but not recorded;
- page 3: what a host does when no reply comes, which was not stated;
- page 4: the segment size, which was unexplained against page 1.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

1. F1: decide slow start's home before page 12 is drafted.
2. F5: decide whether to add `tc`, an ARP sender and `curl` to the runner,
   which also serves later chapters.
3. F2, F3 and F4 are small edits for enhance-lesson and the subject file.

## Verification performed

`pnpm subject:report computer-networking#net-local-delivery` and its JSON
form (no flags). Every lesson, lab, figure and VERIFICATION.md entry in the
chapter was read. Each lab's tests and `pnpm lab` were run during its draft
and audit, and the networking native registry reported every capture as
`same` in the last gate. The full gate was run on this commit, as
VERIFICATION.md records. The proposal's Chapter 1 entries, its duplication
table and the subject overview were compared with the pages. Not checked: a
real-device keyboard and screen-reader pass.
