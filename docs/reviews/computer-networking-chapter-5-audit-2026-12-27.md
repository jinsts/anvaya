---
title: Computer Networking, Chapter 5, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-27
auditedCommit: 06aa176
scope: chapter net-secure
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: Chapter 5 audit

## Verdict

Chapter 5, "Secure connections", meets the standard for an agent draft. Both planned
pages are drafted, each with an attempt lab of eight hidden cases, figures
computed from its model or a recording, a single-lesson audit and a verification
record. The first page shows how two strangers get a common secret in one round trip and what
proves the server's name; the second shows why that name can be believed.
**P0 0, P1 0, P2 0, P3 4.**

## What is present

From `pnpm subject:report computer-networking#net-secure` at the audited
commit: one chapter, two lessons, no planned topics, no flags.

| Lesson                 | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ---------------------- | --: | --: | --: | ------: | ----------------- | ----------: | ----: | ------------------: | ------------------: | --------: | -------: |
| tls-handshake          |  30 |   3 |   5 |       6 | 3 (0)             |           5 |     2 |               4 (4) |               1 (1) |         8 |        0 |
| certificate-validation |  25 |   3 |   5 |       5 | 2 (0)             |           4 |     2 |               2 (2) |               1 (1) |         8 |        0 |

Total 55 minutes and 16 hidden contract cases. Evidence, from
`labs/computer-networking/native/registry.ts`:

- `handshakes.txt`: five connections as the client and as a relay without keys see them, a changed bit, and an order that is sent again;
- `chains.txt`: 13 connections with good and bad certificates, and what both ends say.

