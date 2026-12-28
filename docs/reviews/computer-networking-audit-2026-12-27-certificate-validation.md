---
title: Computer Networking, Certificates lesson, audit against the subject standard
status: draft
drafter: agent
auditDate: 2026-12-27
auditedCommit: 512e343
scope: lesson computer-networking/certificate-validation
standard: docs/SUBJECT_STANDARD.md
---

# Computer Networking: Certificates lesson audit

## Verdict

The lesson meets the standard for an agent draft. The model gives the same path, or the
same error at the same certificate, as OpenSSL on 3,000 random sets of real certificates,
and every error on the page was recorded from a real connection. Nothing blocks the
owner's review. **P0 0, P1 0, P2 0, P3 3.**

## What is present

From `pnpm subject:report computer-networking/certificate-validation` at the audited commit: no
flags.

| Lesson                 | Min | Obj |  IQ | Sources | Predict (ungated) | Check-after | Model disclosure | Cards | Figures (from labs) | Verified (in tests) | Lab cases | Problems |
| ---------------------- | --: | --: | --: | ------: | ----------------- | ----------: | ---------------- | ----: | ------------------: | ------------------: | --------: | -------: |
| certificate-validation |  25 |   3 |   5 |       5 | 2 (0)             |           4 | yes              |     2 |               2 (2) |               1 (1) |         8 |        0 |

## Scores

| Group | ID  | Score   | Evidence or exceptions                                                                                                                                   |
| ----- | --- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C     | C1  | pass    | Building a path, signatures, names, validity and trust anchors, as the proposal lists, with pinning and mutual TLS from its interview themes.            |
| C     | C2  | pass    | How signatures work belongs to the planned lesson on cryptography, and authorization to security.                                                        |
| C     | C3  | pass    | `tls-handshake` is the page before it.                                                                                                                   |
| C     | C4  | pass    | 25 minutes. One question: may the client trust this certificate?                                                                                         |
| C     | C5  | pass    | The handshake's proof of the private key is linked, not repeated.                                                                                        |
| C     | C6  | pass    | The shop of the handshake page renews its certificate.                                                                                                   |
| C     | C7  | n/a     | judged in the chapter audit.                                                                                                                             |
| C     | C8  | pass    | The topic moved from `planned` to `lessons`.                                                                                                             |
| L     | L1  | pass    | Concrete summary, three demonstrable objectives, `draft` and `agent`.                                                                                    |
| L     | L2  | pass    | Five reasoning questions, four with a follow-up.                                                                                                         |
| L     | L3  | pass    | A job that fails while the browser works, letters of introduction, and "The analogy stops at a letter that its writer regrets". No other lesson uses it. |
| L     | L4  | partial | Revocation, pinning and client certificates are recorded or described, but have no figure (F1).                                                          |
| L     | L5  | pass    | Two predictions, both gated.                                                                                                                             |
| L     | L6  | pass    | The forged and the missing chain are shown only inside their disclosures.                                                                                |
| L     | L7  | pass    | One chain, complete, forged and incomplete, with the same dates.                                                                                         |
| L     | L8  | pass    | A missing intermediate, a trust store without the root, a log that blames the wrong side, and a revoked certificate that passes.                         |
| L     | L9  | pass    | Model disclosure, then "The tests check".                                                                                                                |
| L     | L10 | pass    | `01 /` is the lab; `02 /` replaces an authority.                                                                                                         |
| L     | L11 | pass    | One ConceptCheck with three explained options.                                                                                                           |
| L     | L12 | pass    | Five bullets.                                                                                                                                            |
| L     | L13 | pass    | The handshake page links here and is linked.                                                                                                             |
| V     | V1  | pass    | The path as cards with every field that is checked, and the recorded connections as a table.                                                             |
| V     | V2  | pass    | The tested model and the recording.                                                                                                                      |
| V     | V3  | pass    | No overflow at 390 or 1280 px in either theme or without JavaScript.                                                                                     |
| V     | V4  | pass    | The refused certificate has a cross and words, not only a colour.                                                                                        |
| V     | V5  | pass    | No widget; every figure is static.                                                                                                                       |
| V     | V6  | n/a     | no widget.                                                                                                                                               |
| V     | V7  | pass    | The names and dates are labelled invented.                                                                                                               |
| V     | V8  | n/a     | nothing replaced.                                                                                                                                        |
| E     | E1  | pass    | Model, example and script are imported. One command with an example host is shown for the learner to adapt, and says so.                                 |
| E     | E2  | pass    | The output is asserted exactly.                                                                                                                          |
| E     | E3  | pass    | `chains.txt` is compared on every native check.                                                                                                          |
| E     | E4  | n/a     | no measurement of time.                                                                                                                                  |
| E     | E5  | pass    | The page names OpenSSL 3.5.5, one machine, and what the model leaves out.                                                                                |
| E     | E6  | pass    | The runner needs unshare, iproute2 and openssl, and skips without them.                                                                                  |
| E     | E7  | pass    | Every error text comes from the recording.                                                                                                               |
| E     | E8  | pass    | RFC 5280, 9525 and 9846 were opened.                                                                                                                     |
| E     | E9  | partial | How browsers and Java behave is general experience (F2).                                                                                                 |
| E     | E10 | n/a     | nothing to correct.                                                                                                                                      |
| P     | P1  | pass    | Contracts, starter, attempt test, practice test, model tests and README.                                                                                 |
| P     | P2  | pass    | Eight cases with refusals.                                                                                                                               |
| P     | P3  | pass    | 8 of 8 failed against the starter.                                                                                                                       |
| P     | P4  | pass    | `practice.test.ts`, and OpenSSL itself on 3,000 random sets of real certificates.                                                                        |
| P     | P5  | pass    | Neither card is a hidden case.                                                                                                                           |
| P     | P6  | pass    | Titled "Independent practice".                                                                                                                           |
| P     | P7  | n/a     | no problem fits.                                                                                                                                         |
| W     | W1  | pass    | Draft.                                                                                                                                                   |
| W     | W2  | pass    | Planned on main.                                                                                                                                         |
| W     | W3  | pass    | One lesson in the commit.                                                                                                                                |
| W     | W4  | pass    | Lab and recording, figures, then prose.                                                                                                                  |
| W     | W5  | pass    | Full gate and screenshot review.                                                                                                                         |
| W     | W6  | pass    | VERIFICATION.md entry.                                                                                                                                   |
| W     | W7  | pass    | Conventional commit.                                                                                                                                     |
| W     | W8  | pass    | Owner items below and in VERIFICATION.md.                                                                                                                |
| W     | W9  | pass    | Path updated.                                                                                                                                            |
| W     | W10 | pass    | Pushed only to the authorized branch.                                                                                                                    |

## Findings

### F1 · P3. The last two sections have no figure (L4)

Revocation and client certificates were recorded, and their results are given in prose. A
time line of a stolen key would show how long a certificate is accepted with a
list, without one, and with a short life.

### F2 · P3. The opening story is not recorded (E9)

The story is about a browser and a Java program. The recording uses OpenSSL for every client. The repository
has a pinned JDK, so a Java client could be recorded against the same servers. How browsers find
a missing intermediate would need a source of their makers.

### F3 · P3. Short-lived certificates and logs of issued ones are only touched (C1)

The page advises short lives without current numbers, and does not mention Certificate
Transparency, which lets an owner find certificates issued by mistake. Both need a registered
source first.

## Factual errors

None found.

## Report flags that are not findings

None raised.

## Standard feedback

None.

## Recommended sequence

F2 first, because it would prove the opening story, then F1 and F3.

## Verification performed

`pnpm subject:report computer-networking/certificate-validation` (no flags),
`pnpm lab computer-networking/certificate-validation` (8 of 8 failed), the lab's 21 tests, the
comparison with OpenSSL, 144 repeats of the recording under load, the full
gate recorded in `docs/VERIFICATION.md` and its rerun with this audit, captures of every
figure with every disclosure open at 1280 and 390 px in both themes, and the cited
pages opened. Not checked: a real-device keyboard and screen-reader pass.