Both are compared on every check. The model of page 1 agrees with a second implementation in
Python on about 20,000 random transcripts, and the model of page 2 with `openssl verify` on 3,000
random sets of real certificates.

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                     |
| ----- | --- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | The proposal's two units are covered: handshake, resumption, 0-RTT and SNI; chains, names, dates, trust stores, revocation, pinning and mutual TLS.        |
| C     | C2  | pass    | Primitives stay with the planned cryptography lesson, HTTP's use of early data with the page on HTTP semantics, and 0-RTT in QUIC with the page on HTTP/3. |
| C     | C3  | pass    | Page 1 needs the connection and latency lessons, page 2 needs page 1. The build validated them.                                                            |
| C     | C4  | pass    | 30 and 25 minutes: how a connection is secured, and who is trusted.                                                                                        |
| C     | C5  | pass    | Round trips stay in the latency lesson. Page 1 leaves the certificate's validity to page 2, and page 2 leaves the proof of the key to page 1.              |
| C     | C6  | pass    | `shop.test` is the server on both pages.                                                                                                                   |
| C     | C7  | pass    | The overview already names the handshake, chain validation and resumption among its mechanisms, and certificate failures among its skills.                 |
| C     | C8  | pass    | The path section equals the outline; nothing is left planned in the chapter.                                                                               |
| L     | L1  | pass    | Three objectives each; registered tags; `draft` / `agent`.                                                                                                 |
| L     | L2  | pass    | Five reasoning questions per page.                                                                                                                         |
| L     | L3  | pass    | A first meeting of business partners and letters of introduction. None repeats in the subject.                                                             |
| L     | L4  | partial | Revocation and client certificates have no figure (F1).                                                                                                    |
| L     | L5  | pass    | Three and two predictions.                                                                                                                                 |
| L     | L6  | pass    | No ungated predictions.                                                                                                                                    |
| L     | L7  | pass    | One handshake in four forms, and one chain in three.                                                                                                       |
| L     | L8  | pass    | A slow first connection, an order sent again, a missing intermediate, a trust store without the root, and a revoked certificate that passes.               |
| L     | L9  | pass    | Tested-model disclosure and "The tests" on both pages.                                                                                                     |
| L     | L10 | pass    | `01 /` is `pnpm lab`; `02 /` is decided on paper and explained.                                                                                            |
| L     | L11 | pass    | One ConceptCheck with three explained options each.                                                                                                        |
| L     | L12 | pass    | Five recap points each.                                                                                                                                    |
| L     | L13 | pass    | The pages link each other, and the latency lesson links to the first.                                                                                      |
| V     | V1  | pass    | Figures of messages and of certificates with their fields.                                                                                                 |
| V     | V2  | pass    | Every figure imports its values from `labs/`.                                                                                                              |
| V     | V3  | pass    | Captures at 390 and 1280 px in both themes and without JavaScript.                                                                                         |
| V     | V4  | pass    | Encrypted and refused items differ by border and words, not only by colour.                                                                                |
| V     | V5  | pass    | No widget in the chapter.                                                                                                                                  |
| V     | V6  | n/a     | no widget.                                                                                                                                                 |
| V     | V7  | pass    | Captions say computed or recorded, and invented names and dates are called so.                                                                             |
| V     | V8  | n/a     | no figure replaced.                                                                                                                                        |
| E     | E1  | pass    | Code shown is imported from `labs/` with `?raw`; one command is given for the learner to adapt.                                                            |
| E     | E2  | pass    | Every verified output is asserted.                                                                                                                         |
| E     | E3  | pass    | Both recordings are compared on every check.                                                                                                               |
| E     | E4  | n/a     | no measurement of time.                                                                                                                                    |
| E     | E5  | pass    | Both pages name the version of OpenSSL and what the model leaves out.                                                                                      |
| E     | E6  | pass    | The runner knows openssl since the change before this chapter; the native test skips when it is absent.                                                    |
| E     | E7  | pass    | The single-lesson audits checked the numbers against the tests and recordings.                                                                             |
| E     | E8  | pass    | Every cited page was opened while drafting.                                                                                                                |
| E     | E9  | partial | The behaviour of browsers and Java, and advice on pinning, are general experience (F2).                                                                    |
| E     | E10 | pass    | The latency lesson's sentence on resumed sessions was corrected.                                                                                           |
| P     | P1  | pass    | Every lab has contracts, starter, attempt test, practice test, model tests and README.                                                                     |
| P     | P2  | pass    | Eight `unseen case` contracts each, with refusals.                                                                                                         |
| P     | P3  | pass    | `pnpm lab` failed 8 of 8 against each starter.                                                                                                             |
| P     | P4  | pass    | Each `practice.test.ts` runs the contracts on the model. Page 1 has a second implementation in Python, and page 2 was compared with OpenSSL.               |
| P     | P5  | pass    | README examples and card answers are not hidden cases.                                                                                                     |
| P     | P6  | pass    | Both READMEs are titled "Independent practice".                                                                                                            |
| P     | P7  | n/a     | no problem fits.                                                                                                                                           |
| W     | W1  | pass    | Draft status throughout.                                                                                                                                   |
| W     | W2  | pass    | Both topics were planned on main.                                                                                                                          |
| W     | W3  | pass    | One lesson per commit, each followed by its audit commit.                                                                                                  |
| W     | W4  | pass    | Recordings and models first, then figures, then prose.                                                                                                     |
| W     | W5  | pass    | Full gate on every lesson and audit; screenshot review on both pages.                                                                                      |
| W     | W6  | pass    | VERIFICATION.md entries for the runner change and every draft and audit.                                                                                   |
| W     | W7  | pass    | Conventional commits.                                                                                                                                      |
| W     | W8  | pass    | Owner items are listed in each entry and in the pull request.                                                                                              |
| W     | W9  | pass    | The path and the latency lesson were updated with the lesson that needed it.                                                                               |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                      |

## Findings

### F1 · P3. Revocation and client certificates have no figure (L4)

Both were recorded and are given in prose. A time line of a stolen key would fit best.
Skill: enhance-lesson for page 2.

### F2 · P3. Only OpenSSL was recorded (E9)

The opening story of page 2 is about a browser and a Java program. A Java client with the
repository's JDK would show how another library names the same errors. Skill: enhance-lesson
for page 2.

### F3 · P3. No recorded server says no to early data (E9)

Page 1 cites `425 Too Early`. The page on HTTP semantics could record it, with the
client's second request.

### F4 · P3. The overview has no experiment on certificates (C7)

Its experiments identify the TLS phase of a request. Serving a chain without its intermediate and
fixing it takes five minutes and is recorded already. Skill: a subject change under
add-subject-or-path.

## Factual errors

None left. The latency lesson had said that a resumed TLS 1.3 session needs no round trip. This was
corrected with page 1.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

1. F4, one small change.
2. F2 and F1 with enhance-lesson for page 2.
3. F3 when the page on HTTP semantics is drafted.

## Verification performed

`pnpm subject:report computer-networking#net-secure` (no flags). Both
lessons, labs, figures and VERIFICATION.md entries in the chapter were read, and the
pages were compared with the proposal's entries, its duplication table and
the subject overview. Each lab's tests and `pnpm lab` were run during its draft
and audit, and the networking native registry reported every recording as
`same`. The full gate was run with this audit, as VERIFICATION.md records. Not
checked: a real-device keyboard and screen-reader pass.
