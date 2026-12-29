# Foundation verification — 2026-10-27

Local environment: Node 24.14.0, pnpm 9.15.9; Astro 7.4.2, MDX 8.1.1,
React integration 7.1.1, React 19.3.1, TypeScript 6.0.3. Exact dependency graph is
in `pnpm-lock.yaml`. Versions and runtime compatibility were checked against
official docs and actual registry metadata; no invented package versions.

## Executed checks

| Check                                                                                                 | Actual result                                                                                                        |
| ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile --offline` in a fresh temporary directory with just manifest/lockfile | Passed; installed 498 packages from the downloaded store, no lockfile changes                                        |
| `pnpm check`                                                                                          | Passed; Astro diagnostics: 0 errors, 0 warnings, 0 hints; tool/test TypeScript check passed                          |
| `pnpm lint`                                                                                           | Passed                                                                                                               |
| `pnpm format:check`                                                                                   | Passed                                                                                                               |
| `pnpm test`                                                                                           | Passed; 41 tests in five files, including reference exercise contracts                                               |
| `pnpm build`                                                                                          | Passed; six static pages; local links/assets, anchors, unique IDs, headings, image alternatives and recaps validated |
| `pnpm test:e2e`                                                                                       | Passed; 16 tests across desktop and mobile Chromium                                                                  |
| `pnpm dev --host 127.0.0.1 --port 4322`                                                               | Served home, DSA path, Arrays and Hash Maps with HTTP 200; stopped after verification                                |

The learner attempt command, `pnpm lab:arrays`, is deliberately excluded from the
quality gate and is **not reported as passing**. Its starter functions are TODOs
for the learner. The same behavioral contracts are exercised against reference
solutions by `pnpm test`.

## Browser evidence

Playwright ran against production static preview at 1440 × 1000 and 390 × 664 CSS
pixels (mobile Chromium emulation), with extra 720px reflow checks. Verified:

- Home → path → Arrays → Hash Maps → previous lesson, plus TOC anchors.
- Exact insert-30-at-2 example, capacity doubling, individual shifts, final labels,
  deterministic reset and cell inspection using keyboard.
- Empty input/read error, insert into empty, insert at end, invalid index,
  update, append and removal.
- Native diagram buttons and SVG hotspots, keyboard activation and live feedback.
- Light/dark/system preference, persistence, live system change, blocked-storage
  fallback, reduced-motion preference and mobile Menu/Escape behavior.
- Concept search/no-results and quiz wrong/right/retry explanations.
- Reading the core lesson and recap with JavaScript disabled.
- Eight axe WCAG-tag scans (home/Arrays × light/dark × desktop/mobile), zero
  reported violations. Navigation flow reported no page errors or failed local requests.

Screenshots were inspected for desktop/mobile layout, dark/light readability,
legibility and the insertion result. This review found and corrected low contrast
in the selected preview label and syntax highlighting; code now uses Shiki high
contrast themes. Controls were moved above cells to improve mobile stepping.

Reproducible captures are generated under `test-results/`, including:

- `foundation-themes-persist--c1ef0-tion-narrow-layout-and-a11y-desktop/home-light.png`
- `foundation-themes-persist--c1ef0-tion-narrow-layout-and-a11y-desktop/home-dark.png`
- `foundation-themes-persist--c1ef0-tion-narrow-layout-and-a11y-mobile/home-light.png`
- `foundation-themes-persist--c1ef0-tion-narrow-layout-and-a11y-mobile/lesson-dark.png`
- `foundation-manual-insert-t-6f195-cessible-keyboard-selection-mobile/explorer-insert.png`

Generated screenshots/reports are ignored by Git; rerun the browser suite to
recreate them. No automatic visual-baseline acceptance was used.

## Limits and scope

Initial sandbox restrictions blocked npm DNS and preview startup; both were
resolved through approved tool permissions. No verification remains blocked.
The clean install reused package-store downloads; it was not a fresh OS image.
The GitHub Actions workflow is authored and hash-pinned but has not run remotely.
Real Safari/iOS devices, manual screen-reader evaluation and full WCAG conformance
are not claimed. The 720px check approximates layout reflow under desktop zoom;
it is not an actual browser zoom certification.

Only Arrays and Hash Maps exist. Their claims were checked against linked primary
sources and code examples executed, but owner pedagogical review remains required;
both retain draft status. No learner progress store, backend, runtime services,
offline cache, push, deployment, remote configuration change or license selection.

After owner review and independent practice, the next recommended single topic
is **two pointers**, extending the Arrays model with a focused invariant.

## Design and discovery refinement — 2026-10-28

The owner-approved visual and navigation changes are implemented locally. The
library still contains only the original Arrays and Hash Maps drafts. The
reference sites informed visual patterns; no private content or source was
imported. No dependency or service was added.

| Check                                   | Result for this increment                                                                                                   |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `pnpm check`                            | Passed; 0 errors, warnings or hints, including tools/tests                                                                  |
| `pnpm lint`                             | Passed                                                                                                                      |
| `pnpm format:check`                     | Passed                                                                                                                      |
| `pnpm test`                             | Passed; 50 tests across six files                                                                                           |
| `pnpm build`                            | Passed; eight static pages; local links, assets, anchors and lesson recaps validated                                        |
| `pnpm exec playwright install chromium` | Passed; existing browser installation reused                                                                                |
| `pnpm test:e2e`                         | Final full run passed; 28 desktop/mobile Chromium tests                                                                     |
| Accessibility                           | 16 axe WCAG-tag scans across home, Arrays, Explore and subject pages, light/dark and desktop/mobile; no reported violations |
| `git diff --check`                      | Passed                                                                                                                      |

The browser suite now exercises Home → Explore → category → subcategory →
subject → path → Arrays, category Back and browser history, direct query restore,
global search, contextual lesson navigation, unknown path fallback, keyboard
Explore disclosure and mobile drawer focus/inert behavior. Existing simulator,
quiz, storage fallback, reduced-motion and JavaScript-disabled reading checks
continue to pass. Shared-path switching, focus, adjacency and standalone behavior
are also covered with synthetic DOM fixtures in the unit suite, without adding a
second curriculum to the product. The catalog model tests cover a non-CS subject.

Screenshot inspection covered light/dark desktop/mobile discovery and subject
pages, the home, Arrays hero, outline and simulator. This found and corrected two
issues: sidebar numbers lost contrast through opacity, and an inherited reduced-
motion duration rule unintentionally activated transitions during theme changes.
Reduced motion now disables transitions/animations directly; its browser
regression checks that no running animations remain.

Catalog captures are generated by the browser suite under:

- `test-results/catalog-catalog-and-subjec-94d3b-nd-pass-accessibility-scans-desktop/`
- `test-results/catalog-catalog-and-subjec-94d3b-nd-pass-accessibility-scans-mobile/`

Each contains `explore-light.png`, `explore-dark.png`, `subject-light.png` and
`subject-dark.png`. Additional top-of-page review captures from this session are
under `test-results/design-review/`: `arrays-{desktop,mobile}-{light,dark}.png`
and `home-{desktop,mobile}-dark.png`. All generated evidence remains ignored.

The prior verification limits still apply: mobile Chromium is emulation, remote
GitHub Actions has not run, and owner pedagogical review is pending. No deployment,
push, content promotion or learner-progress implementation occurred.

## Platform v2 — 2026-10-29

Scope: [IMPLEMENTATION.md](../IMPLEMENTATION.md) (platform v2) and ADRs 0004–0006.
Added dependencies: `@fontsource-variable/inter` 5.3.0,
`@fontsource-variable/jetbrains-mono` 5.3.0 and `@lucide/astro` 1.63.0 (build
time, declares Astro 7 support), plus `pagefind` 1.5.2 (dev). Versions were
checked against registry metadata. Fonts are OFL-1.1, Pagefind is MIT.

| Check                   | Result                                                                                                                                                                                |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm verify`           | Exit 0: every gate below in one run                                                                                                                                                   |
| `pnpm check`            | 0 errors, warnings or hints (`playwright-report/` and `test-results/` are now excluded from type checking)                                                                            |
| `pnpm format:check`     | Passed                                                                                                                                                                                |
| `pnpm lint`             | ESLint, design-token and placeholder checks passed; both new linters were shown to fail on probe violations                                                                           |
| `pnpm test`             | 63 tests in 8 files: catalog validation, progress store, practice logic, formatting, explorer, path context, labs                                                                     |
| `pnpm test:labs`        | 19 reference tests passed; `pnpm lab dsa/arrays` runs only that lab and fails on the learner TODOs, as designed                                                                       |
| `pnpm build`            | 11 static pages; Pagefind indexed 5 pages; links, anchors, headings, image alternatives and recaps validated                                                                          |
| `pnpm test:e2e`         | 36 passed: 18 scenarios on desktop and mobile Chromium, including 36 axe scans across 9 page types and 2 themes                                                                       |
| Theme-switch stress run | 32 of 32 passed (both theme tests × 2 projects × 8 repeats)                                                                                                                           |
| Generators              | Scaffolded lesson, lab and problem; lint flagged every TODO; build named the missing path entry; guards refused duplicates, unknown subjects and missing lessons; probe files removed |

Browser review covered Home, Explore, subject, paths, path, both lessons,
search, practice and question drill at 1440 × 900 and 390 × 844 in both themes.
It found and fixed:

- Missing spaces in count labels such as "2lessons".
- Uneven practice filters on phones.
- Color transitions during theme switches, which made scans flaky and caused
  visible flicker. Transitions are now suspended deterministically.
- A WCAG 2.2 target-size failure on adjacent source links.
- Absolute URLs written by the progress script.

The browser suite reused the preview server already listening on
`127.0.0.1:4321` (Playwright reuses servers outside CI). That server serves the
rebuilt `dist/`, confirmed by the new Pagefind assets returning HTTP 200.

### Scale benchmark

A scratch copy (repository untouched) was filled with 3,000 synthetic lessons
across 50 subjects and paths, each lesson with eight sections and an interview
question.

| Measure (3,000 lessons) | Before (review)       | After                                                                            |
| ----------------------- | --------------------- | -------------------------------------------------------------------------------- |
| Astro build             | 48.4 s, 4.0 GB peak   | 36.6 s, 3.9 GB peak (memoized catalog)                                           |
| Search page             | 3.3 MB, every card    | 19.5 KB; Pagefind indexed 3,105 pages in 1.65 s (14 MB index, fetched in chunks) |
| Build validation        | Exhausted a 4 GB heap | 16.7 s, 0.8 GB (keeps only IDs and links)                                        |
| Question drill          | 2.3 MB on one page    | One page per subject                                                             |

At that size the paths index is 725 KB raw (45 KB gzip), because each path card
lists its lessons for progress. That is acceptable now; revisit it if a library
has dozens of long paths.

### Content verification

- Problem slugs, titles, difficulty and Blind 75 / NeetCode 150 membership were
  checked against NeetCode's published `.problemSiteData.json`. Blind 75 was
  cross-checked against the Tech Interview Handbook. Grind 75 membership is not
  claimed: the default 75 come from a scheduler over 169 problems.
- Every registered source URL returned HTTP 200 except LeetCode, which returns
  403 to automated clients.
- Interview answers and hints are original agent drafts. They agree with the
  lessons and sources but await owner review, like both lessons.

### Limits

Mobile results come from Chromium emulation. The GitHub Actions workflow has
not run remotely. No screenshot baselines were added; they wait for owner
approval of the design. Labs remain TypeScript-only, and choosing another
interview language is an owner decision. No push, deployment or remote change
was made.

## Curriculum scaffolding — 2026-11-12

Scope: [ADR 0007](adr/0007-curriculum-scaffolding.md). No dependency was added;
seven Lucide icons already in `@lucide/astro` were registered.

| Check               | Result                                                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `pnpm check`        | 0 errors, warnings or hints (80 files, plus tools/tests)                                                                  |
| `pnpm format:check` | Passed                                                                                                                    |
| `pnpm lint`         | ESLint, design-token and placeholder checks passed                                                                        |
| `pnpm test`         | 66 tests in 8 files (3 new: subject links and cycles, cross-subject sections and ordering, skill references)              |
| `pnpm build`        | 19 static pages (was 11); links, anchors, headings, image alternatives and recaps validated; Pagefind indexed 13 pages    |
| `git diff --check`  | Passed                                                                                                                    |
| `pnpm test:e2e`     | **Not run to completion.** All 36 tests failed at browser launch: `libnspr4.so` is missing, so Chromium cannot start here |

The built HTML was inspected with Cheerio: Explore lists 8 subjects, the paths
page lists 2 paths, the new path shows 7 sections and 88 planned topics, each new
subject page renders all twelve overview parts, and the DSA subject page is
unchanged.

Not verified: browser behaviour, visual layout in both themes and at phone
width, and axe scans of the new pages. `tests/e2e/catalog.spec.ts` was edited
(the subject count is now 8, and the DSA card is selected by link) and gained
scans for one new subject page and the new path. Those edits have not run. Run
`pnpm exec playwright install --with-deps chromium && pnpm verify` where the
browser can start before relying on them.

## Computer Architecture & Execution drafts — 2026-11-12

All nine approved topics in the first Engineering Fundamentals section now have
lessons, each added with its lab and path entry in a separate local commit. All
nine retain `status: draft` and `drafter: agent`, with no `reviewedAt`. The subject
name and stable IDs are unchanged. The material includes nine tested educational
models, 27 exercises with attempt-first hints, nine concept checks, and 41
interview questions with model answers.

Local environment: Node 24.21.0 and pnpm 9.15.9. Chromium initially lacked
`libnspr4`, `libnss3`, and ALSA libraries. Ubuntu packages were downloaded and
extracted under `/tmp/anvaya-browser-deps`; no system packages or repository
dependencies were installed. The successful full verification command was:

```sh
PLAYWRIGHT_PORT=4323 \
  LD_LIBRARY_PATH=/tmp/anvaya-browser-deps/usr/lib/x86_64-linux-gnu \
  pnpm verify
```

| Check               | Measured result                                                                                                |
| ------------------- | -------------------------------------------------------------------------------------------------------------- |
| `pnpm verify`       | Exit 0; all gates completed in the same run                                                                    |
| `pnpm check`        | 98 files; zero errors, warnings, or hints; tools and lab TypeScript passed                                     |
| `pnpm format:check` | Passed                                                                                                         |
| `pnpm lint`         | ESLint, design-token checks, and placeholder checks passed                                                     |
| `pnpm test`         | 151 tests in 17 files passed; 85 new model tests include exact displayed outputs and representation boundaries |
| `pnpm build`        | 29 static pages validated; Pagefind indexed 22 pages; local links, anchors, headings, and recaps passed        |
| `pnpm test:e2e`     | 36 desktop/mobile Chromium tests passed                                                                        |

The instruction encoder also round-trips all 8,192 valid field combinations
inside its tests. Other model tests cover branching and step limits, invalid
relocations, overflow and padding, cold/conflict cache misses, independent frame
and allocation lifetimes, protected entry and return, I/O ownership transitions,
and fixed-work CPU-time/Amdahl calculations. These tests establish the models'
contracts; they are not native hardware measurements.

Four consulted primary references were registered: Dive into Systems, MIT
Computation Structures, Operating Systems: Three Easy Pieces, and Linux kernel
documentation. Specific chapter and documentation URLs appear in each lesson.
Existing MDN references support JavaScript-specific claims.

The three new problem references are Number of 1 Bits, Reverse Bits, and Add
Binary. Their pages were opened to check titles and difficulty. Blind 75 and
NeetCode 150 membership for the first two was checked against the published
[`blind75` and `neetcode150` flags](https://raw.githubusercontent.com/neetcode-gh/leetcode/main/.problemSiteData.json).
Add Binary claims no list membership. All hints are original. Hardware lessons
use original lab investigations and interview questions rather than unrelated
coding-bank problems.

Browser verification found and corrected a path-page selector that expanded
hidden accessible labels to 200px, and two lesson tables that exceeded a 390px
viewport. The tables now use the existing scroll-region pattern, with accessible
names and keyboard focus. Review also corrected an unintended numbered list in
the execution walkthrough. Long unbroken expected-output values now wrap inside
`CodeExample`, avoiding an unfocusable horizontal scroll area on phones.

An additional browser audit covered every new lesson at 1440 × 1000 and
390 × 844 in light and dark themes:

- All 36 lesson viewport/theme combinations fit the document width. Keyboard
  quiz submissions exercised both wrong and correct explanations.
- 76 successful axe scans covered the top and settled quiz state of every
  lesson, plus the subject's question drill in both themes and widths. Final
  scans reported no violations. Reduced motion kept focus scrolling settled
  during these measurements.
- All 18 JavaScript-disabled readings retained prose, tested code, and recaps.
  Each of the 21 exercise-hint disclosures opened and closed by keyboard at
  both widths: 84 toggles.
- Both narrow table regions responded to ArrowRight with JavaScript enabled
  and disabled. The representation output fit its 348px content area after
  wrapping.
- Subject/path links and the nine-lesson order worked. The 41-question drill
  revealed answers and retained review choices; the representation practice
  filter showed the three new problems.

Representative hero and code screenshots were inspected in both widths and
themes. Additional evidence remains local under `/tmp/anvaya-content-review/`,
including `final-report.json`; it is not a committed visual baseline.

The first browser attempt reused an existing development server, which did not
serve the production search index; a subsequent preview launch hit Astro's
server lock. The test configuration now accepts `PLAYWRIGHT_PORT` and starts
the static preview with `--ignore-lock`, allowing the successful isolated run
without stopping the existing development server.

Owner pedagogical review and promotion remain pending. The runnable labs are
TypeScript models, and native compilation experiments, hardware counters, and
performance benchmarks were not run. Mobile checks use Chromium emulation;
real-device and manual screen-reader testing are not claimed. No content was
promoted, pushed, or deployed.

## Architecture audit revisions — 2026-11-13

Executed the [curriculum audit](reviews/computer-architecture-execution-audit.md)
within the existing nine lessons. All remain `draft` with `drafter: agent`.
Representation now precedes instruction decoding, with matching prerequisites.
Nine primary mechanism figures cover execution, instruction fields, build
artifacts, representation, caches, lifetimes, privilege, I/O ownership, and
Amdahl time fractions. The performance lesson also works an explicit dependency
and branch timeline. Figures use local HTML/CSS, tokens, labelled states and
native text alternatives; they require no JavaScript or remote assets.

Complete model listings are in native disclosures. Redundant trace tables,
pipeline/ABI exposition and repeated exercises were removed; simulator
bookkeeping is optional reference material. New work includes tested binary32
inspection, rounding boundaries, Unicode counting, address/width explanations,
coherence/visibility diagnosis, and real compiler artifacts.

The shared native lab compiled and executed original C at `-O0` and `-O2`
with `-fno-inline`, generated the displayed assembly, inspected undefined object
symbols using GNU `nm`, and verified both returned and stored values. The recorded
target is Linux x86-64/System V with GCC 15.2.0. Compiler packages were extracted
into `/tmp/anvaya-cc`; no repository dependency was added. The local wrapper
`/tmp/anvaya-cc/compiler` supplies that extracted toolchain's paths. On a matching
system, `ANVAYA_CC=cc` selects the installed compiler instead.

The locality experiment sums a 2048×2048 uint32 matrix in both traversal orders,
alternates which goes first, records six observations per order and checks all
checksums. Its actual observations, timestamp, compiler, flags and CPU are in
`labs/computer-architecture-execution/architecture-and-performance/measurement.json`.
No timing threshold is asserted. Hardware counters, CPU affinity and frequency
were not controlled; the lesson separates observations from causal hypotheses.

Three selected labs now have separate learner starters and shared contracts.
Their unsolved attempt commands were run and each exited 1 with the intentional
implementation error. The same contracts passed against reference implementations.
These starter failures are expected and excluded from the ordinary quality gate.

Successful verification used:

```sh
ANVAYA_CC=/tmp/anvaya-cc/compiler \
  PLAYWRIGHT_PORT=4331 \
  LD_LIBRARY_PATH=/tmp/anvaya-browser-deps/usr/lib/x86_64-linux-gnu \
  pnpm verify
```

| Check               | Result                                                          |
| ------------------- | --------------------------------------------------------------- |
| Type checking       | Zero errors, warnings or hints                                  |
| Formatting and lint | Passed, including token and placeholder checks                  |
| Unit/lab tests      | 164 passed in 22 files, including native compilation/execution  |
| Static build        | 29 pages; 22 search pages; link, anchor and recap checks passed |
| Browser tests       | 56 passed across desktop and mobile Chromium                    |

The twenty new browser cases cover all nine revised lessons in both themes,
document overflow, mechanism figures, keyboard source disclosures and quiz
feedback, plus reading and disclosures without JavaScript. Each lesson/theme
receives an axe WCAG-tag scan. Native checks are explicitly skipped when
`ANVAYA_CC` is absent; the successful run above enabled and executed them.

Figure-level screenshots were inspected for instruction fields and Amdahl bars
at desktop/mobile widths in light and dark themes. Labels remained readable and
the diagrams fit their containers. Captures remain local under
`/tmp/anvaya-revision-visuals/`; no visual baselines were accepted.

Owner promotion and independent pedagogical review remain pending. Browser
coverage uses Chromium emulation, not physical devices or manual screen-reader
evaluation. No push, deployment, new runtime service, or content promotion occurred.

## Subject chapters — 2026-11-13

Platform change for [ADR 0008](adr/0008-subject-chapters-and-lesson-pages.md),
run with the same local toolchain as the previous entry:

```sh
ANVAYA_CC=/tmp/anvaya-cc/compiler \
  PLAYWRIGHT_PORT=4339 \
  LD_LIBRARY_PATH=/tmp/anvaya-browser-deps/usr/lib/x86_64-linux-gnu \
  pnpm verify
```

| Check               | Result                                                          |
| ------------------- | --------------------------------------------------------------- |
| Type checking       | 118 files; zero errors, warnings or hints                       |
| Formatting and lint | Passed, including token and placeholder checks                  |
| Unit/lab tests      | 165 passed in 22 files, including native compilation/execution  |
| Static build        | 29 pages; 22 search pages; link, anchor and recap checks passed |
| Browser tests       | 58 passed across desktop and mobile Chromium                    |

The new unit test covers grouping, separated chapters and the duplicate
overview outline. The new browser test checks one subject heading with six
chapter headings on the path page, chapter links from the subject outline to
their path anchors, and the subject label in the study sidebar. The existing
axe scans cover the changed path and subject pages in both themes.

Screenshots of the path page (desktop light, mobile dark), the subject outline
(desktop dark), the lesson sidebar and the unchanged DSA path were inspected.
Review found that HTML compression removed the space between "Chapter N" and
the chapter title in accessible names; an explicit space fixed it. Captures
remain local in the session scratchpad; no visual baselines were accepted.
No push, deployment or content promotion occurred.

## Cache organization lesson — 2026-11-13

Draft of the planned page "Cache organization and write policies", with a tested
lab model, a static placement figure and an interactive explorer that runs the
same lab model. Same local toolchain as the previous entry:

| Check               | Result                                                          |
| ------------------- | --------------------------------------------------------------- |
| Type checking       | Zero errors, warnings or hints                                  |
| Formatting and lint | Passed, including token and placeholder checks                  |
| Unit/lab tests      | 189 passed in 26 files, including native compilation/execution  |
| Static build        | 30 pages; 23 search pages; link, anchor and recap checks passed |
| Browser tests       | 62 passed across desktop and mobile Chromium                    |

The lab tests check placement in three organizations, LRU against a stream that
FIFO would handle differently, miss classification against a fully associative
shadow cache, both write policies with and without write-allocate, invalid
input, the lesson's matrix-padding and 16-array claims on the recorded L1d
geometry, and the exact displayed output. A further test derives every set count
in the recorded `lscpu --caches` output from size, ways and line size. The
learner attempt fails until implemented, as intended. Component tests cover
prediction scoring, organization and policy changes, reset and the LRU marker;
a browser test drives the explorer by keyboard. The axe scans, overflow checks
and JavaScript-disabled checks now include the new lesson.

Screenshots of the figure and explorer at 1280 px (light) and 390 px (dark) were
inspected. Review fixed inline-code borders inside the bit fields, truncated
select labels, a cramped fully associative panel, an overflowing set label, and
prose list spacing that offset the first field. No console errors or page
overflow occurred. No visual baselines were accepted.

One full run failed because the mock-interview test lists the problems it may
draw at random, and the new LRU Cache problem was missing from that list. After
adding it, the test passed 20 repeated runs on desktop and mobile, and the full
gate passed again.

## Floating-point representation lesson — 2026-11-15

Draft of the planned page "Floating-point representation and rounding". The
`/tmp` toolchains were rebuilt from Ubuntu 26.04 packages (GCC 15.2.0 under
`/tmp/anvaya-cc`, Chromium libraries under `/tmp/anvaya-browser-deps`) and the
unchanged branch passed the full gate first (189 tests, 30 pages, 62 browser
tests).

```sh
ANVAYA_CC=/tmp/anvaya-cc/compiler PLAYWRIGHT_PORT=4351 \
  LD_LIBRARY_PATH=/tmp/anvaya-browser-deps/usr/lib/x86_64-linux-gnu pnpm verify
```

| Check               | Result                                                          |
| ------------------- | --------------------------------------------------------------- |
| Type checking       | Zero errors, warnings or hints                                  |
| Formatting and lint | Passed, including token and placeholder checks                  |
| Unit/lab tests      | 213 passed in 29 files, including native compilation/execution  |
| Static build        | 31 pages; 24 search pages; link, anchor and recap checks passed |
| Browser tests       | 66 passed across desktop and mobile Chromium                    |

The binary32 model's exact decimal values, `0.1`, the smallest subnormal, the
largest finite value and the binary64 values of `0.1` and `0.1 + 0.2`, were
cross-checked with Python's `struct` and `decimal` modules. Four static figures
(field anatomy, spacing, ties to even, summation order) are computed from the
model at build time; the explorer island runs the same model. Component tests
cover bit flips, typed input and its error, presets at the exponent edges,
roving keyboard focus and the prediction challenges; a browser test drives the
bits and a challenge by keyboard. The learner attempt fails until implemented.

Screenshots of every figure and the explorer at 1280 px and 390 px in both
themes were inspected. Review fixed colliding axis labels, a table that
overflowed at 390 px, a wrapped summation column, a space lost to HTML
compression, and a two-column readout that split long numbers on phones. No
console errors or page overflow occurred. Sources consulted: Dive into Systems
4.8, Goldberg's paper (newly registered), ECMA-262 and the GCC 15.2 manual
(newly registered).

## Native lab drift check — 2026-11-15

`verify-native.mjs` now lists its checked programs, deterministic artifacts and
measurements. On every run it regenerates each artifact and fails if it differs
from the committed copy, provided the compiler reports the recorded version in
`toolchain.json`; otherwise the comparison is reported as skipped. Measurements
now record the target and `lscpu --caches` output beside the compiler and CPU.
`setup-gcc-ubuntu.sh` documents and reproduces the extracted GCC 15.2 toolchain;
it was run into an empty scratch folder and compiled and ran a test program.

With the rebuilt compiler, the three committed artifacts (`bump-O0.txt`,
`bump-O2.txt`, `object-symbols.txt`) regenerated byte for byte. The native test
passed with `ANVAYA_CC` and was reported as skipped without it. The full gate
(same command as the previous entry) passed: zero type errors, warnings or
hints; formatting and lint; 213 tests in 29 files; 31 pages; 66 browser tests.

## Text encodings and memory layout lesson — 2026-11-15

Draft of the planned page "Text encodings and memory layout". A new native
program, `representation.c`, prints this target's integer and floating-point
bytes, a UTF-8 literal and two record layouts; the native lab compiles it and
checks its output against the committed copy. Lab tests compare the UTF-8
encoder with `TextEncoder` at every length boundary, the UTF-16 model with
JavaScript strings, and the byte-order, UTF-8 and layout models with that
recorded native output. The attempt contracts were cross-checked with Python's
UTF-8 encoder. UTF-8 Validation's title and difficulty came from LeetCode's
public GraphQL endpoint; NeetCode's published data lists it on neither Blind 75
nor NeetCode 150, so it claims no list. Encode and Decode Strings was not linked
because it is paid-only on LeetCode.

Same command as the previous entry:

| Check               | Result                                                          |
| ------------------- | --------------------------------------------------------------- |
| Type checking       | Zero errors, warnings or hints                                  |
| Formatting and lint | Passed, including token and placeholder checks                  |
| Unit/lab tests      | 231 passed in 32 files, including native compilation/execution  |
| Static build        | 32 pages; 25 search pages; link, anchor and recap checks passed |
| Browser tests       | 70 passed across desktop and mobile Chromium                    |

Screenshots of the UTF-8, text ladder and byte-order figures and the layout
explorer at 1280 px and 390 px in both themes were inspected. Review fixed list
indentation leaking from prose styles, a lost border color, and field names that
broke mid-word at 390 px: the byte grid now draws each field and padding run as
one block. In this environment's Chromium the emoji glyph renders as a missing
glyph box; its code point is labelled in the next row. Component tests cover
moves, reset, sorting and focus retention; a browser test reorders by keyboard.

## Binary representation narrowed to integers — 2026-11-15

Follow-up to the two split pages: the lesson now teaches integers and bits
only. Floating point, text, byte order and layout moved out with their tests
(`inspect.ts` was removed; the floating-point and text labs replace it). The
ArchitectureFlow text card is replaced by a four-bit two's complement wheel,
whose carry and overflow breaks are found by the model, a grid of the four
carry/overflow combinations, and a byte explorer island with sign/zero
extension and a predict-then-add panel. The model gained sign and zero
extension and logical and arithmetic shifts; its tests check every byte, all
65,536 byte pairs against the hardware sign rule for overflow, and every shift.
Sum of Two Integers, Reverse Integer and Counting Bits were added; their titles
and difficulty came from LeetCode's GraphQL endpoint and their Blind 75 and
NeetCode 150 flags from NeetCode's published data. The stack lesson's layout
link and prerequisite now point to the text and layout page.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 229 tests in 32 files; 32 pages; 72 browser tests,
including a new keyboard test of the byte explorer. Screenshots of the wheel,
grid and explorer at 1280 px and 390 px in both themes were inspected; review
widened the wheel's view box so side labels cannot clip, replaced a `pre` that
picked up indentation, and shortened a wrapping label in the explorer.

## Execution lesson datapath — 2026-11-15

The program-execution lesson's text-card figure is replaced by a datapath
stepper: an SVG block diagram (PC, next-PC adder, instruction memory, decoder,
registers, ALU, data memory) whose highlighted units and wires come from a new
tested register-machine model (`datapath.ts`). The learner predicts which state
a load, an add and a store change before each step; active wires draw in once,
and reduced motion shows them immediately. A table gives the same trace without
JavaScript. A second figure plots the accumulator machine's executed positions
over time from its tested trace, showing static and dynamic counts and the
taken branch. The simulator's cost paragraph moved into a disclosure.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 235 tests in 34 files; 32 pages; 74 browser tests,
including a keyboard test of the stepper. Screenshots at 1280 px and 390 px in
both themes, before and after a step, were inspected. Review fixed wire labels
that CSS had re-anchored onto their wires, added halos where labels cross dashed
lines, and moved three labels clipped by boxes or lines.

## Reading assembly lesson — 2026-11-15

Draft of the planned page "Reading assembly: branches, loops, and calls". The
native lab gained `sum.c` (a loop), `scale.c` (a non-leaf call to a function in
another file) and `main.c` (assertions); all three are compiled together and run
at `-O0` and `-O2`. Their `-O0` and `-O2` listings for x86-64, and `-O2`
listings from GCC 15.2 targeting aarch64-linux-gnu, are drift-checked artifacts.
The ARM64 compiler was extracted from Ubuntu's `gcc-15-aarch64-linux-gnu`
packages into `/tmp/anvaya-cc-arm64` and is selected with `ANVAYA_CC_ARM64`;
without it the ARM64 comparison is reported as skipped.

A new tested model interprets the subset of x86-64 these listings use, parsing
the committed files directly. Its tests check the results of all four x86-64
listings and both `bump` listings against the native program's assertions,
callee-saved `rbx`, a balanced stack and 16-byte alignment at the call,
executed-instruction counts (58 at `-O0`, 23 at `-O2`, also counted by hand),
basic blocks, the trace table, and signed and unsigned jump conditions at their
overflow edges; the attempt contracts were also cross-checked with an
independent Python flag computation. Annotations that link C to assembly are
checked against the listings. Two sources were registered after reading the
relevant sections: the x86-64 psABI (register usage, stack alignment) and Arm's
AAPCS64 (link register, callee-saved registers).

```sh
ANVAYA_CC=/tmp/anvaya-cc/compiler ANVAYA_CC_ARM64=/tmp/anvaya-cc-arm64/compiler \
  PLAYWRIGHT_PORT=4351 \
  LD_LIBRARY_PATH=/tmp/anvaya-browser-deps/usr/lib/x86_64-linux-gnu pnpm verify
```

| Check               | Result                                                          |
| ------------------- | --------------------------------------------------------------- |
| Type checking       | Zero errors, warnings or hints                                  |
| Formatting and lint | Passed, including token and placeholder checks                  |
| Unit/lab tests      | 257 passed in 37 files, including native and ARM64 drift checks |
| Static build        | 33 pages; 26 search pages; link, anchor and recap checks passed |
| Browser tests       | 78 passed across desktop and mobile Chromium                    |

The first full run failed: the generic lesson test looks for a disclosure whose
summary starts "Inspect the tested model", and this page's summary did not. It
passed after renaming. Screenshots of both annotated listings, the control-flow
figure and the stepper at 1280 px and 390 px in both themes were inspected;
review wrapped a clipped C line, removed vertical jump labels that collided
with their lanes, and put two wide tables in scroll regions after a 27 px
overflow at 390 px.

## Registers lesson state panel and attempt — 2026-11-15

The registers lesson gains a register-and-memory panel for GCC's real `bump`:
the committed `-O2` listing runs in the reading-assembly interpreter, which now
records watched memory bytes after each step, so the figure shows `eax` and the
four little-endian bytes at entry and after each data instruction. A new lab
test runs the lesson's transfer task (41 at address 2000) the same way. The
first exercise became an attempt lab with hidden decoding contracts, the
decoder's cost paragraph moved into a disclosure, the calling-convention
section now defers to the assembly and stack lessons, and the duplicated
sign-extension example links to the binary lesson instead.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 264 tests in 39 files; 33 pages; 78 browser tests.
The unsolved attempt fails as intended. Screenshots of the panel at 1280 px and
390 px in both themes were inspected; no layout fixes were needed.

## Compilation lesson artifacts and relocation — 2026-11-15

The compilation lesson's text card is replaced by two figures built from new
recorded artifacts: `objdump -dr` of `scale.o` (a call with four placeholder
bytes and an `R_X86_64_PLT32 sum_to-0x4` relocation) and `objdump -d` plus `nm`
of the linked executable (`call 1260 <sum_to>`). The native lab regenerates and
drift-checks both, and `toolchain.json` now records the binutils version, since
the system's binutils 2.46 assembles, links and disassembles. A new tested
model parses both files and computes S + A − P; its test checks that the result
is the byte sequence the linker wrote and that the call lands on `sum_to`. The
attempt lab asks for the same computation, with contracts cross-checked in
Python. The teaching linker moved into a disclosure, the duplicated diagnosis
paragraph was removed, and the third exercise was replaced by the attempt. The
prerequisite is now the reading-assembly lesson.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 272 tests in 41 files; 33 pages; 78 browser tests.
Screenshots of both figures at 1280 px and 390 px in both themes were
inspected; review relabelled the object file's bytes with offsets instead of
executable addresses.

## Stack lesson frames and lifetimes — 2026-11-15

The stack lesson's text card is replaced by two visuals. A static figure shows
GCC's `-O0` `scale_sum` and `sum_to` frames while `sum_to` runs: slot names come
from the prologue's stores and values from the reading-assembly interpreter's
memory, so it shows the real return addresses, saved frame pointers, argument
slots and `sum_to`'s locals in the red zone (checked against the psABI's red
zone text). A call stack stepper island runs a new tested lifetime trace
(frames with named locals, heap objects, handles) through a callee creating a
buffer that outlives its frame, a free that leaves a dangling handle, and the
fix; it asks for a prediction before both lifetime questions. A table gives the
same events without JavaScript. The calling-convention definition now defers to
the assembly lesson. The first exercise became an attempt lab with hidden
contracts, and Exclusive Time of Functions was linked (LeetCode GraphQL metadata;
on neither published list).

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 284 tests in 45 files; 33 pages; 80 browser tests.
Screenshots of both visuals at 1280 px and 390 px in both themes, including the
dangling state, were inspected. Review caught a bug before commit: two
consecutive question steps skipped the second question; answers are now tracked
per step and a browser test checks that both questions ask.

## DRAM, SSDs and disks lesson — 2026-11-16

Draft of the planned page "DRAM, SSDs, and disks". A new native measurement,
`sweep.c`, chases pointers through a random single cycle of 64-byte nodes for
33 working-set sizes from 4 KiB to 256 MiB. A first trial, not recorded, ran
each size's repetitions back to back and showed one stretch of 200–360 ns at
12–32 MiB that a second trial did not reproduce; the program now interleaves
five rounds over all sizes in alternating order, and the recorded run
(`sweep.json`, with compiler, CPU and `lscpu --caches`) shows medians of
0.79 ns within L1d, 3.30 ns within L2, 19.9 ns within L3 and 151.8 ns beyond it,
with the last step starting near 12 MiB. Tests summarize the recording; the
native test runs the program in quick mode and checks that every chase ends at
the same node in every repetition. `--record-measurements --only sweep` records
it without rewriting the locality measurement.

Models for DRAM row hits and conflicts, disk positioning and a log-structured
flash translation layer with garbage collection are tested, including every
flash snapshot in the figure and the lesson's estimates against the recording.
The latency ladder uses Dive into Systems' figures for a typical 2020
workstation; Drepper's memory paper was registered for DRAM rows, banks and
channels after reading its access-protocol sections. Three chart color tokens
were added after the dataviz palette validator passed them, all pairs, against
`--surface` in both themes (the light aqua's contrast warning is met by direct
labels and tables).

Same command as the previous entry. The first full run failed one browser test:
the mobile catalog accessibility test took 31.9 s against its 30 s limit, after
29.4 s in an isolated rerun (12.9 s at the start of this work) and with a load
average of 6.5. It performs eight full-page captures and axe scans of pages that
grow with every lesson, so its timeout is now 90 s. The rerun passed: zero type
errors, warnings or hints; formatting and lint; 297 tests in 47 files; 34 pages;
82 browser tests. Screenshots of all five figures at 1280 px and 390 px in both
themes were inspected; review moved the sweep's axis title out of the tick
labels and hid alternate size ticks on phones.

## Memory hierarchy figures — 2026-11-16

The memory-hierarchy lesson's text card is replaced by three figures: a
hierarchy that reads cache sizes and medians from the recorded sweep and storage
rows from the sourced ladder, labelling each value measured or textbook; the
two-slot direct-mapped trace replayed from the tested cache model, showing block
2 evicting block 0 while slot 1 stays empty; and a row-versus-column walk of a
row-major matrix from a new tested traversal function (first 8 reads: 2 lines
by rows, 4 by columns). The simulator's cost paragraph moved into a disclosure.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 298 tests in 48 files; 34 pages; 82 browser tests.
Screenshots of all three figures at 1280 px and 390 px in both themes were
inspected; no layout fixes were needed beyond giving a labelled slot group an
explicit group role.

## Pipelining and hazards lesson — 2026-11-16

Draft of the planned page "Pipelining and hazards", the first lesson of the
"Inside the processor" chapter. A new tested model schedules a five-stage
in-order pipeline with optional forwarding, load-use bubbles and taken-branch
flushes, with its assumptions stated in its source. All six program and
forwarding combinations were traced by hand; that review found and fixed a bug
before commit, in which a branch stalled in ID kept fetching wrong-path
instructions instead of holding fetch. Tests check complete timelines, that no
two instructions occupy one stage in a cycle, and that completed instructions
visit all five stages in order. A static figure shows the load-use program
with forwarding off and on; a stepper island reveals the timeline one cycle at
a time, asks for a prediction of lost cycles, explains each cycle, and keeps the
newest column in view when the table scrolls. The attempt lab counts bubbles in
straight-line code against hidden contracts.

Same command as the previous entry. The first full run failed one browser test
whose expected sidebar chapters did not yet include "Inside the processor";
after updating it, the gate passed: zero type errors, warnings or hints;
formatting and lint; 315 tests in 51 files; 35 pages; 86 browser tests.
Screenshots at 1280 px and 390 px in both themes were inspected; review fixed a
323 px overflow from a grid item that grew to its table's width.

## Branch prediction and speculation lesson — 2026-11-16

Draft of the planned page "Branch prediction, speculation, and out-of-order
execution". A new native measurement compiles one C kernel, which sums bytes at
or above 128, three ways: `-O2` (vectorized), `-O1` (conditional move) and `-O2`
with vectorization and if-conversion off (a real branch). Each listing is a
drift-checked artifact; a fixed-seed harness, built at `-O2`, times random and
sorted copies of the same bytes in seven alternating rounds and checks every
sum. The recorded run (`sorted-random.json`) shows only the branch build
depending on order (about 6.2 ns per element random, 0.48 sorted); tests assert
that relationship and that only that listing contains the data-dependent jump.
The native verification gained build variants for this, and `--record` rewrote
no existing artifact.

Tested models cover one- and two-bit predictors (every counter state on the loop
stream, saturation, the alternating pattern) and a reorder buffer with in-order
or out-of-order issue and in-order commit; the attempt contracts were checked
with an independent Python implementation. Sources registered after reading:
Utah CS 6810 lecture notes (two-bit counters, reorder buffer and commit) and the
Spectre paper (variant 1 and countermeasures). The Spectre figure is conceptual
and contains no attack code.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 329 tests in 54 files; 36 pages; 90 browser tests.
The first build failed because the navigation title exceeded the schema's 40
characters; it was shortened. Screenshots of all five visuals at 1280 px and
390 px in both themes were inspected; no layout fixes were needed.

## SIMD lesson — 2026-11-16

Draft of the planned page "SIMD and data-level parallelism". The native lab
gained `simd.c` (an integer array add and a float sum) with checks in `main.c`,
run at `-O2` and `-O3`, and seven drift-checked artifacts: four listings
(vectorized and scalar add; the float sum at `-O3` with and without
`-fassociative-math`) and GCC's `-fopt-info-vec-optimized` reports, captured
from the subject folder so they name sources by relative path. The recorded
listings show the lesson's point exactly: `-O3` loads four floats per iteration
but adds them with scalar `addss` in source order, and only the reassociated
build uses packed `addps`. Tests check those instructions, the reports, vector
plans, and lane-wise binary32 sums; the attempt contracts were cross-checked with
Python, which caught one wrong expected value of mine before commit.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 341 tests in 57 files; 37 pages; 94 browser tests.
Screenshots at 1280 px and 390 px in both themes were inspected; review moved a
line break in the lane labels to before the plus sign.

## Multicore coherence and atomics lesson — 2026-11-16

Draft of the planned page "Multicore coherence, memory ordering, and atomics".
It takes the coherence, ordering and lost-update material out of
`hardware-software-interaction`, which keeps a link and a new concept check on
resume points. Locks, condition variables and deadlock stay with the
operating-systems subject.

Tested models cover MESI for one line and two cores (Drepper section 3.3.4
transitions, including the silent Exclusive-to-Modified write), ownership
requests for alternating writers on one line or padded, release/acquire as
one-way barriers (kernel memory-barriers documentation) applied to the
message-passing and store-buffering tests, and all 20 interleavings of two
increments. The attempt contracts and both litmus tests were cross-checked
with an independent Python implementation.

The native lab gained `atomics.c` (GCC `__atomic` builtins; the AArch64 cross
compiler has no `<stdatomic.h>` in this setup) with `atomics_main.c`, which runs
2,000 publish/consume rounds and two threads of a million atomic increments
each at `-O0` and `-O2` with `-pthread` (checked programs can now take extra
flags), and six drift-checked listings. They show release and acquire as plain
`movl` on x86-64 and `stlr`/`ldar` on AArch64, a sequentially consistent store
as `xchgl`, and the relaxed fetch-and-add as `lock addl`. AArch64 `count_hit`
calls an outline-atomics helper and is not shown. `false_sharing.c` was
recorded (seven alternating rounds, 10⁸ increments per thread, threads not
pinned): median 1.25 ns per increment with the counters 8 bytes apart and 0.23
ns 64 bytes apart; tests assert only a ratio above three.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 356 tests in 59 files; 38 pages; 98 browser tests.
The first run failed because the lesson had two concept checks and the test
expects one; the moved coherence check was dropped. Screenshots of the stepper
(initial and after four accesses) and the three figures at 1280 px and 390 px
in both themes were inspected; review added per-step values to the lost-update
trace, kept litmus outcomes on one line, and rewrote the stepper's effect
sentences.

## Hardware–software boundary figure — 2026-11-16

`hardware-software-interaction` replaces its text-card figure with a user/kernel
sequence diagram: a system call, a restartable fault and an interrupt at the
same instruction, each showing the handler, the saved resume point and the
return, with every index computed by the lesson's tested model. The ABI
paragraph now links to the calling-convention section instead of restating it.
The first exercise became an attempt lab (`pnpm lab
computer-architecture-execution/hardware-software-interaction`) with eight
hidden contract cases, including index 0 and an unrepresentable resume index;
the reference model passes them in the ordinary gate and the starter throws
until implemented.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 364 tests in 60 files; 38 pages; 98 browser tests. Screenshots at
1280 px and 390 px in both themes were inspected; review moved the handler box
so the entry and return arrows attach to the event and the resume point, and
shortened labels that clipped at 390 px.

## I/O mechanisms figures — 2026-11-16

`io-mechanisms` replaces its text-card figure with a DMA ownership stepper: the
learner chooses submit, complete, fail or reclaim events, predicts the buffer's
owner first, and sees each event in driver, device and buffer lanes, with an
early reclaim refused by the tested model. A numbered list after it gives the
same sequence without JavaScript. A polling-versus-interrupt timeline renders
`pollingDetection` and `interruptDetection` (new, tested) for one device ready
at time 10, in illustrative units. The polling paragraph now reflects what
OSTEP chapter 36 says about interrupt floods, two-phase waiting and coalescing
(chapter text read for this change). The first exercise became an attempt lab
with nine contract cases, cross-checked in Python. Design Circular Queue is
linked; the NeetCode data lists it in no tracked list.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 378 tests in 61 files; 38 pages; 100 browser tests, including a
keyboard test of the stepper. The first run failed the formatting check after a
late class rename. Screenshots of both visuals at 1280 px and 390 px in both
themes, and of the stepper after four events, were inspected; review gave
interrupts their own marker instead of the polling check dot.

## Architecture and performance revision — 2026-11-16

`architecture-and-performance` no longer repeats chapter 4: the pipeline,
hazard, speculation, SIMD and false-sharing sections and the pipeline-schedule
table are replaced by a table mapping each mechanism (with links to its lesson)
to the CPU-time term it mainly changes. Two figures were added: the worked
CPU-time comparison as a table with bars, every value and the caption's
percentages computed by `cpuSeconds`, and a strip plot of all twelve locality
observations, read from `measurement.json` with a table equivalent. The prose
no longer hand-copies timings. Two interview questions that duplicated other
lessons were replaced, and the first exercise became an attempt lab with nine
contract cases.

The locality measurement was re-recorded on an idle machine (`--record-measurements
--only architecture-and-performance`), which now stores `lscpu --caches`. The
16 MiB matrix is smaller than the 24 MiB L3 it reports, so the lesson no longer
implies the column walk reaches DRAM; it names L1/L2 and TLB misses as an
untested hypothesis, since no counters were collected. A new test asserts the
recorded relationship the prose states: every column-order run slower than
every row-order run. The recorder's JSON needed Prettier before the gate passed.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 388 tests in 62 files; 38 pages; 100 browser tests.
Screenshots of both figures at 1280 px and 390 px in both themes were
inspected; review compacted the CPU-time table, which scrolled sideways at
390 px.

## Measuring performance lesson — 2026-11-16

Draft of the planned page "Measuring performance with benchmarks and hardware
counters", the last planned page in this subject. It takes the benchmark
checklist from `architecture-and-performance`, which now links to it.

`timing.c` (new, in the native lab's measurements) sums one 4 MiB array sixty
times, alternating runs after a 64 MiB eviction sweep with runs that find the
array just read, and checks every sum. Recorded on an idle machine: warm median
0.240 ns per element, cold 0.294, with overlapping ranges; tests assert the
relationships the prose states (medians ordered, ranges overlapping, each
series' slowest run over 1.5 times its fastest, the pairing share strictly
between one half and one). The figure renders the runs, p10–p90 bands and
medians from the JSON.

The roofline chart uses an illustrative machine (100 GFLOP/s, 50 GB/s), labelled
as such, with three float kernels at exact intensities. Counters are taught with
one labelled illustrative IPC calculation and no counter output: `perf` is not
installed here (`which perf` found nothing). `perf-counters.sh` is for the owner
to run on native Linux; only its missing-`perf` exit is tested, with an empty
search path. Its `perf stat` options (`-e`, `-r`, `-o`, `--append`) were checked
against the manual page. Sources registered after reading: the perf-stat(1)
page on man7.org and the Roofline technical report (UCB/EECS-2008-134); the old
perf wiki now redirects elsewhere and is not cited. Find Median from Data Stream
is linked; NeetCode's data marks it Blind 75 and NeetCode 150.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 405 tests in 64 files; 39 pages; 102 browser tests.
Screenshots of the three figures at 1280 px and 390 px in both themes were
inspected; review moved the roofline's line labels into a key and compacted its
table, which collided and overflowed at 390 px.

## Subject records and ArchitectureFlow retirement — 2026-11-16

No lesson uses `ArchitectureFlow` any more, so the component was deleted. The
subject overview gained objectives for multicore and measurement and now says
the `perf stat` experiment is owner-run with no recorded output. The audit
document has a correction to its 2026-11-13 follow-through note, and
`IMPLEMENTATION.md` ticks the browser-test item for the scaffolding pages (the
catalog tests cover them in every gate run) and the planned-page drafting
item, adding an open item for owner review.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 405 tests in 64 files; 39 pages; 102 browser tests.
The native drift check, run on its own afterwards, reported all 28 artifacts
unchanged and 8 checked programs passing.

## I/O lab contract fix — 2026-11-16

Two of the I/O attempt lab's nine contract cases expected only "throws an
Error", which the unimplemented starter also satisfied. The contract now
requires the error message to name the refused event and the request's phase,
as the reference model's messages already do. `pnpm lab
computer-architecture-execution/io-mechanisms` now fails all nine cases before
an attempt (it failed seven), and the reference passes them.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 405 tests in 64 files; 39 pages; 102 browser tests.

## Local toolchain setup scripts — 2026-11-17

The compiler and browser libraries used for the architecture work were no
longer under `/tmp`. GCC 15.2 was rebuilt with the existing
`native/setup-gcc-ubuntu.sh /tmp/anvaya-cc`. Two setups that had only been
described in this record are now scripts that extract Ubuntu 26.04 packages
without root: `scripts/setup-browser-deps.sh` (libnspr4, libnss3, ALSA for
Playwright's Chromium) and `native/setup-gcc-arm64-ubuntu.sh` (the aarch64
cross-compiler for `-S` listings). Both compilers report
`(Ubuntu 15.2.0-16ubuntu1) 15.2.0`, matching `toolchain.json`, and `ldd` finds
every Chromium library with the extracted folder on `LD_LIBRARY_PATH`.

```sh
PLAYWRIGHT_PORT=4371 \
  LD_LIBRARY_PATH=/tmp/anvaya-browser-deps/usr/lib/x86_64-linux-gnu \
  ANVAYA_CC=/tmp/anvaya-cc/compiler ANVAYA_CC_ARM64=/tmp/anvaya-cc-arm64/compiler \
  pnpm verify
```

Baseline on unchanged content: zero type errors, warnings or hints; formatting
and lint passed; 405 tests in 64 files; 39 pages; 102 browser tests. The native
drift check, run on its own, reported all 28 artifacts unchanged (ARM64
included), 8 checked programs passing and 5 measurements validated.

## Subject standard and ADR 0009 — 2026-11-17

`docs/SUBJECT_STANDARD.md` writes down the bar set by Computer Architecture &
Execution as 56 numbered properties in six groups (curriculum, lesson anatomy,
visuals, evidence, practice, process), each naming what checks it. The
properties were taken from the subject's lessons and labs, the 2026-11-13 audit
and its correction, this record's architecture entries and the fix commits of
PR #9 (for example: reveal answers only after the attempt, keep answers out of
figures, number labs consecutively, and require a specific error in refusal
contracts). The promotion checklist moved from `LEARNING_STANDARDS.md` into
the standard, and that file was removed; the README, the review playbook and
`AGENTS.md` now link the standard, and the dated audit's link points to the
file at the audited commit. ADR 0009 records the decision. Nothing in this
change is enforced yet; the report and browser checks it names arrive in
later changes.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 405 tests in 64 files; 39 pages; 102 browser tests.

## Subject report — 2026-11-17

`pnpm subject:report <subject>[/<lesson>] [--json]` (`scripts/subject-report.ts`,
run by Node's built-in type stripping) inventories a subject against the
standard's IDs: chapters and planned topics, duplicate planned titles across
paths, lessons missing from any path, and for each lesson its minutes,
objectives, interview questions, sources, predict prompts and whether the next
block gates the answer, check-after disclosures, the tested model disclosure,
LabCard numbering and commands, ConceptChecks, recap bullets, imported figures
and whether they read from `labs/`, whether each verified output's lines appear
in a lab test, lab files, hidden contract cases and bare `toThrow()` calls, and
linked problems. It is advisory and never fails the gate. `yaml` 2.9.1, already
used by Astro, became a direct development dependency.

Ten unit tests cover a lesson that meets the standard (no flags), an answer
given in prose after a prompt, "predictor" not counting as a prompt, missing
frontmatter, contract counting, the minute thresholds, numbering, missing labs
and unasserted outputs, and a temporary repository with an unlisted lesson and
a planned title duplicated across subjects.

On the current content it agrees with the hand survey made while planning:
13 of 19 architecture lessons are above 30 minutes and three above 45; the
three lab folders that differ from their slugs; `measuring-performance` has no
lab README; `AmdahlBars`, `InstructionFields` and `CachePlacement` import no
lab model; `memory-hierarchy-and-caches` has two contract cases. On the outline
subjects it reports "Replication and partitioning" planned under both databases
and distributed systems. Its signals are prompts for an audit, not findings:
for example `MeasureWorkflow` and `SpectreSteps` are concept figures with no
values to compute.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 415 tests in 65 files; 39 pages; 102 browser tests.

## Per-lesson browser checks for every lesson — 2026-11-17

The per-lesson checks that `tests/e2e/architecture.spec.ts` ran over a
hard-coded list of 19 slugs now live in `tests/e2e/lessons.spec.ts`, which
finds every `.mdx` file under `src/content/lessons`. For each lesson, in both
projects, it checks a visible `.diagram-frame`, no horizontal overflow and an
axe scan (WCAG 2.2 AA tags) in light and dark themes, that the "Inspect the
tested model" disclosure opens by keyboard and shows code, and that there is
exactly one concept check (new) whose correct answer is accepted by keyboard.
With JavaScript disabled, it checks every lesson's figure, recap, overflow and
disclosure. `dsa/arrays` and `dsa/hash-maps` are excluded as known exceptions
to the standard. The subject spec keeps its twelve widget keyboard tests; its
unasserted `cpu-registers-and-instructions` screenshot was dropped in favour
of `pnpm shots`. A new subject's lessons are now covered without editing a
test list.

Same command as the previous entry, with this change and the screenshot script
of the next entry in the tree: zero type errors, warnings or hints; formatting
and lint passed; 415 tests in 65 files; 39 pages; 104 browser tests (the two
new ones confirm the spec found its lessons).

## Screenshot review script — 2026-11-17

`pnpm shots <subject>/<lesson> [--select css] [--port n]` replaces the
uncommitted scratchpad script used during the architecture work. Against the
built site served by `astro preview`, it captures each `.diagram-frame` and
each hydrated widget at 1280 px and 390 px in light and dark themes (theme set
through `anvaya:theme:v1`, reduced motion, fonts loaded, the sticky header made
static), plus the whole page at 390 px without JavaScript, and writes
`report.json` with page overflow, up to five elements wider than the viewport
outside scroll regions, and console errors. Output goes to the ignored
`screenshots/` folder, and the command exits non-zero when the report finds a
problem.

Run on `computer-architecture-execution/cache-organization`: two captures per
width and theme (the placement figure and the cache explorer), zero overflow,
no errors; the 1280 px light placement figure and the 390 px dark explorer were
opened and read correctly. The first run failed because `astro-island` uses
`display: contents` and has no box; the script now captures the island's first
child. Gate results are in the previous entry, which ran with this script in
the tree.

## Lab and lesson templates in the attempt pattern — 2026-11-17

`templates/lab/` now produces the architecture lab pattern instead of a
`solution.ts` lab with visible cases: a README titled "Independent practice",
`contracts(solve)` with five hidden "unseen case N" contracts including a
refusal that expects `RangeError`, a starter that throws
`Implement your attempt`, `exercises.attempt.test.ts`, a `practice.test.ts`
that runs the contracts against the reference, and `example.ts` with an
`*Example()` output asserted by `example.test.ts`. `templates/lesson.mdx`
follows the standard's anatomy (hook with the analogy's limit, figure,
predict and check-after disclosure, worked example, tested model disclosure,
`## Practice` with card `01 /`, a three-option concept check, recap). `pnpm
new:lesson` always creates the lab (`--lab` is no longer needed) and its next
steps name the report, the failing attempt, the gate and the screenshots. The
placeholder lint now checks every lab `.ts`, `.c`, `.sh` and `.mjs` file except
`starter.ts`; the existing labs pass it.

Scaffolding `computer-architecture-execution/zz-scaffold-check` (then deleted):
the placeholder lint reported 37 markers; `pnpm lab` failed all 5 contracts;
the reference passed its 7 tests; the tools type check passed.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 415 tests in 65 files; 39 pages; 104 browser tests.
Prettier then turned the template's two-line MDX comment into emphasis; it is
now two one-line comments, and the format check passed again. Templates are not
part of the build.

## Guidance aligned with the subject standard — 2026-11-17

`AGENTS.md`, the playbooks, the authoring guide, the design system, the README
and `IMPLEMENTATION.md` now agree with the standard. New
`docs/playbooks/verify-change.md` holds the environment setup, the gate
command, the screenshot review and its recurring problems from PR #9, the test
lists that still need hand updates, the verification entry's structure and the
commit conventions. `add-lesson.md` names the architecture lessons as
references, requires a lab and builds it first, and replaces "link 3–6
problems" with linking only genuine ones. `add-interactive.md` points figures
and widgets at tested lab models instead of `src/lib/`. `add-problem.md` adds
the bank metadata and paid-only checks used in PR #9; `add-source.md` requires
opening every cited page; `add-subject-or-path.md` plans a curriculum through a
proposal before drafting; `review-content.md` starts from the report and the
standard. The authoring guide gains the `c` and `text` languages, LabCard
numbering, the lab layout and the new commands. ADR 0008's status is accepted,
as PR #9 merged it, and `IMPLEMENTATION.md` no longer describes those drafts as
unpushed. A search for `--lab`, "3–6 practice", "solution.ts",
`LEARNING_STANDARDS` and the old `lint && test && build` gate in the guidance
found nothing left.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 415 tests in 65 files; 39 pages; 104 browser tests.

## audit-subject skill — 2026-11-17

`.claude/skills/audit-subject/` scores a subject, chapter or lesson against the
standard: inventory from `pnpm subject:report`, full reading of the scope,
pass/partial/fail/n/a per ID with file:line evidence (`rubric.md`), P0–P3
priorities, a curriculum-only mode for subjects without lessons, a "standard
feedback" section for properties that seem wrong, and the document structure
in `audit-template.md`, modelled on the 2026-11-13 architecture audit.
`AGENTS.md` gains a skills table so other agents can follow the same files.
The skill is exercised by the audits recorded later on this branch.

Same command as the previous entry, with only this skill in `.claude/skills/`:
zero type errors, warnings or hints; formatting and lint passed; 415 tests in
65 files; 39 pages; 104 browser tests.

## draft-lesson skill — 2026-11-17

`.claude/skills/draft-lesson/` drafts one lesson in the order the architecture
work settled on (scaffold, lab and its cross-check, native evidence, figures
from the model, prose, sources and genuine problems, neighbours), then runs a
pre-commit self-review (`checklist.md`) that turns the PR #9 fix commits into
checks, verifies and records with `verify-change.md`, commits the lesson alone
and reports verified facts separately from items for the owner. It drives
`add-lesson.md` rather than restating it.

Same command as the previous entry, with the audit and draft skills in the
tree: zero type errors, warnings or hints; formatting and lint passed; 415
tests in 65 files; 39 pages; 104 browser tests.

## enhance-lesson skill — 2026-11-17

`.claude/skills/enhance-lesson/` makes small changes to one lesson while the
owner studies it: restate the request, read the lesson with its lab, tests,
components and history, pick the single teaching home or propose a split, then
apply a recipe (`recipes.md`) that lists everything that moves together for a
point, figure, worked example, lab case, practice task, problem, interview
question or source, and for bringing a legacy lesson up to the standard
(including removing it from the browser spec's exception list).

Same command as the previous entry, with the audit, draft and enhance skills in
the tree: zero type errors, warnings or hints; formatting and lint passed; 415
tests in 65 files; 39 pages; 104 browser tests.

## create-subject skill — 2026-11-17

`.claude/skills/create-subject/` plans and builds a subject in five phases:
intake (`intake.md`, three batches of questions on goals, level, roles,
depth, toolchains, hardware, exclusions, sources, time and checkpoints, each
tied to the outline decision it drives) with no repository changes; survey and
research; a proposal in `docs/proposals/<subject>.md` from
`outline-template.md`, committed on its own, then a stop for approval; one
planning change to the path and subject YAML; and draft-lesson for each page
with a checkpoint after every lesson and audit-subject after every chapter.
The skills table in `AGENTS.md` now lists all four, and `IMPLEMENTATION.md`
ticks the skills item.

Same command as the previous entry, with all four skills in the tree: zero
type errors, warnings or hints; formatting and lint passed; 415 tests in 65
files; 39 pages; 104 browser tests.

## Operating Systems & Runtime Internals outline audit — 2026-11-17

First run of the audit-subject skill in its curriculum-only mode:
`docs/reviews/operating-systems-runtime-internals-audit-2026-11-17.md` scores C1–C8 and feasibility for the
subject's outline at `6d48b46` (P0 0, P1 2, P2 3, P3 1). Its inventory came from
`pnpm subject:report operating-systems-runtime-internals`; tool availability was checked with `command -v`
and `apt-cache policy`. Candidate sources it names were not opened and are
marked as unverified suggestions; the only external pages fetched during these
audits were the Google SRE books index and two chapter URLs (HTTP 200), which
show the registered `google-sre-books` prefix cannot match chapter citations.
No content changed.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 415 tests in 65 files; 39 pages; 104 browser tests.

## Computer Networking outline audit — 2026-11-17

First run of the audit-subject skill in its curriculum-only mode:
`docs/reviews/computer-networking-audit-2026-11-17.md` scores C1–C8 and feasibility for the
subject's outline at `6d48b46` (P0 0, P1 2, P2 3, P3 1). Its inventory came from
`pnpm subject:report computer-networking`; tool availability was checked with `command -v`
and `apt-cache policy`. Candidate sources it names were not opened and are
marked as unverified suggestions; the only external pages fetched during these
audits were the Google SRE books index and two chapter URLs (HTTP 200), which
show the registered `google-sre-books` prefix cannot match chapter citations.
No content changed.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 415 tests in 65 files; 39 pages; 104 browser tests.

## Databases & Storage Systems outline audit — 2026-11-17

First run of the audit-subject skill in its curriculum-only mode:
`docs/reviews/databases-storage-systems-audit-2026-11-17.md` scores C1–C8 and feasibility for the
subject's outline at `6d48b46` (P0 0, P1 2, P2 3, P3 1). Its inventory came from
`pnpm subject:report databases-storage-systems`; tool availability was checked with `command -v`
and `apt-cache policy`. Candidate sources it names were not opened and are
marked as unverified suggestions; the only external pages fetched during these
audits were the Google SRE books index and two chapter URLs (HTTP 200), which
show the registered `google-sre-books` prefix cannot match chapter citations.
No content changed.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 415 tests in 65 files; 39 pages; 104 browser tests.

## Software Engineering & Architecture outline audit — 2026-11-17

First run of the audit-subject skill in its curriculum-only mode:
`docs/reviews/software-engineering-architecture-audit-2026-11-17.md` scores C1–C8 and feasibility for the
subject's outline at `6d48b46` (P0 0, P1 3, P2 2, P3 1). Its inventory came from
`pnpm subject:report software-engineering-architecture`; tool availability was checked with `command -v`
and `apt-cache policy`. Candidate sources it names were not opened and are
marked as unverified suggestions; the only external pages fetched during these
audits were the Google SRE books index and two chapter URLs (HTTP 200), which
show the registered `google-sre-books` prefix cannot match chapter citations.
No content changed.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 415 tests in 65 files; 39 pages; 104 browser tests.

## Distributed Systems outline audit — 2026-11-17

First run of the audit-subject skill in its curriculum-only mode:
`docs/reviews/distributed-systems-audit-2026-11-17.md` scores C1–C8 and feasibility for the
subject's outline at `6d48b46` (P0 0, P1 2, P2 3, P3 1). Its inventory came from
`pnpm subject:report distributed-systems`; tool availability was checked with `command -v`
and `apt-cache policy`. Candidate sources it names were not opened and are
marked as unverified suggestions; the only external pages fetched during these
audits were the Google SRE books index and two chapter URLs (HTTP 200), which
show the registered `google-sre-books` prefix cannot match chapter citations.
No content changed.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 415 tests in 65 files; 39 pages; 104 browser tests.

## Security, Performance & Reliability outline audit — 2026-11-17

First run of the audit-subject skill in its curriculum-only mode:
`docs/reviews/security-performance-reliability-audit-2026-11-17.md` scores C1–C8 and feasibility for the
subject's outline at `6d48b46` (P0 0, P1 3, P2 2, P3 1). Its inventory came from
`pnpm subject:report security-performance-reliability`; tool availability was checked with `command -v`
and `apt-cache policy`. Candidate sources it names were not opened and are
marked as unverified suggestions; the only external pages fetched during these
audits were the Google SRE books index and two chapter URLs (HTTP 200), which
show the registered `google-sre-books` prefix cannot match chapter citations.
No content changed.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 415 tests in 65 files; 39 pages; 104 browser tests.

## create-subject dry run: Operating Systems & Runtime Internals — 2026-11-17

The create-subject skill's first run, stopped after Phase 3 as requested:
three intake batches and a summary read-back with the owner (who chose three
full runtime case studies over the agent's two-deep, one-light suggestion, and
dropped Python), then `docs/proposals/operating-systems-runtime-internals.md`:
38 pages in 10 chapters (965 minutes), a coverage map, two running threads, a
toolchain and evidence plan, a duplication table, decisions for the owner and
risks. No path, subject or lesson file changed. The proposal resolves the
outline audit's findings: broad titles split, the architecture boundary
stated, containers and signals added.

Thirty-three candidate source pages were fetched and returned HTTP 200 with the
expected titles (OSTEP chapters, man7 pages, kernel cgroup-v2, EEVDF and memory
concepts, Node.js, libuv, V8, Oracle GC tuning and JVM specification, JEPs 439
and 444, `jcmd`, Go GC guide, memory model, runtime package and `proc.go`'s
scheduler comment, Brendan Gregg's USE method and flame graphs, Python free
threading). They were not read in depth per claim; the proposal says so. Tool
availability was checked: `strace`, OpenJDK 21 and Go 1.26/1.24 are available
as Ubuntu packages to extract; `perf` is not; Docker's daemon answers.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 415 tests in 65 files; 39 pages; 104 browser tests.

## Computer Architecture & Execution audit against the standard — 2026-11-17

The audit-subject skill's full mode on the reference subject:
`docs/reviews/computer-architecture-execution-audit-2026-11-17.md` scores all
56 properties (41 pass, 14 partial, 1 fail) and lists 13 findings (P0 0, P1 1,
P2 6, P3 6) and four items of standard feedback for the owner. All 53 report
flags were read at their lines. Three were false signals (two prose uses of
"predict", and concept figures with nothing to compute). The report also
missed five answer reveals that sit after a widget, which the audit found by
reading. `pnpm shots` ran on all 19 lessons: 251 captures, no overflow or
console errors; the four opened images found one label collision in the DRAM
sweep at 390 px. Counts in the audit were taken from `pnpm subject:report
--json`, after correcting three hand-written totals in the first draft
(minutes, figures and verified outputs). No content changed.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 415 tests in 65 files; 39 pages; 104 browser tests.

## Standard adjusted after the architecture audit — 2026-11-17

The owner decided the audit's standard feedback. C4 keeps 15–30 minutes as the
target, accepts 31–45 for a page that is still one mechanism, and requires a
split above 45; `pnpm subject:report` now reports 31–45 as information rather
than a warning (its test was updated), and the playbook, authoring guide and
skills say the same. L9 accepts wording other than "The tests check" that says
what the tests assert. P1 records the three existing architecture lab folders
as known exceptions. L10 is unchanged: making `LabCard`'s `command` optional,
as the owner chose, is left for a follow-up component change with its own
browser test. The audit gained a dated "Owner decisions" section; its findings
were not rewritten.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 415 tests in 65 files; 39 pages; 104 browser tests.

## Review fixes for the subject standard tooling — 2026-11-19

Fixes from a code review of this branch:

- **`pnpm shots`:** the preview now starts with `--ignore-lock`, like
  `playwright.config.ts`. Before this fix, Astro 7 ran it as a background
  server that outlived the script, and any later run on another port failed
  with "Preview did not start". The script now also stops the preview on
  Ctrl-C, and refuses to start when something already serves the port.
- **`pnpm subject:report`:** an unknown lesson or chapter is now an error
  instead of an empty report. A new chapter scope, `<subject>#<section-id>`,
  serves audit-subject's chapter audits. Lesson and chapter reports no longer
  carry subject-wide flags. Parsing fixes:
  - A lab card after a prompt now counts as a gate.
  - Output escapes are resolved in one pass.
  - Attributes containing `>` are read correctly.
  - `verified={false}` is not counted as verified.
  - Duplicate planned titles keep their parentheses.
- **Skills and standard:** audit-subject redirects JSON with `pnpm -s`.
  enhance-lesson follows C4 (split above 45 minutes). L8 again requires
  complexity and cost claims to name their assumptions, which was dropped with
  `LEARNING_STANDARDS.md`. V7 is marked manual, since the report has no V7
  check.
- **Setup scripts:** all three resolve their folder to an absolute path, so a
  relative argument works.
- **Browser and unit tests:** the no-JavaScript browser check runs once per
  lesson instead of in one loop. The unit test's temporary repository is
  created in `beforeAll`.

On the current content the subject report is unchanged: 53 flags for
Computer Architecture & Execution. Five new unit tests cover the parsing
fixes, the chapter scope and the unknown-target errors. With a dummy local
package, both browser and ARM64 setup scripts now work with a relative folder,
and all three setup scripts recreated the toolchain used below. `pnpm shots`
on `cache-organization` ran twice, on ports 4361 and 4362, and once
interrupted; no preview process was left afterwards.

`PLAYWRIGHT_PORT=4371`, `LD_LIBRARY_PATH`, `ANVAYA_CC` and `ANVAYA_CC_ARM64`
set, then `pnpm verify`: zero type errors, warnings or hints; formatting and
lint passed; 420 tests in 65 files; 39 pages; 140 browser tests (38 are the
per-lesson no-JavaScript checks that replace the two looping tests). The
native drift check, run on its own, reported all 28 artifacts unchanged.

## Program execution: answers after the attempt — 2026-11-17

Fixes finding F1 of the 2026-11-17 architecture audit with the enhance-lesson
skill. The datapath stepper's no-JavaScript trace table and its explanation now sit in a "Check after stepping" disclosure, and the accumulator program's branch timeline and run explanation in a "Check after predicting" one; the static and dynamic instruction count definitions stay visible. Beyond what this entry names, no explanation, figure,
lab or test value changed; the material moved behind the attempt (standard L6).

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 415 tests in 65 files; 39 pages; 104 browser tests.

## CPU, registers and instructions: answers after the attempt — 2026-11-17

Fixes finding F1 of the 2026-11-17 architecture audit with the enhance-lesson
skill. The "Predict" about adding one to a register holding an address no longer answers itself; the answer moved into a "Check after predicting" disclosure. Beyond what this entry names, no explanation, figure,
lab or test value changed; the material moved behind the attempt (standard L6).

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 415 tests in 65 files; 39 pages; 104 browser tests.

## Text encodings and memory layout: answers after the attempt — 2026-11-17

Fixes finding F1 of the 2026-11-17 architecture audit with the enhance-lesson
skill. The struct-layout answer (24 bytes declared, 16 sorted) and the real ABI's output now follow the explorer in a "Check after predicting" disclosure; the reordering trade-offs stay visible. Beyond what this entry names, no explanation, figure,
lab or test value changed; the material moved behind the attempt (standard L6).

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 415 tests in 65 files; 39 pages; 104 browser tests.

## Reading assembly: answers after the attempt — 2026-11-17

Fixes finding F1 of the 2026-11-17 architecture audit with the enhance-lesson
skill. The -O2 loop's iteration table, which answered how often jne jumps back, is now the stepper's no-JavaScript equivalent inside a "Check after stepping" disclosure. Beyond what this entry names, no explanation, figure,
lab or test value changed; the material moved behind the attempt (standard L6).

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 415 tests in 65 files; 39 pages; 104 browser tests.

## Stack and heap: answers after the attempt — 2026-11-17

Fixes finding F1 of the 2026-11-17 architecture audit with the enhance-lesson
skill. The call-stack event table and the lifetime explanation after the stepper are now in a "Check after stepping" disclosure. Beyond what this entry names, no explanation, figure,
lab or test value changed; the material moved behind the attempt (standard L6).

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 415 tests in 65 files; 39 pages; 104 browser tests.

## Cache organization: answers after the attempt — 2026-11-17

Fixes finding F1 of the 2026-11-17 architecture audit with the enhance-lesson
skill. The 2-way hit/miss trace after the cache explorer is now in a "Check after stepping" disclosure. Beyond what this entry names, no explanation, figure,
lab or test value changed; the material moved behind the attempt (standard L6).

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 415 tests in 65 files; 39 pages; 104 browser tests.

## Pipelining and hazards: answers after the attempt — 2026-11-17

Fixes finding F1 of the 2026-11-17 architecture audit with the enhance-lesson
skill. The reordered program's cycle count after the stepper is in a "Check after stepping" disclosure, and the following sentence about compiler scheduling no longer depends on it. Beyond what this entry names, no explanation, figure,
lab or test value changed; the material moved behind the attempt (standard L6).

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 415 tests in 65 files; 39 pages; 104 browser tests.

## Multicore coherence and atomics: answers after the attempt — 2026-11-17

Fixes finding F1 of the 2026-11-17 architecture audit with the enhance-lesson
skill. The MESI transitions table and which accesses need ownership requests now sit in a "Check after stepping" disclosure after the stepper. The per-lesson browser check now requires the first visible figure, since this lesson's first figure moved into a disclosure. Beyond what this entry names, no explanation, figure,
lab or test value changed; the material moved behind the attempt (standard L6).

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 415 tests in 65 files; 39 pages; 104 browser tests.

## I/O mechanisms: answers after the attempt — 2026-11-17

Fixes finding F1 of the 2026-11-17 architecture audit with the enhance-lesson
skill. The four-step DMA ownership sequence after the stepper is now in a "Check after stepping" disclosure; the visibility and coherence caveats stay visible. Beyond what this entry names, no explanation, figure,
lab or test value changed; the material moved behind the attempt (standard L6).

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 415 tests in 65 files; 39 pages; 104 browser tests.

## Optional LabCard command — 2026-11-25

Audit finding F4 and owner decision S2: `LabCard`'s `command` is optional, and
a card without one renders no "Run locally" footer. The four paper tasks the
audit named (hardware-software interaction 02, I/O mechanisms 02, DRAM 02,
architecture and performance 03) no longer show a reference-test command.
Architecture and performance 02 keeps its command: it is a calculation against
the tested model, which the audit did not flag. The subject report reads a
missing command as empty and words the card-01 warning for that case.

`pnpm verify` without the toolchain variables: zero type errors, warnings or
hints; formatting and lint passed; 421 tests passed and 1 skipped in 65 files
(the native drift check, which needs `ANVAYA_CC`); 39 pages; 142 browser tests,
including the new paper-task card check on desktop and mobile. Two new unit
tests cover a command-less card and a command-less first card.

## Compilation and execution: predict before practice — 2026-11-25

Fixes finding F3 of the 2026-11-17 architecture audit with the enhance-lesson
skill (standard L5). Before the relocation figure, the learner now predicts which two addresses the linker needs to patch the call to `sum_to`; the answer (the symbol's address and the patched bytes' address, because the call stores a distance) is in a "Check after predicting" disclosure. It restates what the next section and `relocation.test.ts` already establish. Beyond what this entry names, no explanation, figure,
lab or test value changed. `pnpm subject:report` no longer raises L5 for the
lesson and raises no new flag.

`pnpm verify` without the toolchain variables, run once on all five F3 lessons
together: zero type errors, warnings or hints; formatting and lint passed; 421
tests passed and 1 skipped in 65 files (the native drift check, which needs
`ANVAYA_CC`); 39 pages; 142 browser tests. No figure changed, so no
screenshots were taken.

## DRAM, SSDs and disks: predict before practice — 2026-11-25

Fixes finding F3 of the 2026-11-17 architecture audit with the enhance-lesson
skill (standard L5). Before the working-set sweep, the learner now predicts where the time per load steps up, from the recorded 48 KiB L1d, 3 MiB L2 and 24 MiB L3 (`sweep.json`) over the sweep's 4 KiB–256 MiB range. The disclosure gives the capacities and the early last step the figure notes already explain. Beyond what this entry names, no explanation, figure,
lab or test value changed. `pnpm subject:report` no longer raises L5 for the
lesson and raises no new flag.

`pnpm verify` without the toolchain variables, run once on all five F3 lessons
together: zero type errors, warnings or hints; formatting and lint passed; 421
tests passed and 1 skipped in 65 files (the native drift check, which needs
`ANVAYA_CC`); 39 pages; 142 browser tests. No figure changed, so no
screenshots were taken.

## Hardware-software interaction: predict before practice — 2026-11-25

Fixes finding F3 of the 2026-11-17 architecture audit with the enhance-lesson
skill (standard L5). The resume indices for a syscall, a restartable fault and an interrupt at index 12 were stated before the model; the learner now predicts them, and the existing sentences moved into a "Check after predicting" disclosure. The model's verified output prints the same three. Beyond what this entry names, no explanation, figure,
lab or test value changed. `pnpm subject:report` no longer raises L5 for the
lesson and raises no new flag.

`pnpm verify` without the toolchain variables, run once on all five F3 lessons
together: zero type errors, warnings or hints; formatting and lint passed; 421
tests passed and 1 skipped in 65 files (the native drift check, which needs
`ANVAYA_CC`); 39 pages; 142 browser tests. No figure changed, so no
screenshots were taken.

## Architecture and performance: predict before practice — 2026-11-25

Fixes finding F3 of the 2026-11-17 architecture audit with the enhance-lesson
skill (standard L5). Before the locality strip, the learner now predicts which loop order is faster and whether the times overlap. The disclosure says row order, with no overlap in this recording, which `example.test.ts` asserts (every column-order sum slower than every row-order sum). Beyond what this entry names, no explanation, figure,
lab or test value changed. `pnpm subject:report` no longer raises L5 for the
lesson and raises no new flag.

`pnpm verify` without the toolchain variables, run once on all five F3 lessons
together: zero type errors, warnings or hints; formatting and lint passed; 421
tests passed and 1 skipped in 65 files (the native drift check, which needs
`ANVAYA_CC`); 39 pages; 142 browser tests. No figure changed, so no
screenshots were taken.

## Measuring performance: predict before practice — 2026-11-25

Fixes finding F3 of the 2026-11-17 architecture audit with the enhance-lesson
skill (standard L5). Before the timing distribution, the learner now predicts whether every cold run is slower than every warm run. The disclosure says the ranges overlap because the cold penalty is smaller than the run-to-run spread; `stats.test.ts` now also asserts that the median gap is smaller than either series' range (0.054 against about 0.18 ns per element). Beyond what this entry names, no explanation, figure,
lab or test value changed. `pnpm subject:report` no longer raises L5 for the
lesson and raises no new flag.

`pnpm verify` without the toolchain variables, run once on all five F3 lessons
together: zero type errors, warnings or hints; formatting and lint passed; 421
tests passed and 1 skipped in 65 files (the native drift check, which needs
`ANVAYA_CC`); 39 pages; 142 browser tests. No figure changed, so no
screenshots were taken.

## Memory hierarchy: a hidden cache contract — 2026-11-25

Fixes finding F5 of the 2026-11-17 architecture audit for this lesson with the
enhance-lesson skill (standard P2, P5). The attempt lab's contract grows from
two cases to seven: the two existing streams, a line boundary (addresses 15 and
16, 31 and 32), an empty stream, a conflict in slot 0 while slot 1 keeps its
line, and two refusals that expect a `RangeError` (a negative address after a
valid one; a fractional address and 2⁵³). The practice card now states the
contract, including the refusal, and names the kinds of hidden case without
their inputs; the learner traces a new stream, 32, 36, 0, 48, 32, by hand. Its
reveal is now a "Check after attempting" disclosure (the summary read "Check
the reasoning after attempting", which the subject report did not count) and
explains that trace and the 4×4 matrix addresses it already gave. Two new model
tests assert the trace's blocks, slots and results, and the matrix addresses
and line counts.

Cross-check: a separate Python implementation of a cold two-slot, 16-byte
direct-mapped cache, written from the definition, gives every contract value and
the practice trace, refuses the three invalid addresses, and reproduces the
lesson's displayed trace (miss hit hit hit miss miss); each value was also
traced by hand. `pnpm vitest run
labs/computer-architecture-execution/memory-hierarchy-and-caches/` passes 15
tests in 3 files, and `pnpm lab
computer-architecture-execution/memory-hierarchy-and-caches` fails all 7 cases
against the starter (the refusal cases because the starter's `Error` is not a
`RangeError`). `pnpm subject:report` now counts 7 cases and one check-after
reveal and no longer raises P2 for the lesson. Its other flags belong to later
findings (C4, L3, L9, L10), and its L6 flag is the audit's known false signal
at "…to predict whole-program time".

The gate's toolchain was rebuilt in this container, which runs Ubuntu 24.04,
with the scripts from verify-change.md, unmodified. `APT_CONFIG` pointed
`apt-get download` at private package lists: noble for
`scripts/setup-browser-deps.sh`, and Ubuntu 26.04 (`resolute`), which has
`gcc-15 15.2.0-16ubuntu1`, for both GCC setup scripts. Both compilers report
`(Ubuntu 15.2.0-16ubuntu1) 15.2.0`. `toolchain.json` also records binutils 2.46,
the system binutils where the artifacts were recorded, while this container's
is 2.42, so the runner would have reported every x86-64 comparison as
skipped. Binutils 2.46 from the same archive was therefore extracted into
`/tmp/anvaya-binutils` and put first on `PATH`: GCC then assembles and links
with it (`-print-prog-name`, `-Wl,-v`), and the runner's `objdump` and `nm`
report 2.46. The native runner on its own found all 28 artifacts the same,
checked 8 programs and validated 5 measurements, and the unchanged branch
passed the full gate (422 tests in 65 files, none skipped; 39 pages; 142
browser tests).

`PLAYWRIGHT_PORT=4371`, `LD_LIBRARY_PATH`, `ANVAYA_CC`, `ANVAYA_CC_ARM64` and
binutils 2.46 on `PATH`, then `pnpm verify`: zero type errors, warnings or
hints; formatting and lint passed; 429 tests in 65 files, none skipped,
including the native drift check; 39 pages; 142 browser tests. No figure
changed, so no screenshots were taken.

## Program execution: a hidden instruction-count contract — 2026-11-25

Fixes finding F5 of the 2026-11-17 architecture audit for this lesson with the
enhance-lesson skill (standard P2, P5). The attempt lab's contract grows from
four cases to eight: the existing 3, 7, 19 and 0, both ends of the byte range
(1, where the branch is never taken, and 255), and refusals that expect a
`RangeError` for 256, −1 and 2.5. The practice card no longer names hidden
inputs ("Try 7 and 19"): it states the contract, including the refusal, and
asks for a hand count from 5. The reveal now explains that count (12
instructions, four taken branches and one untaken), keeps the 2n + 2 rule and
the wrap of zero to 255, and no longer prints a hidden case's expected count.
A new model test asserts the count from 5 and the order of taken and untaken
branches.

Cross-check: a separate Python simulation of the four-instruction machine gives
every contract value (8, 16, 40, 514, 4, 512), the practice count of 12 and the
lesson's 6 instructions from 2, and refuses the three invalid values; the
counts were also derived by hand from 2n + 2. `pnpm vitest run
labs/computer-architecture-execution/how-computers-execute-programs/` passes 18
tests, and `pnpm lab computer-architecture-execution/how-computers-execute-programs`
fails all 8 cases against the starter. `pnpm subject:report` counts 8 cases and
no longer raises P2 for the lesson; its remaining flags belong to later findings
(L9, L10) or the audit's C4 and L6 judgments.

Same command and environment as the previous entry: zero type errors, warnings
or hints; formatting and lint passed; 434 tests in 65 files, none skipped,
including the native drift check; 39 pages; 142 browser tests. No figure
changed, so no screenshots were taken.

## Binary representation: a hidden two's complement contract — 2026-11-25

Fixes finding F5 of the 2026-11-17 architecture audit for this lesson with the
enhance-lesson skill (standard P2, P5). The attempt lab's contract grows from
four cases to seven: the existing 0, 128, 173 and 250, the top of the signed
range (127), and refusals that expect a `RangeError` for 256, −1 and 1.5. The
first practice card asked the learner to predict 173 and 250, two hidden cases,
and its reveal named the other two. It now states the contract, including the
refusal, names the kinds of hidden case, and asks for 156 and 100, which no
hidden case uses; the reveal explains those two and why values outside 0–255
are refused rather than wrapped. A new model test asserts both practice
answers, and the existing test still checks every byte against the
weighted-bit definition.

Cross-check: Python's `struct` module, packing each value as an unsigned byte
and unpacking it as a signed one, gives every contract value and both practice
answers and refuses 256, −1 and 1.5; each was also computed by hand as raw −
256 for patterns with the top bit set. `pnpm vitest run
labs/computer-architecture-execution/binary-and-data-representation/` passes
15 tests, and `pnpm lab computer-architecture-execution/binary-and-data-representation`
fails all 7 cases against the starter. `pnpm subject:report` raises no flag for
the lesson.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 438 tests in 65 files,
none skipped, including the native drift check; 39 pages; 142 browser tests.
No figure changed, so no screenshots were taken.

## Architecture and performance: Amdahl bars from the model — 2026-11-25

Fixes finding F6 of the 2026-11-17 architecture audit for this lesson with the
enhance-lesson skill (standard V2). `AmdahlBars` wrote 0.25, 0.75, 0.1875,
0.4375 and 2.286 as literals, and its segment widths as fixed percentages. A new
`amdahlTimes(serial, speedup)` in the performance lab returns the unchanged and
improvable parts of a normalized baseline time, the improved part, the new
total and `amdahl()`'s speedup. The figure keeps only the lesson's illustrative
inputs (a quarter serial, four times faster) and computes every number, label,
accessible name and segment width from it. The caption now reads "making 75% of
baseline time 4× faster" instead of "improving 75% of baseline time fourfold";
nothing else the learner sees changed. A new test asserts the five values for
0.25 and 4, that the total is the reciprocal of `amdahl()` for four other
inputs, and that invalid inputs are refused through `amdahl()`.

Cross-check: by hand, 0.75 ÷ 4 = 0.1875, 0.25 + 0.1875 = 0.4375 and
1 ÷ 0.4375 = 2.2857…, which the existing verified output already prints as
2.286x. `pnpm vitest run labs/computer-architecture-execution/architecture-and-performance/`
passes 29 tests, and `pnpm lab computer-architecture-execution/architecture-and-performance`
still fails all 9 cases. `pnpm subject:report` no longer raises V2 for the
lesson; its other flags are C4 (40 minutes, one mechanism) and L9, which F13
addresses.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 439 tests in 65 files,
none skipped, including the native drift check; 39 pages; 142 browser tests.

Visual review: `pnpm shots` with a selector for the figure, at 1280 and 390 px
in light and dark themes, plus the page without JavaScript; report.json shows
no overflow or console errors. The bars match the old widths (25% and 75%, then
25% and 18.75%); at 390 px "0.1875" fits its segment as before.

## CPU, registers and instructions: instruction fields from the decoder — 2026-11-25

Fixes finding F6 of the 2026-11-17 architecture audit for this lesson with the
enhance-lesson skill (standard V2). `InstructionFields` hard-coded the bits of
0x2311, the field widths, the meaning of each field and the ranges. The CPU lab
now exports the format's field layout, `FIELDS` (opcode 4 bits, register 4,
immediate 8, most significant first), and its assigned opcodes, `OPCODES`
(1 set, 2 add). The figure encodes the lesson's worked instruction with
`encode`, decodes it with `decode` and computes the bit slices, labels, ranges,
accessible name and column proportions from those exports. The learner sees the
same figure; "(two assigned here)" now reads "(2 assigned here)". A new test
checks, for all 8,192 valid words, that shifting and masking by `FIELDS`
recovers exactly what `decode` returns, that the widths fill 16 bits, and that
`decode` refuses every opcode `OPCODES` leaves unassigned.

Cross-check: by hand, 0x2311 is 0010 0011 00010001, which is opcode 2, register
3 and immediate 17, the values the existing verified output prints.
`pnpm vitest run labs/computer-architecture-execution/cpu-registers-and-instructions/`
passes 12 tests, and `pnpm lab computer-architecture-execution/cpu-registers-and-instructions`
still fails all 6 cases. `pnpm subject:report` no longer raises V2 for the
lesson; its other flags are C4 (35 minutes, one mechanism) and L9, which F13
addresses.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 440 tests in 65 files,
none skipped, including the native drift check; 39 pages; 142 browser tests.

Visual review: `pnpm shots` with a selector for the figure, at 1280 and 390 px
in light and dark themes, plus the page without JavaScript; report.json shows
no overflow or console errors. The figure matches the previous layout,
including the 1 : 1 : 2 field columns and the wrapped field labels at 390 px.

## Cache organization: placement figure from the cache model — 2026-11-25

Fixes finding F6 of the 2026-11-17 architecture audit for this lesson with the
enhance-lesson skill (standard V2). `CachePlacement` recomputed the block, tag,
set and offset of address 64 inline. It now checks each of its three
geometries with the cache lab's `checkGeometry`, takes the field widths from
`fieldBits` and the tag, set, offset and block from `splitAddress`, and its
caption and list label compute the address, its block and the address width
instead of typing them. The learner sees the same figure. A new test asserts
the widths and splits the figure draws for address 64 in the direct-mapped,
2-way and fully associative arrangements of four 16-byte lines (tags 1, 2 and
4; set 0; offset 0; block 4).

Cross-check: by hand, 64 = 0100 0000, so with four offset bits the block is 4;
4 mod 4, 4 mod 2 and 4 mod 1 put it in set 0 each time, and the remaining tag
bits read 1, 2 and 4. `pnpm vitest run labs/computer-architecture-execution/cache-organization/`
passes 21 tests, and `pnpm lab computer-architecture-execution/cache-organization`
still fails all 5 cases. `pnpm subject:report` no longer raises V2 for the
lesson; its other flags are C4 (40 minutes, one mechanism) and L10, which F8
addresses.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 441 tests in 65 files,
none skipped, including the native drift check; 39 pages; 142 browser tests.

Visual review: `pnpm shots` with a selector for the figure, at 1280 and 390 px
in light and dark themes, plus the page without JavaScript; report.json shows
no overflow or console errors, and the figure matches its previous rendering.

For owner review: while reading this lesson, the audit's follow-up noticed that
the first practice card asks for two streams that are hidden contract cases (3
and 4), and that the replacement section works the first of them in the body.
That is outside F6 and is recorded for the final audit of this branch.

## Reading assembly: a verified interpreter output — 2026-11-25

Fixes finding F7 of the 2026-11-17 architecture audit with the enhance-lesson
skill (standard L9, E2). The x86-64 interpreter was the only tested model shown
without an output. A new `x86Example()` takes the four committed listings as
text, so the model still reads no files, runs them on {3, 5, 7, 9} and prints
what the tests already asserted: `sum_to` with four values executes 58
instructions at -O0 and 23 at -O2 and returns 24; with no values it returns 0
at both levels; `scale_sum` with factor 2 returns 48 at both. A new test reads
the listings and compares the output exactly. The lesson's model disclosure is
now titled "Inspect the tested model and expected output" and shows the
interpreter with that verified output; the -O0 listings and `main.c` moved to
their own disclosure, "Inspect the -O0 listings and the native program's
checks". The paragraph after them now begins "The tests check the output
above exactly", so the lesson also meets F13. The example leaves out the
`jne` count the stepper asks the learner to predict and practice 02's
`scale_sum` result for factor 3.

Cross-check: every printed value was already asserted by existing tests (58
and 23 instructions, 24, 0, 48), and a separate script ran the same listings
through the interpreter to confirm them before the test was written.
`pnpm vitest run labs/computer-architecture-execution/reading-assembly/`
passes 21 tests, and `pnpm lab computer-architecture-execution/reading-assembly`
still fails all 9 cases. `pnpm subject:report` now counts one verified output
asserted by a test and raises only C4 (35 minutes, one mechanism).

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 442 tests in 65 files,
none skipped, including the native drift check, which also confirmed the four
listings unchanged; 39 pages; 142 browser tests, including the per-lesson check
that opens the model disclosure by keyboard. No figure changed, so no
screenshots were taken.

## Program execution: what the tests check — 2026-11-25

Fixes finding F13 of the 2026-11-17 architecture audit for this lesson with the
enhance-lesson skill (standard L9). The datapath model's disclosure is now
followed by a paragraph that says what `datapath.test.ts` asserts: the output
exactly, which state each instruction changes, the shared fetch and decode
path, data memory used only by the load and the store in their own directions,
32-bit wraparound, and the three refusals (an address holding no data, a fifth
register, a negative address). The sentence avoids naming which instruction
changes memory, since the stepper above asks the learner to predict that. The
accumulator model's existing sentence about its tests now starts its own
paragraph. `pnpm subject:report` no longer raises L9 for the lesson; its L6 flag
is the "predict both the new accumulator…" prompt, which is followed by the
program's instruction table, not by its trace (the trace is in the "Check after
predicting" disclosure), so it is not a reveal.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 442 tests in 65 files,
none skipped, including the native drift check; 39 pages; 142 browser tests.
No figure changed, so no screenshots were taken.

## CPU, registers and instructions: what the tests check — 2026-11-25

Fixes finding F13 of the 2026-11-17 architecture audit for this lesson with the
enhance-lesson skill (standard L9). The paragraph after the decoder model began
"The tests round-trip"; it now begins "The tests check the output above
exactly", keeps the round trip of all 8,192 valid instructions, and adds the
layout test from the F6 change (the figure's fields recover exactly what
`decode` returns) beside the refusals of out-of-range fields and reserved
opcodes. `pnpm subject:report` no longer raises L9 for the lesson; C4 remains
(35 minutes, one mechanism).

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 442 tests in 65 files,
none skipped, including the native drift check; 39 pages; 142 browser tests.
No figure changed, so no screenshots were taken.

## Compilation and execution: what the tests check — 2026-11-25

Fixes finding F13 of the 2026-11-17 architecture audit for this lesson with the
enhance-lesson skill (standard L9). After the teaching linker's disclosure, a
paragraph now says what `example.test.ts` asserts: the output exactly, a
backward reference, an empty image and a symbol at address 0, and the refusal
of undefined and duplicate symbols, invalid offsets, words and load bases, and
overlapping patches without changing the inputs. The relocation test of the
real call was already described in the body. `pnpm subject:report` no longer
raises L9 for the lesson; C4 remains (40 minutes, one mechanism).

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 442 tests in 65 files,
none skipped, including the native drift check; 39 pages; 142 browser tests.
No figure changed, so no screenshots were taken.

## Stack and heap: what the tests check — 2026-11-25

Fixes finding F13 of the 2026-11-17 architecture audit for this lesson with the
enhance-lesson skill (standard L9). After the lifetime model's disclosure, a
paragraph now says what `example.test.ts` asserts (the output exactly, reverse
call order without releasing what a call allocated, the exact stack limit and
an overflowing call that changes nothing, release in any order but not twice,
and the refusal of invalid sizes and of totals beyond the safe integer range)
and that `trace.test.ts` and `frames.test.ts` check the stepper's story and the
figure's real -O0 frames. It names no number that practice 02 asks the learner
to predict. `pnpm subject:report` no longer raises L9 for the lesson; C4, L3
and L10 belong to F2, F9 and F8.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 442 tests in 65 files,
none skipped, including the native drift check; 39 pages; 142 browser tests.
No figure changed, so no screenshots were taken.

## Memory hierarchy: what the tests check — 2026-11-25

Fixes finding F13 of the 2026-11-17 architecture audit for this lesson with the
enhance-lesson skill (standard L9). After the cache model's disclosure, a
paragraph now says what the lab's tests assert: the output exactly, the block,
slot and result of every access in a trace that crosses a line boundary and
conflicts in one slot, cold and empty traces, the average at the all-hit and
all-miss extremes, the refusal of invalid geometry, addresses, times and miss
rates, and, in `traversal.test.ts`, the lines the traversal figure marks.
`pnpm subject:report` no longer raises L9 for the lesson; C4, L3 and L10 belong
to F2, F9 and F8, and L6 is the audit's known false signal.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 442 tests in 65 files,
none skipped, including the native drift check; 39 pages; 142 browser tests.
No figure changed, so no screenshots were taken.

## Hardware-software interaction: what the tests check — 2026-11-26

Fixes finding F13 of the 2026-11-17 architecture audit for this lesson with the
enhance-lesson skill (standard L9). After the privilege model's disclosure, a
paragraph now says what `example.test.ts` asserts: the output exactly, that a
fault or an interrupt saves the current instruction index without changing its
input state, that instruction zero survives entry and return, and that nested
entry, a return with no saved location and invalid or unrepresentable indexes
are refused. The model follows the predict prompt's "Check after predicting"
disclosure, so naming the saved indexes reveals nothing new. `pnpm
subject:report` no longer raises L9 for the lesson; C4 remains (40 minutes, one
mechanism).

The worker restarted between this entry and the previous one; the `/tmp`
toolchains survived, and the gate ran with the same command and environment as
the first entry of 2026-11-25: zero type errors, warnings or hints; formatting
and lint passed; 442 tests in 65 files, none skipped, including the native
drift check; 39 pages; 142 browser tests. No figure changed, so no screenshots
were taken.

## I/O mechanisms: what the tests check — 2026-11-26

Fixes finding F13 of the 2026-11-17 architecture audit for this lesson with the
enhance-lesson skill (standard L9). After the buffer model's disclosure, a
paragraph now says what `example.test.ts` asserts: the output exactly, every
allowed transition and a set of refused ones, completion sizes at and beyond
the buffer's limits, malformed byte counts, and that no transition changes an
earlier state, plus the separate tests of the polling timeline. It is worded so
that it does not answer practice 01, which asks the learner to predict which
completion sizes are accepted. `pnpm subject:report` no longer raises L9 for
the lesson; C4 (55 minutes) is F2's split.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 442 tests in 65 files,
none skipped, including the native drift check; 39 pages; 142 browser tests.
No figure changed, so no screenshots were taken.

## Architecture and performance: what the tests check — 2026-11-26

Fixes finding F13 of the 2026-11-17 architecture audit for this lesson with the
enhance-lesson skill (standard L9). The paragraph after the model began "The
lab tests these calculations and invalid inputs"; it now begins "The tests
check this output exactly" and names what `example.test.ts` asserts: CPU time
scaling with work and inversely with frequency, Amdahl's serial and parallel
limits, the parts the Amdahl bars draw (added by the F6 change), and the
refusal of invalid counts, CPIs, frequencies, fractions and overflowing
estimates. "Both arithmetic helpers" became "Each arithmetic helper", since the
F6 change added a third. The serial-limit values that practice 02 asks for are
not named. `pnpm subject:report` no longer raises L9; C4 remains (40 minutes,
one mechanism).

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 442 tests in 65 files,
none skipped, including the native drift check; 39 pages; 142 browser tests.
No figure changed, so no screenshots were taken. With this entry F13 is done
for all nine lessons it named (reading assembly met it in the F7 change).

## Program execution: a numbered Practice section — 2026-11-26

Fixes finding F8 of the 2026-11-17 architecture audit for this lesson with the
enhance-lesson skill (standard L10). The heading "Attempt the control-flow
contract" is now "Practice", and the attempt card is titled "01 / Count executed
instructions" instead of "Independent execution attempt"; its text and command
are unchanged. `pnpm subject:report` no longer raises L10 for the lesson.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 442 tests in 65 files,
none skipped, including the native drift check; 39 pages; 142 browser tests.
No figure changed, so no screenshots were taken.

## Memory hierarchy: a numbered Practice section — 2026-11-26

Fixes finding F8 of the 2026-11-17 architecture audit for this lesson with the
enhance-lesson skill (standard L10). The heading "Predict unfamiliar accesses"
is now "Practice", and the attempt card is titled "01 / Trace a direct-mapped
cache" instead of "Independent cache attempt"; its text and command are
unchanged. `pnpm subject:report` no longer raises L10 for the lesson.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 442 tests in 65 files,
none skipped, including the native drift check; 39 pages; 142 browser tests.
No figure changed, so no screenshots were taken.

## Cache organization: a numbered Practice section — 2026-11-26

Fixes finding F8 of the 2026-11-17 architecture audit for this lesson with the
enhance-lesson skill (standard L10). The three practice cards sat at the end of
"Layout decides which sets you use", after its prose. They now follow a
"Practice" heading, and the first card is titled "01 / Simulate an LRU cache"
instead of "Independent cache attempt", so the cards run 01, 02, 03; their
text and commands are unchanged. `pnpm subject:report` no longer raises L10
for the lesson; C4 remains (40 minutes, one mechanism).

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 442 tests in 65 files,
none skipped, including the native drift check; 39 pages; 142 browser tests.
No figure changed, so no screenshots were taken.

## Stack and heap: a Practice section — 2026-11-26

Fixes finding F8 of the 2026-11-17 architecture audit for this lesson with the
enhance-lesson skill (standard L10). The two numbered practice cards sat inside
"Test lifetimes without inspecting the runtime", after the model disclosures.
They now follow their own "Practice" heading; the model stays in its section,
and the cards' titles, text and commands are unchanged. `pnpm subject:report`
no longer raises L10 for the lesson; C4 and L3 belong to F2 and F9.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 442 tests in 65 files,
none skipped, including the native drift check; 39 pages; 142 browser tests.
No figure changed, so no screenshots were taken.

## Memory hierarchy: the analogy's limit in the standard form — 2026-11-26

Fixes finding F9 of the 2026-11-17 architecture audit for this lesson with the
enhance-lesson skill (standard L3). The hook's limit read "It stops being exact
because hardware transfers fixed blocks…"; it now reads "The analogy stops at
choice: hardware moves fixed-size lines rather than chosen items, places each
line by fixed rules and can overlap requests, and a cache does not know which
application values you consider useful". The claims are the ones the sentence
already made. `pnpm subject:report` no longer raises L3 for the lesson.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 442 tests in 65 files,
none skipped, including the native drift check; 39 pages; 142 browser tests.
No figure changed, so no screenshots were taken.

## Stack and heap: the analogy's limit in the standard form — 2026-11-26

Fixes finding F9 of the 2026-11-17 architecture audit for this lesson with the
enhance-lesson skill (standard L3). The hook's limit read "These analogies
explain lifetime order, but they do not specify…"; it now reads "The analogy
stops at placement: it explains the order in which lifetimes end, not physical
addresses, allocation algorithms or where a language places its objects". The
claims are unchanged. `pnpm subject:report` no longer raises L3 for the lesson;
C4 (50 minutes) is F2's split.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 442 tests in 65 files,
none skipped, including the native drift check; 39 pages; 142 browser tests.
No figure changed, so no screenshots were taken.

## Multicore coherence and atomics: the analogy in the hook — 2026-11-26

Fixes finding F9 of the 2026-11-17 architecture audit for this lesson with the
enhance-lesson skill (standard L3). The first section had no concrete scenario,
and the document-editing analogy with its limit sat in the coherence section.
The hook now opens with two threads that each increment only their own counter
yet run at different speeds depending on how far apart the counters are, asks
why, and follows with the analogy and "The analogy stops at granularity", moved
unchanged from the coherence section. The hook names no ratio; the false-sharing
section answers it from the recording, and `models.test.ts` asserts the
recorded adjacent layout is more than three times slower than the padded one.
`pnpm subject:report` no longer raises L3 for the lesson; C4 (35 minutes) and
the documented P1 folder exception remain.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 442 tests in 65 files,
none skipped, including the native drift check; 39 pages; 142 browser tests.
No figure changed, so no screenshots were taken.

## DRAM, SSDs and disks: an analogy of its own — 2026-11-26

Fixes finding F9 of the 2026-11-17 architecture audit for this lesson with the
enhance-lesson skill (standard L3: analogies are not reused). The hook's book
fetched from a desk, a shelf, a library basement or another city repeated the
memory hierarchy lesson's desk, shelf and warehouse. It now answers a question
at work: from what you know, your notes, a colleague on the phone or an archive.
Each is a different mechanism rather than a longer walk, and follow-up questions
are quick once the colleague is on the line, which mirrors the lesson's open DRAM
row and sequential disk reads. The limit is unchanged: "The analogy stops at
overlap". A search of the subject's lessons finds no other use of this
analogy. `pnpm subject:report` raises only C4 (35 minutes, one mechanism).

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 442 tests in 65 files,
none skipped, including the native drift check; 39 pages; 142 browser tests.
No figure changed, so no screenshots were taken.

## Program execution: the pipeline link points at its lesson — 2026-11-26

Fixes finding F10 of the 2026-11-17 architecture audit for this lesson with the
enhance-lesson skill (standard L13, W9). "The performance lesson works the
latency, throughput and dependency timeline" was stale: that timeline moved to
`pipelining-and-hazards` when the processor chapter was split. The sentence now
links the pipelining lesson, whose "Five stages, overlapped" section defines
throughput against per-instruction latency and whose hazard sections step the
dependency timeline.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 442 tests in 65 files,
none skipped, including the native drift check; 39 pages, with every internal
link validated; 142 browser tests. No figure changed, so no screenshots were
taken.

## Compilation and execution: what `bump` connects to — 2026-11-26

Fixes finding F10 of the 2026-11-17 architecture audit for this lesson with the
enhance-lesson skill (standard L13, W9). "The same `bump` function connects this
build to the CPU and stack lessons" was stale: the stack lesson uses
`scale_sum` and `sum_to`, not `bump`. The sentence now links the registers
lesson, which imports `bump-O2.txt` and reads its listing, and says that
`scale_sum` and `sum_to` connect the build to the assembly lesson, which reads
their listings.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 442 tests in 65 files,
none skipped, including the native drift check; 39 pages, with every internal
link validated; 142 browser tests. No figure changed, so no screenshots were
taken.

## Multicore coherence and atomics: links to what it builds on — 2026-11-26

Fixes finding F10 of the 2026-11-17 architecture audit for this lesson with the
enhance-lesson skill (standard L13). The lesson had no `/learn` links. The
first section now links its prerequisite cache organization lesson ("followed
lines through one core's cache"), the compiled listings link its other
prerequisite, the assembly lesson, and the closing note on locks, condition
variables and deadlock links the operating systems subject. Because that
subject has no lessons yet, the note now says it "plans lessons on them"
(its path section lists "Concurrency and synchronization" and "Race
conditions, deadlocks, and resource contention") instead of "covers them".

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 442 tests in 65 files,
none skipped, including the native drift check; 39 pages, with every internal
link validated; 142 browser tests. No figure changed, so no screenshots were
taken.

## Measuring performance: the lab's README — 2026-11-26

Fixes finding F11 of the 2026-11-17 architecture audit for this lab with the
enhance-lesson skill (standard P1, P6). `labs/computer-architecture-execution/measuring-performance/`
had no README. The new "Independent practice" README states the contract
(median and nearest-rank p90 without changing the input, and a `RangeError`
for an empty list or a non-finite value), one worked case that no hidden case
uses (`[4, 2, 8]` gives median 4 and p90 8), the run command, and what to
explain before opening the reference. It records the provenance of `timing.c`
and `timing.json` (flags `-std=c17 -O2`, checked sums, the fields the native
runner records, `--record-measurements`) and that `perf-counters.sh` is
owner-run, with its tested exit status 2 when `perf` is missing. Each of these
was checked against `verify-native.mjs`, `timing.json` and `stats.test.ts`.
`pnpm subject:report` no longer raises P1 for the lesson; its V2 flag is the
audit's known false signal (`MeasureWorkflow` is a concept figure with nothing
to compute).

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 442 tests in 65 files,
none skipped, including the native drift check; 39 pages; 142 browser tests.
No figure changed, so no screenshots were taken.

## Binary representation: the lab README states its contract — 2026-11-26

Fixes finding F11 of the 2026-11-17 architecture audit for this lab with the
enhance-lesson skill (standard P6). The README was generic. It now states the
contract (read a pattern 0–255 as two's complement, refuse anything else with a
`RangeError`), one worked case that is the lesson's own (255 reads as −1) and
no hidden case, the run command, and what to explain before opening the
reference.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 442 tests in 65 files,
none skipped, including the native drift check; 39 pages; 142 browser tests.
No figure changed, so no screenshots were taken.

## Program execution: the lab README states its contract — 2026-11-26

Fixes finding F11 of the 2026-11-17 architecture audit for this lab with the
enhance-lesson skill (standard P6). The README was generic. It now states the
contract (count every executed instruction of set/add 255/branch/halt, refuse a
value that is not an unsigned byte with a `RangeError`), one worked case that is
the lesson's own trace (six instructions from 2), the run command, the state
invariant to explain, and what `datapath.ts` is for.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 442 tests in 65 files,
none skipped, including the native drift check; 39 pages; 142 browser tests.
No figure changed, so no screenshots were taken.

## Memory hierarchy: the lab README states its contract — 2026-11-26

Fixes finding F11 of the 2026-11-17 architecture audit for this lab with the
enhance-lesson skill (standard P6). The README was generic. It now states the
contract (one hit or miss per address through a cold direct-mapped cache of two
16-byte lines, and a `RangeError` for an address that is not a nonnegative safe
integer), how a block and its slot are found, one worked case that is the
lesson's own trace (0, 4, 8, 12, 32, 0), the run command, what to explain, and
what `traversal.ts` is for. It names no hidden input.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 442 tests in 65 files,
none skipped, including the native drift check; 39 pages; 142 browser tests.
No figure changed, so no screenshots were taken.

## Cache organization: the lab README states its contract — 2026-11-26

Fixes finding F11 of the 2026-11-17 architecture audit for this lab with the
enhance-lesson skill (standard P6). The README was generic. It now states the
contract (one hit or miss per read through a cold cache of 16-byte lines with
`sets` sets of `ways` lines and exact LRU), how a block's set is chosen and a
victim picked, one worked case that no hidden case uses (0, 16, 0 in one set of
two ways), the run command, what to explain, and what `lscpu-caches.txt` and
`lscpu.test.ts` are for. With this entry F11 is done; the three lab folders
whose names differ from their lessons' slugs stay as documented exceptions
(owner decision S4).

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 442 tests in 65 files,
none skipped, including the native drift check; 39 pages; 142 browser tests.
No figure changed, so no screenshots were taken.

## DRAM, SSDs and disks: the sweep's cache labels in a key at 390 px — 2026-11-26

Fixes finding F12 of the 2026-11-17 architecture audit with the enhance-lesson
skill (standard V3). At narrow widths `WorkingSetSweep` turned its cache-size
labels vertical, and "L3 24 MiB" overlapped the measured points. Below 560 px
the labels beside the dashed lines are now hidden and a key under the plot
names the lines, left to right, as the roofline chart does: "L1d 48 KiB, L2 3
MiB, L3 24 MiB", computed from the recorded `lscpu --caches` text with the same
`parseCaches` and `formatBytes` as the labels, each entry kept on one line. At
wider widths the figure is unchanged and the key is hidden.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 442 tests in 65 files,
none skipped, including the native drift check; 39 pages; 142 browser tests.

Visual review: `pnpm shots` with a selector for the sweep at 1280 and 390 px in
light and dark themes, plus the page without JavaScript; report.json shows no
overflow or console errors. The first 390 px capture showed "24" and "MiB."
breaking across lines in the key; non-breaking spaces fixed that, and the
second capture shows no label touching a point. The 1280 px captures match the
previous figure.

## Plan three pages split from the oversized architecture lessons — 2026-11-26

Planning change for finding F2 of the 2026-11-17 architecture audit, following
add-subject-or-path.md and owner decision S1 (split pages above 45 minutes).
Three planned pages join their chapters in
`src/content/paths/engineering-fundamentals.yaml`, each with a YAML comment
naming its intended position and the material it takes over, using the audit's
candidate split points:

- "Average access time and address translation", after
  memory-hierarchy-and-caches (55 minutes), which keeps the layers, lines,
  direct-mapped placement and locality.
- "Call frames and the stack pointer", before stack-and-heap (50 minutes),
  which keeps allocation lifetimes, failure modes, allocator costs and garbage
  collection.
- "Polling, interrupts and DMA", between hardware-software-interaction and
  io-mechanisms (55 minutes), which keeps the request lifecycle.

No lesson changed; existing lessons keep their URLs, and the chapter count is
unchanged, so `tests/e2e/catalog.spec.ts` needs no update. The titles appear in
no other path or proposal. `pnpm subject:report computer-architecture-execution`
lists the three as planned in the right chapters and raises no duplicate-title
flag. The owner asked for this split in the task that produced this branch; the
pages are drafted in the following changes, one per commit.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 442 tests in 65 files,
none skipped, including the native drift check; 39 pages; 142 browser tests.

## Access time and translation: a page split from the memory hierarchy — 2026-11-26

Drafts the planned page "Average access time and address translation" with
the draft-lesson skill (audit finding F2, owner decision S1), as
`access-time-and-translation`, placed after `memory-hierarchy-and-caches` in
the memory chapter, and moves that material out of the 55-minute memory
lesson. The new page teaches the average access time with an additional miss
penalty (and the total-penalty pitfall), nested levels with local and global
miss rates, translation through a TLB with page walks and reach, and the
difference between TLB misses, cache misses and page faults. It has a hook
with a delayed-flight analogy and its limit, two figures, a predict prompt with
a "Check after predicting" reveal, a verified model output, two practice cards,
a concept check, a six-point recap, four interview questions (two moved from
the memory lesson) and two sources.

Lab `labs/computer-architecture-execution/access-time-and-translation/`:
`accessTime.ts` models the nested average, its per-level parts, translation in
front of a physically indexed access, a cold fully associative LRU TLB and its
reach; `accessTime.test.ts` checks the additional and total penalties, the
nesting, that the parts always sum to the nested formula, the extremes, LRU
order, reach and every refusal, and the displayed output exactly. The contract
has seven hidden cases (one level, three levels, no levels, a level that always
hits, a level that always misses, and two refusals expecting a `RangeError`).
Cross-check: a separate Python implementation in exact fractions, summing each
level's time weighted by its reach rather than nesting, gives every contract
value (5, 7.2, 80, 1 and 5 ns), the example's 6, 3.4 and 4.3 ns and the practice
answer of 3.5 ns, and an `OrderedDict` LRU TLB reproduces both traces. Case 2 was
changed from a first draft whose answer, 4.3 ns, matched an unrelated line of the
example output. `pnpm vitest run` on the lab passes 16 tests, and `pnpm lab
computer-architecture-execution/access-time-and-translation` fails all 7 cases.

Figures: `AccessTimeParts` draws each level's share of the 3.4 ns average and
`TlbPasses` the two TLB loops; both compute every value with the lab's model,
and both captions say the parameters are illustrative. `TlbPasses` sits inside
the "Check after predicting" disclosure, because it shows the answer.

Material moved out of `memory-hierarchy-and-caches`: the sections on average
access time and on translation, the AMAT and TLB interview questions, the
OSTEP TLB source, two objectives and two recap points. A paragraph at the end of
its locality section now links the new page. Its model loses
`averageAccessTime`, now in the new lab, and its verified output now lists each
access of the lesson's trace with its block and slot, asserted exactly. Removing
the sections took away the lesson's only predict prompt (the report raised
L5), so the traversal figure now follows a prediction (lines touched by the
first eight reads in each order, which `traversal.test.ts` asserts: two and
four) and sits in a "Check after predicting" disclosure with the sentence that
answered it. The DRAM lesson's mention of TLB misses links the new page.

Minutes: both pages are now 30. The memory lesson's 55-minute estimate was high
for its length: before the split it ran about 1,750 words of body with one
practice card, while the subject's other pages of 1,550–1,700 words with two
practice tasks are estimated at 30 minutes. After the split it has about 1,600
words and the new page about 1,700, so both are estimated at 30 by that
calibration. This is a judgment, listed for owner review.

Sources: the environment's network policy blocked the source hosts at first;
`diveintosystems.org` and `computationstructures.org` were added to the
environment's allowed hosts (the change was saved), and the pages were then
downloaded and read: MIT Computation Structures L14, The Memory Hierarchy
(average memory access time as hit time plus miss ratio times the additional
miss penalty, applied recursively across levels), and OSTEP chapter 19 (TLB as
a cache of translations, hardware-walked page tables on x86, the cost of the
extra memory reference, coverage, LRU with one page more than entries,
physically indexed caches translating first, larger pages for large randomly
accessed data). No problem fits this page, so none is linked.

`pnpm subject:report` raises no flag for either page; the memory lesson now
counts 30 minutes, 3 objectives, 3 interview questions and one predict prompt.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 457 tests in 67 files,
none skipped, including the native drift check; 40 pages; 146 browser tests,
including the per-lesson checks for the new page.

Visual review: `pnpm shots` on the new page at 1280 and 390 px in both themes
and the page without JavaScript (no overflow or console errors), plus a
scratch Playwright script that opened the disclosures to capture `TlbPasses`
in the same four combinations. Review changed `TlbPasses` twice: the two passes
were first one run of cells told apart only by dashed and solid borders, and
are now labelled rows; at 390 px the cells wrapped "page" above the number, so
narrow screens now show the number alone. "16 KiB" no longer breaks in the
caption.

For owner review: the 30-minute estimates; the delayed-flight analogy; the
illustrative parameters (1 ns, 10%, 4 ns, 25%, 80 ns; a 0.5 ns TLB lookup, 1%
TLB misses and a 40 ns walk), which are chosen for arithmetic and are not
measurements.

## Call frames: a page split from stack and heap — 2026-11-28

Drafts the planned page "Call frames and the stack pointer" with the
draft-lesson skill (audit finding F2, owner decision S1), as `call-frames`,
placed before `stack-and-heap`, and moves that material out of the 50-minute
stack lesson. The page teaches what a frame holds, how `call`, `ret`, `push`,
`pop`, `subq`/`addq`, `movq %rsp, %rbp` and `leave` move rsp, the System V
rules (callee-saved registers, rsp 16-byte aligned at every call, the red zone)
and stack overflow from depth × frame size. It has a hook (a backtrace) with a
bookmarks analogy and its limit, two figures, a predict prompt with a reveal, a
verified output, two practice cards, a concept check, a recap, four interview
questions (two moved from the stack lesson) and two sources.

Lab `labs/computer-architecture-execution/call-frames/`: `stackPointer.ts`
tracks one function's depth below its entry rsp and refuses a misaligned call,
rsp above its entry value, a `ret` with bytes still pushed, a `leave` without a
frame, events after `ret` and malformed events; `stackSteps` reads the stack
instructions of a GCC listing; `maxDepth` counts equal frames that fit.
`frames.ts` and its test (the real -O0 frames) moved here from the stack lab
with `RealFrames`. The contract has eight hidden cases. Cross-checks: the
model's depth after every stack instruction of GCC's -O0 and -O2 `scale_sum`
equals the reading-assembly interpreter's rsp (and `rspAtCall` at the call), an
independent implementation of x86-64 stack arithmetic; and a separate Python
tracker, which tests alignment as rsp's residue modulo 16 rather than depth − 8,
gives every contract value and the practice answers. `pnpm vitest run` on the
lab passes 16 tests, and `pnpm lab computer-architecture-execution/call-frames`
fails all 8 cases.

Figures: `RealFrames` (moved, unchanged) and `StackDepth`, new, which shows the
depth after each stack instruction of both `scale_sum` listings from the model,
inside the "Check after predicting" disclosure because it answers the
prediction.

Material moved out of `stack-and-heap`: the frames section and figure, the
stack-overflow and recursion paragraphs (a one-sentence reminder links the new
page), the stack-limit practice card, two interview questions, the frames
objective, two recap points, and the Dive into Systems functions and psABI
sources. Its prerequisite is now `call-frames` instead of `reading-assembly`,
its hook links the new page, and its second card is now "Find the leak", a
handle dropped on return, backed by a new test in `trace.test.ts`. The registers
lesson's link for "the frames they build" now points at the new page, and the
stack lab's README no longer lists `frames.ts`.

First-run failure: the full gate failed four browser tests, the per-lesson
checks for `stack-and-heap` on desktop and mobile, because moving `RealFrames`
left the lesson without a visible figure (V1). The call-stack stepper is now
wrapped in a `DiagramFrame`, as the execution lesson's datapath stepper is; its
initial state renders without JavaScript.

Minutes: `call-frames` 30 (about 1,630 words, two practice cards) and
`stack-and-heap` 35 (about 1,700 words, two cards, a stepper and an extra
alias exercise), by the calibration recorded for the access-time page. `pnpm
subject:report` raises no flag for `call-frames` and only C4 (35 minutes, one
mechanism) for `stack-and-heap`.

Sources opened for this page: Dive into Systems section 7.5 (rsp and rbp,
activation records, `call`/`ret`/`leave` equivalences, the stack growing toward
lower addresses), and the System V AMD64 psABI 1.0 PDF of 12 March 2025,
fetched from the repository's build artifact (sections 3.2.1 and 3.2.2:
callee-saved rbx, rbp and r12–r15, 16-byte alignment immediately before a call
with (%rsp + 8) a multiple of 16 at entry, and the 128-byte red zone leaf
functions may use).

`pnpm verify` with the same environment, after the fix: zero type errors,
warnings or hints; formatting and lint passed; 472 tests in 69 files, none
skipped, including the native drift check; 41 pages; 150 browser tests.

Visual review: `pnpm shots` on `call-frames` (RealFrames) and on
`stack-and-heap` (the framed stepper), and the scratch script for `StackDepth`
inside its disclosure, at 1280 and 390 px in both themes; no overflow or console
errors. Review rebuilt `StackDepth` once: its first version showed reconstructed
instruction names without operands, squeezed its bars into a narrow middle
column beside a second panel, and wrapped the alignment note; it now shows the
listing's own instruction text, stacks the panels, and puts the note on its own
line.

For owner review: the bookmarks analogy, the 30- and 35-minute estimates, and
the replacement of "Find the stack limit" with "Find the leak" in the stack
lesson.

## Polling, interrupts and DMA: a page split from I/O mechanisms — 2026-11-28

Drafts the planned page "Polling, interrupts and DMA" with the draft-lesson
skill (audit finding F2, owner decision S1), as `polling-interrupts-and-dma`,
between `hardware-software-interaction` and `io-mechanisms`, and moves that
material out of the 55-minute I/O lesson. The page separates who moves the
bytes (programmed I/O, DMA) from how software notices (polling, interrupts),
counts the checks, handler entries and delays of polling, per-completion
interrupts and coalescing, and covers NAPI and busy polling. It has a hook with
a kettle analogy and its limit, three figures, a predict prompt with a reveal,
a verified output, two practice cards, a concept check, a recap, four interview
questions (two moved from the I/O lesson) and two sources.

Lab `labs/computer-architecture-execution/polling-interrupts-and-dma/`:
`notification.ts` takes over `pollingDetection` and `interruptDetection` (with
their tests) from the I/O lab and adds `pollCompletions`, `interruptEach`,
`coalescedInterrupts` and `transferTimeline`; `notification.test.ts` checks
every one, the refusals and the displayed output exactly. The contract has
seven hidden cases. Cross-check: a separate Python simulation that steps poll by
poll (the model rounds each ready time up to the next poll instead) gives every
contract value and the practice answer (three checks, one empty, delays 1, 0,
2, 1, 0 for completions at 5–9 polled every 3); the coalescing delays were
traced by hand. `pnpm vitest run` on the lab passes, and `pnpm lab
computer-architecture-execution/polling-interrupts-and-dma` fails all 7 cases.

Figures: `TransferTimeline` (new; CPU and DMA engine per time unit for eight
words), `PollingTimeline` (moved; now imports the new lab), and
`CompletionBurst` (new; the burst under three policies, inside the "Check after
predicting" disclosure because it answers the prediction). All compute from
the model and say their units are illustrative.

Material moved out of `io-mechanisms`: the movement and notification section
with its table, the latency, throughput and CPU-cost section with the polling
figure, two interview questions, two objectives, the paper card "Choose a
notification policy" and a recap point. Its prerequisite is now the new page,
which a sentence in its first section links. It gained an objective on unsafe
reuse after a timeout, a recap point on the same, and an interview question on
ordering descriptor writes, from the kernel DMA guide's coherent-memory note
(the CPU may reorder stores even to coherent memory; a `wmb()` goes between
filling a descriptor and marking it valid). Its practice card named three
hidden cases (completions of 0, 8 and 9 bytes, and reclaiming after submit); it
now states the contract and asks for a 16-byte buffer filled exactly and a
completion after a failure, which no hidden case uses, backed by a new model
test. Its stepper is now wrapped in a `DiagramFrame`, since the polling figure
was its only visible figure. Minutes: 30 for each page by the calibration
recorded earlier (about 1,560 and 1,400 words).

Sources opened for this page: OSTEP chapter 36 (polling wastes CPU time,
interrupts overlap computation and I/O, a fast device may be better polled, the
two-phase hybrid, livelock, coalescing's latency cost, PIO copying word by
word, and DMA programmed with where, how much and which device, interrupting
when done), and the kernel's NAPI page (interrupt then poll with interrupts
masked, a per-poll budget, unmasking when the work is done, device IRQ
coalescing, busy polling trading CPU cycles for latency). The kernel DMA guide
was reopened for the new I/O interview question.

`pnpm subject:report` raises no flag for either page. The linked problem
Design Circular Queue stays on `io-mechanisms`, whose submission and completion
queues it models.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 485 tests in 71 files,
none skipped, including the native drift check; 42 pages; 154 browser tests.

Visual review: `pnpm shots` on the new page (three figures) and on
`io-mechanisms` (the framed stepper), and the scratch script for
`CompletionBurst` inside its disclosure, at 1280 and 390 px in both themes; no
overflow or console errors. Review changed `TransferTimeline`: its rows first
had different column counts, so a PIO unit was wider than a DMA unit; every
lane now shares one time scale.

For owner review: the kettle analogy, the 30-minute estimates, the illustrative
units, and the new interview question on descriptor ordering.

## Hardware-software interaction: the next lesson is the polling page — 2026-11-28

Standard W9 and L13, found while preparing the final audit: "The next lesson
follows I/O submission and completion" still linked `io-mechanisms`, but since
the split the next lesson is `polling-interrupts-and-dma`. The sentence now
links the polling page for moving bytes and noticing completion, then the I/O
mechanisms lesson for one request from submission to completion.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 485 tests in 71 files,
none skipped, including the native drift check; 42 pages, every internal link
validated; 154 browser tests. No figure changed.

## Computer Architecture & Execution: subject audit — 2026-11-28

The audit-subject skill on the whole subject at `99faf4e`, written to
`docs/reviews/computer-architecture-execution-audit-2026-11-28.md`: P0 0, P1 0,
P2 2, P3 2. The P2s are seven contracts without an invalid-input case (A1) and
thirteen first cards that predict a hidden case (A2). The 2026-11-17 audit
gains a dated correction for both, which it missed (E10).

`pnpm subject:report computer-architecture-execution` (Markdown and JSON): 22
lessons in 6 chapters, 735 minutes, 62 imported figures and widgets (60 from
`labs/`), 23 verified outputs, 5–9 hidden cases per lab, 14 problems, and 18
flags, each read at its line and judged in the audit.

`pnpm shots` on all 22 lessons after a fresh build: 282 captures, no page
overflow, no offending elements and no console errors in any report.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 485 tests in 71 files,
none skipped, including the native drift check; 42 pages; 154 browser tests.

For owner review: the audit's judgments, and standard feedback S5 on whether a
predicted hidden case can count as P5's "one worked case".

## Cache organization: refusal cases and a fresh prediction — 2026-11-28

Audit 2026-11-28 A1 and A2 (standard P2 and P5). The contract gains three
refusal cases: a set count that is not a power of two, zero ways and a negative
address, each expecting a `RangeError` the model already throws. Card 01 and the
README state the refusals. Card 01 predicted hidden cases 3 and 4; it now
predicts 0, 64, 128, 64, 0 in one set of two ways and 0, 16, 64, 0, 16 in two
sets of two ways, which no case uses, and its reveal explains both. Case 1
repeated the lesson's static trace; its last read is now 64, a hit, instead of 0. The new predictions and refusals were run through the reference model before
writing the reveal: miss, miss, miss, hit, miss; miss, miss, miss, hit, hit;
three `RangeError`s.

`pnpm lab computer-architecture-execution/cache-organization` fails all 8
cases; the reference passes them (24 tests in the lab folder). `pnpm
subject:report` raises no new flag. No figure changed.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 488 tests in 71 files,
none skipped, including the native drift check; 42 pages; 154 browser tests.

## Floating point: refusal cases and a fresh prediction — 2026-11-28

Audit 2026-11-28 A1 and A2 (standard P2 and P5). The contract gains three
refusal cases, 2³², −1 and 0.5, each expecting the `RangeError` the reference
`fromBits` already throws. Card 01 and the README state the refusal. Card 01
predicted hidden cases 2 and 5; it now predicts `0xbe200000` and `0x00000001`,
which no case uses, and its reveal no longer names case 7's pattern. Python's
`struct` decoded both independently: −0.15625 and 1.401298464324817e-45, which
is 2⁻¹⁴⁹.

`pnpm lab computer-architecture-execution/floating-point-representation` fails
all 12 cases; the reference passes them (22 tests in the lab folder). `pnpm
subject:report` raises no new flag. No figure changed.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 491 tests in 71 files,
none skipped, including the native drift check; 42 pages; 154 browser tests.

## Multicore: refusal cases and a fresh prediction — 2026-11-28

Audit 2026-11-28 A1 and A2 (standard P2 and P5). The reference adapter read any
first letter other than `A` as core B and any operation other than `w` as a
read, so it could not refuse bad input. A new `parseAccesses` in `models.ts`
accepts only `A` or `B` followed by `r` or `w` and throws a `RangeError`
otherwise; `models.test.ts` tests it, and `practice.test.ts` now uses it. The
contract gains two refusal cases, a third core and an unknown operation, and
card 01 and the README state the rule. Card 01 traced hidden case 7; it now
traces `'Br Bw Ar Aw'`, which no case uses and which shows Exclusive becoming
Modified without a message. The reveal follows the model's output, which the
new test asserts: `IE`, `IM`, `SS`, `MI`.

`pnpm lab computer-architecture-execution/multicore` fails all 9 cases; the
reference passes them (18 tests in the lab folder). `pnpm subject:report`
raises no new flag. No figure changed.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 494 tests in 71 files,
none skipped, including the native drift check; 42 pages; 154 browser tests.

## Branch prediction: refusal cases and a fresh prediction — 2026-11-28

Audit 2026-11-28 A1 and A2 (standard P2 and P5). `predict` accepted any value
as an outcome; it now throws a `RangeError` for one that is not a boolean, and
`predictor.test.ts` tests it for both predictors. The contract gains two refusal
cases, and card 01, the README and the "tests check" paragraph state the rule.
Card 01 traced hidden case 6; it now traces not taken, taken, taken, not taken,
taken, taken, which no case uses. The reference model gives states 1, 0, 1, 2,
1, 2 and four mispredictions, which the reveal follows and which I traced by
hand first.

`pnpm lab computer-architecture-execution/branch-prediction` fails all 8 cases;
the reference passes them (14 tests in the lab folder). `pnpm subject:report`
raises no new flag. No figure changed.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 496 tests in 71 files,
none skipped, including the native drift check; 42 pages; 154 browser tests.

## Pipelining: refusal case and a fresh prediction — 2026-11-28

Audit 2026-11-28 A1 and A2 (standard P2 and P5). `schedule` accepted any
instruction kind; it now throws a `RangeError` for one it does not know, and
`pipeline.test.ts` tests it. The contract gains a refusal case, and card 01 and
the README state the rule. Card 01 predicted cases 1 and 2, whose program the
lesson's load-use figure also shows with one more instruction. Those cases now
use an ALU result, a load whose address depends on it, and an ALU use of the
load. Card 01 predicts two dependent loads feeding a store, which no case uses.
By hand and from the reference: 2 bubbles with forwarding, 4 without; the new
cases give 1 and 4.

`pnpm lab computer-architecture-execution/pipelining-and-hazards` fails all 9
cases; the reference passes them (15 tests in the lab folder). `pnpm
subject:report` raises no new flag. No figure changed.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 497 tests in 71 files,
none skipped, including the native drift check; 42 pages; 154 browser tests.

## Reading assembly: refusal cases and a fresh prediction — 2026-11-28

Audit 2026-11-28 A1 and A2 (standard P2 and P5). `jumpTaken` threw a plain
`Error` from the parser for an unknown jump and accepted operands outside 32
bits; it now throws a `RangeError` for an unknown jump or an operand that is
not an integer from −2³¹ to 2³¹ − 1, and `x86.test.ts` tests both, including
the extreme operands that remain valid. The contract gains two refusal cases,
and card 01, the README and the "tests check" paragraph state the rule. Card 01
predicted hidden cases 1 and 3; it now predicts `jle` with 2³¹ − 1 and −2³¹ and
`jb` with −1 and 1, which no case uses. Both were worked by hand from the flags
before running them through the interpreter: neither jumps.

`pnpm lab computer-architecture-execution/reading-assembly` fails all 11 cases;
the reference passes them (23 tests in the lab folder). `pnpm subject:report`
raises no new flag. No figure changed.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 499 tests in 71 files,
none skipped, including the native drift check; 42 pages; 154 browser tests.

## SIMD: refusal cases and a fresh prediction — 2026-11-28

Audit 2026-11-28 A1 and A2 (standard P2 and P5). `sumByLanes` converted a
string such as `'2'` to a number and turned a finite value too large for
binary32 into infinity; it now throws a `RangeError` for both, while infinity
and NaN, which are binary32 values, still propagate. `lanes.test.ts` tests all
four. The contract gains two refusal cases, and card 01, the README and the
"tests check" paragraph state the rule. Card 01 predicted hidden case 5; it now
predicts 1, 2²⁴ and six ones, which no case uses: 2²⁴ + 6 in lanes and 2²⁴ in
source order, worked by hand and matched by the reference and a `Math.fround`
loop in source order.

The audit's A1 said `sumByLanes` returns `null` for `NaN`. That was wrong: the
probe printed `NaN` through `JSON.stringify`. The audit now states the real
gaps and says it was corrected.

`pnpm lab computer-architecture-execution/simd` fails all 8 cases; the
reference passes them (12 tests in the lab folder). `pnpm subject:report`
raises no new flag. No figure changed.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 501 tests in 71 files,
none skipped, including the native drift check; 42 pages; 154 browser tests.

## Architecture and performance: a prediction no hidden case uses — 2026-11-28

Audit 2026-11-28 A2 (standard P5). Card 01 predicted hidden case 2 (1,000
instructions at CPI 1 against 500 at CPI 3); it now predicts 2,000 at CPI 1
against 800 at CPI 3, which no case uses. Worked by hand (2,000 cycles against
2,400) and from the reference `cpuSeconds`: 0.8333333333333334, 5/6. The reveal
follows. The contract is unchanged.

`pnpm lab computer-architecture-execution/architecture-and-performance` still
fails all 9 cases. `pnpm subject:report` raises no new flag. No figure changed.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 501 tests in 71 files,
none skipped, including the native drift check; 42 pages; 154 browser tests.

## Compilation and execution: a prediction no hidden case uses — 2026-11-28

Audit 2026-11-28 A2 (standard P5). Card 01 predicted hidden case 1 (a call to
0x2100 with its displacement at 0x2001); it now predicts a call to 0x3080 with
its displacement at 0x3001, which no case uses. By hand, 0x3080 − 4 − 0x3001 =
0x7b, and the reference `pc32` returns the bytes 7b 00 00 00. The reveal
follows. The contract is unchanged.

`pnpm lab computer-architecture-execution/compilation-and-execution` still
fails all 5 cases. `pnpm subject:report` raises no new flag. No figure changed.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 501 tests in 71 files,
none skipped, including the native drift check; 42 pages; 154 browser tests.

## CPU registers and instructions: a prediction no hidden case uses — 2026-11-28

Audit 2026-11-28 A2 (standard P5). Card 01 predicted hidden cases 3 and 4
(`0x2a0b` and `0x3000`); it now asks for `0x1c42` and `0xf000`, which no case
uses. The reference `decode` returns opcode 1, register 12 and immediate 66 for
the first and throws a `RangeError` for the second, as worked by hand. The
reveal follows. The contract is unchanged.

`pnpm lab computer-architecture-execution/cpu-registers-and-instructions` still
fails all 6 cases. `pnpm subject:report` raises no new flag. No figure changed.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 501 tests in 71 files,
none skipped, including the native drift check; 42 pages; 154 browser tests.

## Hardware-software interaction: hidden cases the lesson does not show — 2026-11-28

Audit 2026-11-28 A2 (standard P5). Hidden cases 1–3 were the three events at
index 12, which the body predicts and the verified output prints, and card 01
predicted cases 4, 5 and 8. Cases 1–5 now use indexes 41 and 7 and the largest
safe resume points (a system call one below `Number.MAX_SAFE_INTEGER`, an
interrupt at it). Card 01 keeps index 0 and now asks about a fault at the
largest safe integer, which no case uses; case 8, the refused system call
there, stays hidden. Every new expected value was run through the reference
`enterKernel` and `returnToUser` before writing it.

`pnpm lab computer-architecture-execution/hardware-software-interaction` fails
all 8 cases; the reference passes them (18 tests in the lab folder). `pnpm
subject:report` raises no new flag. No figure changed.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 501 tests in 71 files,
none skipped, including the native drift check; 42 pages; 154 browser tests.

## Measuring performance: a prediction no hidden case uses — 2026-11-28

Audit 2026-11-28 A2 (standard P5). Card 01 predicted hidden case 6
(`[10, 1, 1, 1, 1]`); it now asks for `[4, 9, 2, 7]`, which no case uses and
which needs the even-count median. By hand and from the reference `summarize`:
median 5.5, p90 9. The reveal follows. The contract is unchanged.

`pnpm lab computer-architecture-execution/measuring-performance` still fails
all 9 cases. `pnpm subject:report` raises no new flag. No figure changed.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 501 tests in 71 files,
none skipped, including the native drift check; 42 pages; 154 browser tests.

## Stack and heap: hidden cases the card does not trace — 2026-11-28

Audit 2026-11-28 A2 (standard P5). Card 01 asks learners to trace a caller that
keeps a handle while the callee frees the object through its copy, which was
hidden cases 1 and 2 (before and after the return). Case 1 now also returns and
then allocates into a second local, so a new object is live while the old
handle dangles; case 2 passes the handle through a middle frame, so three
locals dangle. The reference `lifetimeReport` gave the expected values:
`{ live: [2], dangling: ['main.p'] }` and
`{ live: [], dangling: ['main.p', 'mid.m', 'release.q'] }`. The card is
unchanged.

`pnpm lab computer-architecture-execution/stack-and-heap` fails all 5 cases;
the reference passes them (20 tests in the lab folder). `pnpm subject:report`
raises no new flag. No figure changed.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 501 tests in 71 files,
none skipped, including the native drift check; 42 pages; 154 browser tests.

## Text encoding: a prediction no hidden case uses — 2026-11-28

Audit 2026-11-28 A2 (standard P5). Card 01 predicted hidden cases 2 and 4
(U+00A3 and U+0939); it now asks for U+00E9 and U+20AC, which no case uses. By
hand from RFC 3629's templates and from Python's encoder: `C3 A9` and
`E2 82 AC`, which the reference `utf8Bytes` also returns. The reveal follows.
The contract is unchanged.

`pnpm lab computer-architecture-execution/text-encoding-and-memory-layout`
still fails all 8 cases. `pnpm subject:report` raises no new flag. No figure
changed.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 501 tests in 71 files,
none skipped, including the native drift check; 42 pages; 154 browser tests.

## Implementation record: ADR 0009 and the architecture audit fixes — 2026-11-28

`IMPLEMENTATION.md` ticks the ADR 0009 proof items (the six outline audits,
the create-subject dry run and the architecture audit) and its owner review,
merged in PR #12, and adds an entry for this branch's audit fixes. Owner review
and promotion stay open. The 2026-11-28 audit gains a resolution note: both of
its P2 findings were fixed afterwards on this branch.

Same command and environment as the first entry of 2026-11-25: zero type
errors, warnings or hints; formatting and lint passed; 501 tests in 71 files,
none skipped, including the native drift check; 42 pages; 154 browser tests.

## Operating Systems & Runtime Internals planning change — 2026-11-26

Applies the proposal the owner approved on 2026-11-25, with create-subject
Phase 4. The subject's single path section becomes ten chapter sections
(`os-kernel-boundary` through `os-go-runtime`) whose planned lists are the 38
approved page titles in drafting order; a YAML comment on each chapter keeps
the proposal's lesson slugs. The subject overview loses its six-chapter
sketch (C8) and now matches the planned pages (C7): Go joins Node.js and the
JVM as a case study, containers, signals and diagnostics are named, and three
claims no page teaches (JVM class loading, actors, heap dumps) are gone. The
proposal is marked approved, with the owner's final decisions in a dated
section; its original text is kept. No lesson exists yet, so no competency or
experiment is recorded as done.

Eight sources were registered for the pages the proposal marked ☐. Pages
opened on 2026-11-26, each read for its title, publisher and the section a
later lesson will cite: Brendan Gregg's USE Method and Flame Graphs, the
Node.js event-loop and "Don't Block the Event Loop" guides, libuv's design
overview, V8's "Trash talk", the contents of the JVM Specification SE 21, the
HotSpot GC Tuning Guide (Release 21) index, the JDK 21 `jcmd` manual, JEPs 439
and 444, Go's `runtime/proc.go` scheduler comment, the `runtime` package
documentation, the GC guide and the memory model. Claim-level reading happens
when each lesson cites them.

This run is not on the owner's WSL2 machine. It is a Claude Code cloud
container: a Firecracker microVM (KVM) with Linux 6.18.44-fc-v880, Ubuntu
24.04.5 and 4 vCPUs of an "Intel(R) Xeon(R) Processor @ 2.10GHz", working as
root. Its network proxy refused the documentation hosts until the owner
approved adding nine to the environment's allowed hosts (`man7.org`,
`pages.cs.wisc.edu`, `docs.kernel.org`, `www.brendangregg.com`,
`docs.libuv.org`, `v8.dev`, `docs.oracle.com`, `openjdk.org`, `go.dev`).
GCC 15.2.0-16ubuntu1 and binutils 2.46 were extracted from Ubuntu 26.04
packages with the setup scripts the next change adds; `PATH` put their
`objdump` and `nm` ahead of this host's binutils 2.42 for the unchanged
architecture runner. Chromium's libraries are all present here, so
`LD_LIBRARY_PATH` was not needed.

```sh
PLAYWRIGHT_PORT=4371 PATH=/tmp/anvaya-cc/bin:$PATH \
  ANVAYA_CC=/tmp/anvaya-cc/compiler ANVAYA_CC_ARM64=/tmp/anvaya-cc-arm64/compiler \
  pnpm verify
```

Zero type errors, warnings or hints; formatting and lint passed; 422 tests in
65 files, none skipped (the architecture native drift test ran); 39 pages;
144 browser tests, including the new chapter test on desktop and mobile. The
native drift check, run on its own, reported all 28 artifacts unchanged.
`pnpm subject:report operating-systems-runtime-internals`: 10 chapters, 38
planned pages, no flags. The change adds no figure; the built path and
subject pages were inspected for the ten chapter headings and their anchors,
and the existing catalog test scans the path page in both themes.

For the owner: the rewritten overview objectives, mechanisms, experiments
and competencies are agent drafts, and the ten `os-…` section IDs become
the chapters' anchors.

## Shared native runner — 2026-11-26

The platform change the owner decided on 2026-11-25, recorded in
[ADR 0010](adr/0010-shared-native-runner.md). `scripts/native.ts` is one
runner for every subject's native lab: it finds each tool from its variable,
generates twelve kinds of artifact (the architecture's six plus `strace`
traces, `javap` listings, Java and Go output, Go escape analysis and container
output), runs C, Java and Go checks, validates measurements, and reports every
tool as present or absent and every skipped item with its reason.
`verify-native.mjs` keeps its path and command and is now only the
architecture's registry; its `toolchain.json` moved to one entry per tool,
with the same identities. `labs/operating-systems-runtime-internals/native/`
holds the new subject's registry (empty until lesson 1), its toolchain record,
test and README. The two GCC setup scripts moved to `scripts/`, beside new
ones for strace, the JDK and Go, which share `scripts/ubuntu-packages.sh`.

Same container as the previous entry (Ubuntu 24.04, not the owner's 26.04).
All five setup scripts recreated their toolchains from empty folders:
GCC 15.2.0-16ubuntu1 with binutils 2.46 and the ARM64 cross-compiler,
strace 6.19 and Go 1.26.8 from Ubuntu 26.04 (`ANVAYA_UBUNTU_SUITE=resolute`),
and OpenJDK 21.0.13.1 from this host's own 24.04 suite
(`ANVAYA_UBUNTU_SUITE=noble`), because the 26.04 build needs glibc 2.42.
The first GCC folder reproduced 27 of the 28 artifacts: Ubuntu's GCC runs
`/usr/bin/x86_64-linux-gnu-as` and `-ld` by absolute path, so the host's
binutils 2.42 linked `scale-linked.txt` with its alignment NOPs in another
order. A specs file in the folder now points GCC at the extracted binutils
2.46; `-v` shows the 2.46 `as` and `ld` running, and all 28 compare the same.

The runner's tests (`tests/unit/native-runner.test.ts`) use stand-in tools,
so they run in every gate: tool detection and skip reasons, a `ptrace`
refusal, recording then comparing every artifact kind, a changed artifact, a
version mismatch that skips only the artifacts needing that tool, an absent
tool's recorded identity kept on `--record`, quick and recorded measurements
with their provenance, trace normalization and the listing helpers. Three
more run against the real JDK (`javap` shows `imul`; the program prints 42),
Go (`moved to heap: x`) and strace (process IDs become P1) when their
variables are set. The architecture registry run on its own: 28 artifacts
same, 8 checks, 5 measurements validated. With a tool removed it reports, for
example, `cc-arm64 is absent (ANVAYA_CC_ARM64 is not set)`; with this host's
`objdump` (2.42) on `PATH` instead of `ANVAYA_BINUTILS`, all 28 are skipped
with the differing identity. Docker's command line is installed here but no
daemon runs, so the runner reports Docker absent with the daemon's error.

```sh
PLAYWRIGHT_PORT=4371 \
  ANVAYA_CC=/tmp/anvaya-cc/compiler ANVAYA_BINUTILS=/tmp/anvaya-cc/bin \
  ANVAYA_CC_ARM64=/tmp/anvaya-cc-arm64/compiler \
  ANVAYA_STRACE=/tmp/anvaya-strace/strace \
  ANVAYA_JAVA_HOME=/tmp/anvaya-jdk/root/usr/lib/jvm/java-21-openjdk-amd64 \
  ANVAYA_GO=/tmp/anvaya-go/root/usr/lib/go-1.26/bin/go \
  pnpm verify
```

Zero type errors, warnings or hints; formatting and lint passed; 442 tests
passed and 1 skipped in 67 files (the skip is the Docker test, with
`ANVAYA_DOCKER` unset because no daemon runs here); 39 pages; 144 browser
tests. No content or figure changed, so no screenshots were taken.

For the owner: the moved GCC scripts now also extract binutils 2.46, so the
compiler wrapper no longer uses the system's `as` and `ld` on your machine
either (the same version there). Set `ANVAYA_BINUTILS=/tmp/anvaya-cc/bin`
with `ANVAYA_CC`, or the architecture listings are skipped if your system
binutils is not 2.46. Docker recordings need your machine.

## System calls lesson — 2026-11-26

Drafts `operating-systems-runtime-internals/system-calls`, the first page of
Chapter 1, with the draft-lesson skill; it moves from the chapter's planned
list to its lessons. The page follows a C library call through the kernel's
system-call table and back, shows the vDSO answering `clock_gettime` in the
process, and counts serve's system calls the way `strace -c` does. It
introduces `serve` (`labs/operating-systems-runtime-internals/native/serve.c`),
the subject's running example. The architecture hardware–software lesson now
links forward to it, and the catalog test's sidebar list includes the new
chapter.

Evidence, registered in `native/registry.ts` and run by the shared runner
with GCC 15.2 and strace 6.19: `numbers.txt` (system-call numbers from
`<sys/syscall.h>`), `serve-trace.txt` and `serve-missing-trace.txt` (serve's
own calls from its first `openat`, with and without its request file) are
drift-checked; `serve-strace.json` (`strace -f -C` of the whole run, with
strace's summary), `cost.json` and `cost-traced.json` (`cost.c`, fifteen
alternated rounds of `getpid` and `clock_gettime`, without and under strace)
are recordings. Each stores its date, tools, kernel, CPU and command; all were
made on 2026-11-26 in this Claude Code cloud container (Linux 6.18.44-fc-v880,
"Intel(R) Xeon(R) Processor @ 2.10GHz", KVM, 4 vCPUs, unpinned, as root),
not on the owner's WSL2 machine. The run counted 35 calls, 29 of them before
serve's own code and 1 error (`access` of `/etc/ld.so.preload`); `exit_group`
is in the trace but not in strace's summary; no `clock_gettime` appears.
Medians: `getpid` 90.4 ns and `clock_gettime` 29.1 ns; under strace 52.6 µs
and 29.6 ns. The tests assert only what the lesson says: `getpid` slower in
every round, a median ratio between 2.5 and 3.5 ("about three times"), every
traced `getpid` round over 100 times the slowest untraced one ("hundreds of
times"), and traced `clock_gettime` within 0.8–1.25 of untraced.

Model and tests: `trace.ts` parses the strace line forms the lesson uses
(returned, failed, unreturned, unfinished and resumed calls, signal and exit
lines) and refuses others with the line number, counts as `strace -c` does,
reads strace's summary table, and gives the call paths the figure draws.
Twelve model tests and nine hidden contract cases pass; `pnpm lab
operating-systems-runtime-internals/system-calls` fails all nine against the
starter. Independent checks: the model's count of serve's recorded run equals
strace's own summary row by row (calls and errors), and a separate Python
implementation written from the contract's wording agreed with all nine
hidden cases.

Sources opened on 2026-11-26 before citing: syscall(2), intro(2), vdso(7),
getpid(2), open(2), read(2), exit_group(2), stdin(3), ld.so(8), strace(1)
and ptrace(2) on man7.org (man-pages 6.19); the kernel documentation's
"Adding a New System Call" and "Kernel Entries"; OSTEP chapter 6. The
proposal found no fitting problem, and none is linked.

Same command as the previous entry, with `ANVAYA_STRACE`, `ANVAYA_JAVA_HOME`
and `ANVAYA_GO` set: zero type errors, warnings or hints; formatting and lint
passed; 464 tests passed and 1 skipped in 69 files (the Docker test); 41
pages; 148 browser tests, including the per-lesson checks with and without
JavaScript for this page. `pnpm subject:report
operating-systems-runtime-internals/system-calls`: no flags.

First-run failures and fixes: `perror` added `dup`, `fcntl` and `close`
calls whose behaviour belongs to the host's C library, so serve reports errors
with one `write`. serve first printed its process ID, which made the `write`
length depend on the ID's digits; it now uses `getpid` only to check for
PID 1. After a session restart, four-digit process IDs exposed that strace
pads the ID column to five characters, which the runner's normalization kept
(`P1  openat`); the runner now writes the label and one space, with a unit
test. The model first rejected the runner's `P1` labels, and said rax where
syscall(2) names eax for the number. The runner gained an expected exit
status for traced programs (serve's failure path exits 1) and names a
measured program in its recorded command. The study sidebar test expected one
subject label.

Visual review: `pnpm shots` captured the visible call-path figure at 1280 and
390 px in both themes and the page at 390 px without JavaScript; a scratch
script captured all three figures with every disclosure open. Review changed:
each call-path step on its own row with elbows where the call crosses into and
out of the kernel; the trace chart's names lost the prose inline-code boxes
and its bars stack under their labels on phones; the cost chart shows every
other axis label on phones; long trace lines in a disclosure widened the
chart's grid and overflowed the page until the grid's column was constrained.

For the owner: the bank-counter analogy comes from the approved proposal and
is close in spirit to the architecture lesson's service desk, though it is
used for the vDSO's limit rather than privilege. All timings are from a
virtual machine; the lesson gives ratios and says so. The statement that
strace -c leaves out `exit_group` is what the recording shows; the lesson
does not claim why.

## Processes lesson — 2026-11-26

Drafts `operating-systems-runtime-internals/processes`, Chapter 1's second
page, with the draft-lesson skill. The learner predicts the processes a
program builds with `fork`, `exec` and `wait`, steps through a launcher that
starts `serve`, and sees why every exited child is a zombie until its parent,
or whoever adopts it, waits. Figures: a lifecycle diagram drawn from the
model's `LIFECYCLE` table, the `ForkStepper` island over the model's events
(with a prediction of which process init adopts), and its events as a table
in a "Check after stepping" disclosure.

Evidence: `launcher.c` runs the model's `LAUNCHER` program on Linux, with
`serve` built beside it. It catches P3 as a zombie (`WNOWAIT`, then state `Z`
in `/proc/<pid>/stat`), shows `/proc/<pid>` gone after the reap, and makes
itself a child subreaper so the orphaned P5 comes to it. It prints P1 to P5,
not process IDs; the shared runner drift-checks `launcher-output.txt`, which
was the same on three consecutive runs. The runner's `output` kind gained
`programs`, other C programs built into the working folder, with a unit test.

Model and tests: `process.ts` simulates fork, exec (successful or missing),
wait (oldest unreaped child), exit and pause, names children in reading order
so the result does not depend on the scheduler, and refuses statuses outside
0–255 and unknown actions. Nine model tests (including the practice card's
answer) and ten hidden contract cases pass; `pnpm lab
operating-systems-runtime-internals/processes` fails all ten against the
starter. Independent checks: the model's statuses and ends agree with the
recorded launcher, and a separate Python implementation that runs the newest
process first passed all ten hidden cases through the contracts themselves.
Two component tests cover the stepper (a zombie before its reap, the scored
adoption prediction, reset), and a new `tests/e2e/operating-systems.spec.ts`
steps it by keyboard.

Sources opened on 2026-11-26 before citing: OSTEP chapter 5 (the process
API); fork(2) (including its copy-on-write note), execve(2), \_exit(2),
wait(2), PR_SET_CHILD_SUBREAPER(2const), proc_pid_stat(5) and
pid_namespaces(7) on man7.org. No fitting problem exists in the registered
bank; none is linked.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 486 tests passed and 1 skipped in 72 files (the
Docker test); 42 pages; 154 browser tests. `pnpm subject:report
operating-systems-runtime-internals/processes`: no flags.

First-run failures and fixes: the first gate run failed four search tests on
both projects. Pagefind also matches an indexed word that begins the query,
and the lesson's zombie state, a lone "Z", made the tests' empty query
`zzqqxv` match it; probing every first letter showed that a query starting
with "a" never matches, so both tests now search for `aqqjjxv`, with a comment
saying why. Earlier, the model left an adopted child that exited later as a
zombie and P1 unreaped; both are reaped now, as in Linux.

Visual review: `pnpm shots` captured the lifecycle figure and the stepper at
1280 and 390 px in both themes and the page without JavaScript; a scratch
script captured the stepper after the first zombie and after the adoption,
and the event table, in both widths and themes. No overflow; the review found
nothing to change.

For the owner: the model sends orphans to init, while the recording uses a
subreaper; the lesson says so. "Exits with 127 after a failed exec" is
`launcher.c`'s own choice, not a rule the lesson states. Whether a container
runtime starts a small init as PID 1 is left to the containers chapter.

## Threads lesson — 2026-11-26

Drafts `operating-systems-runtime-internals/threads`, Chapter 1's third page,
with the draft-lesson skill. The learner says what two threads of one process
share and what each keeps, contrasts it with what a forked child copies, and
reads a process's threads from `/proc`. Figures: two address-space panels
(threads against parent and child) and the full sharing table, both drawn
from the model's `RESOURCES`; the table sits in the first practice card's
"Check after attempting" disclosure so it does not give the answers away.

Evidence: `share.c` starts a second thread T and, while T still runs, forks
a child. Each reads `/proc/thread-self/status` and uses a global and a file
descriptor. It prints comparisons and counts, never IDs, so
`share-output.txt` is the same on every run; the shared runner builds it with
`-pthread` and drift-checks it. It shows T with the main thread's process ID
and its own thread ID, the main thread reading T's 42, descriptor 7 shared by
the threads and copied into the child, the child's 7 and descriptor 8
staying in the child, and the child having one thread.

Model and tests: `sharing.ts` classifies twelve resources as shared, copied
or separate for a new thread and for a forked child, each with the manual
page that says so, and throws a `RangeError` for anything else. Six model
tests pass, including one that checks the model against `share-output.txt`
and the practice card's answer; nine hidden contract cases pass; `pnpm lab
operating-systems-runtime-internals/threads` fails all nine against the
starter. Independent checks: the recorded program for memory, descriptors,
process and thread IDs; pthreads(7), pthread_create(3), fork(2) and signal(7)
for the rest.

Sources opened on 2026-11-26 before citing: pthreads(7), clone(2),
pthread_create(3), fork(2), signal(7), gettid(2), proc_pid_status(5) and
proc_pid_task(5) on man7.org. No fitting problem exists in the registered
bank; none is linked.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 501 tests passed and 1 skipped in 74 files (the
Docker test); 43 pages; 158 browser tests. `pnpm subject:report
operating-systems-runtime-internals/threads`: no flags.

Visual review: `pnpm shots` captured both figures at 1280 and 390 px in both
themes and the page without JavaScript; a scratch script captured the table
inside its disclosure. No page overflow; on phones the table scrolls inside
its labelled, focusable region.

For the owner: the office analogy; the twelve resources chosen; "CPU time
used" classed as shared for threads (the process's total) and separate for a
child; NPTL's per-thread nice value, which the lesson mentions and the
scheduling lesson uses.

## Scheduling lesson — 2026-11-28

Drafts `operating-systems-runtime-internals/scheduling`, Chapter 1's fourth
page, with the draft-lesson skill. The learner computes the order and CPU
shares a weighted fair scheduler gives busy and sleeping tasks, sees nice
values become weights, and compares the model with what Linux did on one
pinned CPU. Figures: the `SchedStepper` island over the model's decisions
for the running example (a prediction before each decision), the same
decisions as a table in a "Check after stepping" disclosure, a
millisecond-by-millisecond timeline computed by the model, and the
recording's shares and wake-up delays.

Evidence: `fair.c` pins its children to one CPU (`sched_setaffinity`, no
privilege), runs busy pairs at nice 0/0 and 0/5 for 2 s each and reads
their CPU time with `wait4`, then times 100 wake-ups of a process that sleeps
until every 10 ms mark (timer slack 1 ns), alone and beside a busy process.
Five rounds, orders swapped each round, recorded through the shared runner as
`fair.json` on 2026-11-28 in the cloud container (Linux 6.18.44, KVM, 4
vCPUs), not on the owner's WSL2 machine. The second busy process received
24.67–24.76% at nice 5 (model 24.65%) and 49.94–50.07% at nice 0. Alone, the
median wake-up was 114 µs late and none reached 1 ms; beside the busy
process the median was 36 µs, and 128 of 500 waited 2–5 ms (one 9 ms). An
earlier exploratory run during a gate showed the same pattern with more
noise and was discarded.

Model and tests: `fair.ts` runs tasks millisecond by millisecond: weights
from the kernel table in OSTEP chapter 9, vruntime in whole nanoseconds,
decisions at slice ends, sleeps and idle wake-ups, lowest vruntime first with
ties to the task that ran longest ago, and a waking task placed at the
larger of its own vruntime and the lowest runnable one. Eight model tests
pass, including a decision sequence for nice 0 against nice 5 computed by
hand in the test (the independent check), convergence to the weights' shares
over 3 s, and agreement with the recording's shares and the shape of its
wake-ups; eleven hidden contract cases pass; `pnpm lab
operating-systems-runtime-internals/scheduling` fails all eleven against the
starter. Two component tests cover the stepper and a keyboard test in
`tests/e2e/operating-systems.spec.ts` steps it.

Sources opened on 2026-11-26 and 2026-11-28 before citing: OSTEP chapters 7
and 9; sched(7), getpriority(2), sched_setaffinity(2) and
PR_SET_TIMERSLACK(2const) on man7.org; the kernel's EEVDF and CFS pages on
docs.kernel.org. No fitting problem exists in the registered bank; none is
linked.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 522 tests passed and 1 skipped in 77 files (the
Docker test); 44 pages; 164 browser tests. `pnpm subject:report
operating-systems-runtime-internals/scheduling`: no flags.

First-run failures and fixes: `astro check` failed on `FairRecording.astro`
because a comment with an odd number of apostrophes and a non-null assertion
before a division (`x! / y`) made the compiler misread the frontmatter; the
comment was reworded and the divisions rewritten. The lesson first listed a
skill (`performance`) that is not in the catalog; the build named it.

Visual review: `pnpm shots` captured the stepper, the timeline and the
recording at 1280 and 390 px in both themes and the page without
JavaScript; a scratch script captured the stepper after three decisions at
both widths. No overflow; the intro text of the stepper was rewritten after
review.

For the owner: the kitchen analogy; the model's wake rule follows OSTEP's
CFS description, not EEVDF, and the lesson says so; "an idle CPU probably
first had to leave a power-saving state" is a hypothesis, marked as such;
the 2–5 ms waits are described, not explained, because explaining which
wake-ups wait needs the kernel source; the recording comes from a VM.

## Context switches lesson — 2026-11-28

Drafts `operating-systems-runtime-internals/context-switches`, the last page
of Chapter 1, with the draft-lesson skill. The learner says what a switch
saves and restores and what it costs indirectly, tells voluntary from
involuntary switches in `/proc`, and estimates one switch's cost from a
recorded ping-pong. Figures: one round trip of the ping-pong from the
model's `ROUND_TRIP` steps, and the recorded per-switch estimates for two
processes and two threads with the model's median and p90, inside the
prediction's "Check after predicting" disclosure.

Evidence: `switch.c` follows OSTEP chapter 6's lmbench method. Pinned to one
CPU, it times 15 batches of 100,000 round trips of the pipe work alone, a
parent and forked child, and two threads, rotating the order every batch,
checks every byte, and reads the measuring thread's switch counts from
`/proc/thread-self/status`. Recorded through the shared runner as
`switch.json` on 2026-11-28 in the cloud container (Linux 6.18.44, KVM, 4
vCPUs), not on the owner's WSL2 machine. Per switch: processes median
1,211 ns, p90 1,464 ns; threads median 1,022 ns, p90 1,253 ns; batches
spread over 680–1,480 ns. Voluntary plus involuntary switches equalled the
round trips (to within 1) in every batch, 56% voluntary. A smoke run during
the scheduling gate showed the same split and was discarded.

Model and tests: `switches.ts` turns each batch into (ping-pong − pipe) / 2
and summarizes with the measuring-performance lab's `summarize`, so the
median and nearest-rank p90 follow that convention. Five model tests pass,
including a hand computation on the first three recorded batches (the
independent check) and the recording's one-switch-per-trip relationship;
nine hidden contract cases pass; `pnpm lab
operating-systems-runtime-internals/context-switches` fails all nine against
the starter. The scheduling lesson now links here.

Sources opened on 2026-11-28 before citing: OSTEP chapters 6, 19 and 26;
proc_pid_status(5) and sched_setaffinity(2) on man7.org. No fitting problem
exists in the registered bank; none is linked.

Same command as the previous entry: zero type errors, warnings or hints;
formatting and lint passed; 536 tests passed and 1 skipped in 79 files (the
Docker test); 45 pages; 168 browser tests. `pnpm subject:report
operating-systems-runtime-internals/context-switches`: no flags.

Visual review: `pnpm shots` captured the round-trip figure at 1280 and 390 px
in both themes and the page without JavaScript; a scratch script captured
both figures with disclosures open. No overflow. Review fixed the step
badges, which stretched over two-line steps, and the cost figure's key,
which wrapped apart on phones.

For the owner: the shared-desk analogy; "the likely reason" for involuntary
switches (the woken partner preempting the writer before its read) is a
hypothesis; the thread-versus-process gap is small and from a VM; the
ConceptCheck's unpinned result is described, not measured.

## Chapter 1 audit — 2026-11-28

Audits Chapter 1 of Operating Systems & Runtime Internals (`os-kernel-boundary`)
at 0189335 with the audit-subject skill and records the result in
`docs/reviews/operating-systems-runtime-internals-chapter-1-audit-2026-11-28.md`;
adds the chapter's entry to `IMPLEMENTATION.md`. No lesson changes.

Inventory: `pnpm subject:report
operating-systems-runtime-internals#os-kernel-boundary` reported five lessons
(20–30 minutes each, 48 hidden contract cases, every figure computed from a
lab) and no flags. The audit read all five lessons, labs, READMEs and their
verification entries, and scored every standard ID: P0 0, P1 0, P2 1 (the
running thread fades after the processes page), P3 4 (a close analogy, no
checksum field in the measurements, one loosely rounded interview answer,
owner-machine recordings still to do). With no P0 or P1 findings, nothing was
fixed; the rest is listed for the owner. One standard feedback item proposes
that E4 accept an asserted result in place of a checksum.

Same command as the previous entry, run on this change: zero type errors,
warnings or hints;
formatting and lint passed; 536 tests passed and 1 skipped; 45 pages; 168
browser tests.

## Merge main into the architecture branch — 2026-12-02

Merges `origin/main` at `4fee9b0` (PR #15, Operating Systems Chapter 1 and the
shared native runner) into `claude/keen-cori-fhut8i` for PR #16. Only
`IMPLEMENTATION.md` and this file conflicted, because both branches appended
sections. Both sides are kept: this branch's ticked ADR 0009 items and audit
fixes section come first, then main's Operating Systems Chapter 1 section, and
here every entry from both branches. No lesson, lab or component conflicted.

`pnpm verify` with `PLAYWRIGHT_PORT`, `LD_LIBRARY_PATH`, `ANVAYA_CC`,
`ANVAYA_CC_ARM64` and `ANVAYA_BINUTILS` (binutils 2.46), plus the tools main
added: `ANVAYA_STRACE` (strace 6.19), `ANVAYA_JAVA_HOME` (OpenJDK 21) and
`ANVAYA_GO` (Go 1.26), set up with the scripts in `verify-change.md`. Results:
zero type errors, warnings or hints; formatting and lint passed; 615 tests
passed and 1 skipped in 85 files; 48 pages; 180 browser tests. The skipped test
is the Operating Systems native lab's Docker check: this container has no
Docker daemon, so `ANVAYA_DOCKER` is unset and the runner skipped the artifacts
that need Docker. No drift comparison was skipped.

## Page tables lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/page-tables`, the first page of
Chapter 2 (Memory), with the draft-lesson skill; it moves from the chapter's
planned list to its lessons. The learner splits an x86-64 address into four
9-bit indices and an offset, steps a four-level walk to a physical address or
a fault, and counts the tables a set of pages needs, to see why a sparse
128 TiB address space costs kilobytes of tables. The page owns the
multi-level walk; the TLB and its cost stay with architecture's
access-time-and-translation lesson, which now links here instead of to the
subject overview, and the context-switches lesson links here where it says
the page tables change. The catalog test's sidebar list includes the Memory
chapter.

Evidence: `tables.c` maps a fresh region at 16 TiB with
`MAP_FIXED_NOREPLACE`, far from every other mapping, sets `MADV_NOHUGEPAGE`,
writes one byte in each of 512 pages spaced 4 KiB, 2 MiB and 1 GiB apart,
checks every byte, and reads `VmPTE` from `/proc/self/status` before and
after, rotating the order each round. It reads counters and times nothing.
Recorded through the shared runner as `tables.json` (five rounds) on
2026-12-02 in the cloud container (Linux 6.18.44-fc-v1098, "Intel(R) Xeon(R)
Processor @ 2.30GHz", KVM, 4 vCPUs, no five-level paging, transparent huge
pages in `madvise` mode, run as root although nothing in it needs root), not
on the owner's WSL2 machine. Every round added 12, 2,056 and 4,100 KiB, from
48 KiB before. A first trial without a fixed address added 4 KiB for the
packed layout, because its region shared a page directory with nearby
libraries; the fixed address removed that.

Model and tests: `paging.ts` splits addresses, walks tables with rights
combined across levels (user checked before write), maps 2 MiB and 1 GiB
pages at levels 2 and 3, refuses malformed tables, and counts the tables a
set of pages needs (`tablesFor`). Fifteen model tests pass, including the
split of 0x7fffffffe010 worked by hand, practice card 02's answer (eleven
tables), and that every recorded round added exactly `tablesFor`'s count
× 4 KiB (the independent check against the kernel). Ten hidden contract cases
pass; `pnpm lab operating-systems-runtime-internals/page-tables` fails all
ten against the starter. A separate Python implementation written from the
contract's wording, indexing with bit masks rather than division, agreed with
all ten.

Sources opened on 2026-12-02 before citing: OSTEP chapters 18, 19 and 20;
the kernel's Page Tables, memory concepts and x86-64 memory map pages;
proc_pid_status(5), mmap(2) and madvise(2) on man7.org. No problem in the
registered bank applies a page walk; none is linked.

Command: `pnpm verify` with `PLAYWRIGHT_PORT=4371`, `ANVAYA_CC`,
`ANVAYA_BINUTILS`, `ANVAYA_CC_ARM64`, `ANVAYA_STRACE`, `ANVAYA_JAVA_HOME` and
`ANVAYA_GO` set (toolchains extracted with the setup scripts; Chromium needed
no extra libraries here). `ANVAYA_DOCKER` is unset: the Docker client is
installed but no daemon runs in this container, so the Docker test is
skipped. Results are in the next paragraph.

Results: zero type errors, warnings or hints; formatting and lint passed; 643
tests passed and 1 skipped in 88 files (the Docker test); 49 pages; 186
browser tests, including the per-lesson checks with and without JavaScript
for this page and the stepper's keyboard test. `pnpm subject:report
operating-systems-runtime-internals/page-tables`: no flags.

First-run failures and fixes: the first gate failed formatting on lesson 7
files in progress, which were moved out of the tree for this commit. The
stepper first listed only the levels a walk would read, which gave away
where a fault would stop; it now always shows four levels and marks unread
ones after the walk. The prose first credited the context-switches lesson
with changing CR3, which it never named; it now says what that lesson found.

Visual review: `pnpm shots` captured the address-split figure and the
stepper at 1280 and 390 px in both themes and the page at 390 px without
JavaScript; a scratch script captured both disclosure figures and three
finished walks (a write to read-only code, a huge page, a missing level) at
the same widths and themes, with no overflow or page errors. Review kept
each bit range on one line in the split figure and stopped the walk table's
cells wrapping into fragments on phones, so the labelled region scrolls
instead.

For the owner: the company-desk analogy; the address space in the stepper
and its frame numbers are illustrative (said in the caption); the claim that
a fault on an allowed access is filled in and retried, and that others
become segmentation faults, is stated at OSTEP's level of detail and
previews the next page; the recording is from a VM whose kernel differs from
WSL2's.

## Page faults lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/page-faults`, the second page of
Chapter 2, with the draft-lesson skill. The learner sorts faults on private
memory into demand zero, copy-on-write and file pages, counts minor and major
faults for a sequence of reads, writes and forks, follows copy-on-write
through a fork in a figure of page-to-frame snapshots from the model, and sees
why overcommit lets an allocation succeed and the OOM killer fail the process
later. The page-tables lesson now links here for the faults it previews, and
the processes lesson links here where its hook promised copy-on-write.

Evidence: `faults.c` runs the model's steps on 64 pages for three rounds and
counts its own faults with getrusage: reading new pages, writing them,
writing other new pages twice, a child reading and writing inherited pages,
the parent writing after the child exits, and reading a 64-page file after
dropping its cached pages with `POSIX_FADV_DONTNEED`, readahead off with
`MADV_RANDOM`. Every step reads the counters through one function, twice,
before it starts. `overcommit.c` asks for one region of twice the RAM and four
of three quarters each and touches none. Both read counters and time nothing.
Recorded through the shared runner as `faults.json` and `overcommit.json` on
2026-12-02 at 05:55 UTC in the cloud container (Linux 6.18.44-fc-v1098, KVM,
4 vCPUs, 15.7 GiB RAM, no swap, `vm.overcommit_memory` 0, ext4), not on the
owner's WSL2 machine, after waiting for the load average to fall below 0.5
(an earlier recording made just after a gate was replaced). Every round: 64,
64, 64, 0, 0, 64 and 64 minor faults and 64 major faults for the file;
overcommit refused twice the RAM, granted all four regions (47.1 GiB, three
times the RAM) with 1.6 MiB resident.

Model and tests: `faults.ts` models the zero page, new frames, copies and
reuse after fork, fork's write-protection of both processes, exit, and file
pages from the page cache, and records each event's page-to-frame snapshot for
the figure. Seventeen model tests pass, including card 01's and card 02's
answers, that every recorded step of every round took exactly the model's
counts (the independent check against the kernel), and the overcommit
recording's refused and granted requests, its threefold reservation and its
resident size under 2 MiB. Eleven hidden contract cases pass; `pnpm lab
operating-systems-runtime-internals/page-faults` fails all eleven against the
starter. A separate Python implementation that tracks each frame's holders
instead of a count agreed with all eleven.

Sources opened on 2026-12-02 before citing: OSTEP chapters 21 and 23; the
kernel's memory concepts, Overcommit Accounting and vm sysctl pages; fork(2),
getrusage(2), proc_pid_stat(5), ps(1), proc_sys_vm(5), posix_fadvise(2) and
madvise(2) on man7.org. No problem in the registered bank applies copy-on-write
or fault counting; none is linked.

Same command as the previous entry. Results are in the next paragraph.

Results: zero type errors, warnings or hints; formatting and lint passed; 666
tests passed and 1 skipped in 90 files (the Docker test); 50 pages; 190
browser tests. `pnpm subject:report
operating-systems-runtime-internals/page-faults`: no flags.

First-run failures and fixes: the first trial of `faults.c` counted one extra
fault after each fork, from the copy-on-write stack and counters; reading the
counters through one shared function twice before each step removed it, and
child output needed `fflush` before `_exit`. The first gate failed two search
tests (desktop and mobile each): "memory" now matches more than the twenty
results the search page shows, so the Arrays lesson fell off the list. Both
tests now search for "arrays", which still proves that search reaches an
indexed lesson. The copy-on-write figure first picked P1's write from before
the fork.

Visual review: `pnpm shots` captured the copy-on-write figure at 1280 and 390
px in both themes and the page at 390 px without JavaScript; a scratch script
captured the fault-count table and the overcommit bars with their disclosures
open at the same widths and themes, with no overflow or page errors. Review
widened the fault table's row headers, which wrapped to one word per line on
phones; the table scrolls in its labelled region.

For the owner: the recipe-binder analogy; the statement that fork copies no
file-page entries is what the model assumes and what an exploratory run
showed (a child faulted cached file pages in again), not a cited claim; the
lesson notes, without measuring, that readahead would lower the major count;
the ConceptCheck's outcome (the OOM killer, not an error) follows the cited
documentation and was not run, to avoid exhausting the machine.

## Resident memory lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/resident-memory`, the third page of
Chapter 2, with the draft-lesson skill. The learner computes RSS, PSS and USS
for processes that share pages, reads a process's smaps to see what it really
costs, and reads MemFree, MemAvailable and Cached in `/proc/meminfo` to see
where read file data goes. Figures: an illustrative launcher and two workers
page by page with the model's three totals; the recorded smaps of four
processes; and the recorded meminfo changes, the last two inside "Check after
predicting" disclosures. The page-tables and page-faults lessons now link
here where they mention virtual size and resident memory.

Evidence: `rss.c` maps a 256-page file in P1 and reads it, writes 256
anonymous pages, forks P2 to P4, has each child read both mappings and P4
write the first 128 anonymous pages, and reads both mappings' smaps counters
for all four processes while they are alive. `cache.c` writes a 64 MiB file,
drops it from the page cache, reads it with `read()` and drops it again,
reading `/proc/meminfo` at each moment, five rounds. Both read counters and
time nothing. Recorded through the shared runner as `rss.json` and
`cache.json` on 2026-12-02 at 06:08 UTC in the cloud container (Linux
6.18.44-fc-v1098, KVM, 4 vCPUs, ext4), not on the owner's WSL2 machine,
after the load average fell below 0.5. smaps: every process 1,024 KiB RSS for
both mappings; PSS 256 KiB for the file, 298 KiB for P1 to P3's anonymous
pages and 640 KiB for P4, whose 512 KiB of copies were private dirty. meminfo:
every round Cached rose by 64.0 MiB, MemFree fell by 62.0–63.2 MiB,
MemAvailable rose by 0.8–2.0 MiB, and dropping the file restored Cached
exactly. A trial of `cache.c` during a gate run showed one round's Cached rise
short by 15%, which is why the recording waited for an idle machine.

Model and tests: `rss.ts` computes RSS, PSS (the exact total rounded down
once) and USS from page lists. Nine model tests pass, including card 01's
answer, PSS summing to the pages in memory less rounding, the model's RSS, PSS
and USS against every smaps record (the independent check against the
kernel), and the meminfo relationships the lesson states: Cached up and
MemFree down by 90–110% of the file, MemAvailable within 5% of it, and Cached
back within 5% after the drop. Nine hidden contract cases pass; `pnpm lab
operating-systems-runtime-internals/resident-memory` fails all nine against
the starter. A separate Python implementation using exact fractions agreed
with all nine.

Sources opened on 2026-12-02 before citing: the kernel's The /proc
filesystem and memory concepts pages; proc_pid_smaps(5), proc_pid_status(5),
proc_meminfo(5) and posix_fadvise(2) on man7.org. No problem in the
registered bank applies these counters; none is linked.

Same command as the previous entry. Results are in the next paragraph.

Results: zero type errors, warnings or hints; formatting and lint passed; 684
tests passed and 1 skipped in 92 files (the Docker test); 51 pages; 194
browser tests. `pnpm subject:report
operating-systems-runtime-internals/resident-memory`: no flags.

Visual review: `pnpm shots` captured the shared-pages figure at 1280 and 390
px in both themes and the page at 390 px without JavaScript; a scratch script
captured the smaps bars and the meminfo changes with their disclosures open at
the same widths and themes, with no overflow or page errors. Review replaced
the meminfo table, which a global minimum table width pushed past the column
on phones, with a list that stacks.

For the owner: the shared-flat analogy; "USS" is a common name, not a kernel
field (the lesson says so); the launcher-and-workers figure is illustrative;
MemAvailable's behaviour is shown on an idle VM with no swap, and the
ConceptCheck's server is described, not measured.

## Allocators lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/allocators`, the last page of
Chapter 2, with the draft-lesson skill. The learner traces malloc and free
through a toy size-class allocator in a stepper (static table behind "Check
after stepping"), sees one live block keep its page, and reads a glibc
recording in which freeing nearly every block leaves the resident size
unchanged until `malloc_trim`. Fragmentation's definitions stay with
architecture's stack-and-heap lesson, which now links here; the page-faults
lesson's forward reference to this page is now a link.

Evidence: `heap.c` measures glibc's own `malloc`, not the model. In each of
five fresh child processes it writes 200,000 blocks of 64 bytes, frees all but
every 64th, calls `malloc_trim(0)`, frees the rest, trims again, then writes
and frees one 8 MiB block, reading its resident size from `/proc/self/statm`
after each step. It reads counters and times nothing; the C library's version
(2.39, the host's) is part of the recording. Recorded through the shared
runner as `heap.json` on 2026-12-02 at 06:17 UTC in the cloud container
(Linux 6.18.44-fc-v1098, KVM, 4 vCPUs), not on the owner's WSL2 machine, after
the load average fell below 0.5. Every round: 0.9 MiB at the start, 18.1 MiB
after the allocations and after freeing 63 of 64, 15.0 MiB after the first
trim and after freeing the rest, 2.8 MiB after the second trim, 10.9 MiB with
the 8 MiB block and 2.9 MiB after freeing it.

Model and tests: `heap.ts` rounds requests to power-of-two classes, carves
4 KiB pages in address order, reuses the newest freed slot, returns an
emptied page (dropping its slots from the free list) and reuses the lowest
returned address, maps large requests on their own pages, and fails requests
past a page limit with null. Thirteen model tests pass, including card 01's
answer and the glibc relationships the lesson states: the resident size
unchanged after freeing 63 of 64 blocks and after freeing the rest, over 75%
of the growth kept until the second trim and under 25% after it, and the
8 MiB block's pages added within 5% and returned within 5%, every round. Ten
hidden contract cases pass; `pnpm lab
operating-systems-runtime-internals/allocators` fails all ten against the
starter. A separate Python implementation written from the contract's
wording agreed with all ten.

Sources opened on 2026-12-02 before citing: OSTEP chapter 17; malloc(3),
mallopt(3), malloc_trim(3) and brk(2) on man7.org. No problem in the
registered bank applies a size-class allocator; none is linked.

Same command as the previous entry. Results: zero type errors, warnings or hints; formatting and lint passed;
709 tests passed and 1 skipped in 95 files (the Docker test); 52 pages; 200
browser tests. `pnpm subject:report
operating-systems-runtime-internals/allocators`: no flags.

First-run failures and fixes: the first gate failed the per-lesson browser
checks for this page (four tests, desktop and mobile, with and without
JavaScript), because both of its figures sat inside disclosures and none was
visible; a size-class figure computed with the model's `classFor` now sits in
the mechanism section, with request sizes that card 01 does not use. The
model's first example labelled the reused
slot r126; it was r127's, and the label is now computed. A parameter property
in the model's class was not erasable syntax for Node's type stripping. Two
interview and code-comment mentions of named production allocators had no
opened source and were removed.

Visual review: `pnpm shots` captured the size-class figure and the stepper at 1280 and 390 px in both
themes and the page at 390 px without JavaScript; a scratch script captured
the stepper after eight calls and at the end, and the call table and glibc
chart with their disclosures open, at the same widths and themes, with no
overflow or page errors. Review gave the slot grid eight columns on phones and
taller cells, so slot letters no longer crowd, and made the size-class
figure say "1 byte".

For the owner: the car-park analogy; the toy allocator's rules are chosen for
teaching and say so; why glibc returned nothing after every block was freed
is labelled a hypothesis (small freed blocks held in caches not yet merged
into the top of the heap); the glibc recording is from glibc 2.39 on a VM, and
other versions or allocators may return memory at different steps.

## Page tables: an analogy of its own — 2026-12-02

Replaces the page-tables hook's company-desk analogy with a library
catalogue number (floor, aisle, shelf, book), found in this chapter's
self-review: the threads and context-switches lessons already use desks, the
overlap Chapter 1's audit flagged (F2). The "stops at" sentence keeps the
same limit, the cost of reading each level's table from memory. No other
change.

Same command as the previous entry. Results are in the next paragraph.

Results: zero type errors, warnings or hints; formatting and lint passed; 709
tests passed and 1 skipped in 95 files (the Docker test); 52 pages; 200
browser tests.

## Chapter 2 audit — 2026-12-02

Audits Chapter 2 of Operating Systems & Runtime Internals (`os-memory`) at
d9b10a4 with the audit-subject skill and records the result in
`docs/reviews/operating-systems-runtime-internals-chapter-2-audit-2026-12-02.md`;
adds the chapter's entry to `IMPLEMENTATION.md` and aligns the subject
overview's memory experiment, which named `mmap` and `vmstat`, with what the
lessons recorded (C7). No lesson changes.

Inventory: `pnpm subject:report
operating-systems-runtime-internals#os-memory` at d9b10a4: four lessons, 100
minutes, 40 hidden contract cases, 14 figures all computed from labs, four
verified outputs all asserted, no flags. The audit read every lesson, lab,
README and verification entry of the chapter and scored every standard ID:
P0 0, P1 0, P2 0, P3 4 (the running thread loosens on the allocators page,
the allocator lab has no coalescing case the proposal named, one file-page
detail rests on an exploratory run, owner-machine recordings still to do).
With no P0 or P1 findings, nothing else was fixed; the rest is listed for the
owner.

Same command as the previous entry. Results are in the next paragraph.

Results: zero type errors, warnings or hints; formatting and lint passed; 709
tests passed and 1 skipped in 95 files (the Docker test); 52 pages; 200
browser tests.

## Race conditions lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/race-conditions`, the first page of
Chapter 3 (Concurrency and synchronization), on a branch built on Chapter 2's.
The learner sees two server workers book the last seat with check-then-act,
schedules them step by step in an interleaving explorer (unlocked and
locked), finds the critical section, and reads a real recording in which the
race is rare. The lost `counter++` stays with architecture's multicore lesson,
which now links here instead of to the subject overview; the threads lesson
links here where it says threads share memory. The catalog test's sidebar
list includes the new chapter.

Evidence: `booking.c` runs two threads pinned to two CPUs, released together
by a barrier each trial, that book one seat with relaxed C atomic loads and
stores, so the program has no data race in C's sense. Three variants rotate
in blocks of 1,000 trials: acting right after the check, spinning 2,000 empty
iterations between check and act, and doing that under a mutex. Every trial
is checked to end with one or two bookings and zero seats. It counts outcomes
and times nothing. Recorded through the shared runner as `booking.json`
(five rounds of 20,000 trials per variant) on 2026-12-02 at 06:41 UTC in the
cloud container (Linux 6.18.44-fc-v1098, KVM, 4 vCPUs), not on the owner's
WSL2 machine, after the load average fell below 0.5. Oversold: adjacent 13 in
100,000 (2, 1, 2, 5, 3 by round); with work 353 (51, 66, 47, 115, 74); locked 0.

Model and tests: `race.ts` enumerates every schedule of threads made of
indivisible load, store, write, add, conditional-skip, lock and unlock steps,
with outcomes grouped and one example schedule each. For the booking, 240 of
246 unlocked schedules oversell and the two locked schedules never do. Eleven
model tests pass, including replaying the oversold example schedule, card 01's
answer, and what the lesson states about the recording: no oversold trial
under the lock, more with work than without in every round, under 1% either
way, and about 1 in 8,000 when acting at once (between 1 in 10,000 and 1 in
6,500). Eleven hidden contract cases pass; `pnpm lab
operating-systems-runtime-internals/race-conditions` fails all eleven against
the starter. A separate Python implementation that searches states
breadth-first agreed with all eleven.

Sources opened on 2026-12-02 before citing: OSTEP chapters 26, 28 and 32;
pthread_setaffinity_np(3) on man7.org. OSTEP treats "race condition" and
"data race" as one term, so the lesson does not draw a sharper line between
them than "no data race in C's sense", which the architecture lesson
introduced. No problem in the registered bank applies check-then-act; none is
linked.

Same command as the previous entry. Results: zero type errors, warnings or hints; formatting and lint passed;
733 tests passed and 1 skipped in 98 files (the Docker test); 53 pages; 206
browser tests. `pnpm subject:report
operating-systems-runtime-internals/race-conditions`: no flags.

First-run failures and fixes: `correctness-reasoning` is not a registered
skill and was replaced. A type check found a destructured pair that could be
undefined in a test. The explorer first showed "found N of 3", which hinted at
the number of outcomes before the prediction; it now shows the count found
and says when all are found. Its version radios rendered oversized under the
global input styles and became a select. The booking program first counted
only adjacent check and act, which oversold 6 times in 60,000 trials with one
round at zero, so a variant with work between check and act was added.

Visual review: `pnpm shots` captured the critical-section figure and the
explorer at 1280 and 390 px in both themes and the page at 390 px without
JavaScript; a scratch script captured the explorer mid-schedule, after an
oversell and in the locked version holding the lock, and both disclosure
figures, at the same widths and themes, with no overflow or page errors.
Review turned the outcomes table, which cut off on phones, into a list.

For the owner: the ticket-agents analogy; the model counts possible
schedules, not likely ones, and the lesson says so; how often the race shows
depends on the machine, and only "never under the lock" is claimed to carry
over; card 02's single-flight fix is described, not tested.

## Mutexes lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/mutexes`, the second page of
Chapter 3, with the draft-lesson skill. The learner follows a three-state
futex mutex through its fast paths in user space and its slow paths in the
kernel, counts the system calls three threads make, and reads a recording of
what contention costs per lock use from one to eight threads. The
race-conditions lesson now links here where it promised how a lock waits.

Evidence: `contend.c` starts 1, 2, 4 or 8 threads together at a barrier, in
an order that rotates each round; each locks one pthread mutex, adds one to a
shared counter and unlocks, 200,000 times. It checks the counter and reads
the process's context switches with `getrusage`. Recorded through the shared
runner as `contend.json` (15 rounds), and under `strace -f -c -e trace=futex`
as `futex-1.json` and `futex-4.json` (one round of 20,000 pairs per thread
with one and with four threads), on 2026-12-02 at 06:54 UTC in the cloud
container (Linux 6.18.44-fc-v1098, KVM, 4 vCPUs, unpinned), not on the owner's
WSL2 machine, after the load average fell below 0.5. Medians per pair: 13.9
ns alone, 47.6, 35.4 and 34.4 ns with 2, 4 and 8 threads. Median switches per
run: 1, 1,202, 3,376 and 7,416 voluntary; 0, 0, 2 and 2,797 involuntary.
futex calls under strace: 2 with one thread, 87 (33 failing) with four. A
first trial without the barrier made only 2 futex calls with four threads
under strace, because strace slowed thread creation until the threads no
longer overlapped; the barrier fixed it.

Model and tests: `mutex.ts` models a futex word with values 0, 1 and 2, fast
lock and unlock, futex wait and wake, a woken thread taking the lock with the
word left at 2, and the extra wake at the end of a contended stretch. Nine
model tests pass, including card 01's answer and what the lesson says about
the recordings: about 14 ns per pair alone (between 10 and 20) and two to four
times as long with two, four or eight threads (medians); at most one voluntary
switch alone, over 100 per run and under 1% of pairs when competing;
involuntary switches under 20 per run with up to four threads and over 1,000
with eight on four CPUs; at most two futex calls with one thread under strace
and over twenty, some failing, with four. Nine hidden contract cases pass;
`pnpm lab operating-systems-runtime-internals/mutexes` fails all nine against
the starter. A separate Python implementation written from the contract's
wording agreed with all nine.

Sources opened on 2026-12-02 before citing: OSTEP chapter 28; futex(7),
futex(2), FUTEX_WAIT(2const), FUTEX_WAKE(2const) and getrusage(2) on
man7.org. No problem in the registered bank applies a futex mutex; none is
linked.

Same command as the previous entry. Results: zero type errors, warnings or hints; formatting and lint passed;
751 tests passed and 1 skipped in 100 files (the Docker test); 54 pages; 210
browser tests. `pnpm subject:report
operating-systems-runtime-internals/mutexes`: no flags.

First-run failures and fixes: a local variable named `start` shadowed the
barrier in `contend.c`. The test of the contention ratio first used 2.5–3.5,
which the eight-thread median (2.47 times) missed; the lesson and the test now
say two to four times. Two phrases were corrected before review: an
uncontended unlock is "one atomic operation" (OSTEP), not necessarily a plain
store, and why competing threads slept in under 1% of their lock uses is now
labelled a likely reason.

Visual review: `pnpm shots` captured the lock-state figure at 1280 and 390 px
in both themes and the page at 390 px without JavaScript; a scratch script
captured the trace and the contention chart with their disclosures open at
the same widths and themes, with no overflow or page errors. Nothing needed
changing.

For the owner: the meeting-room analogy; the values 0, 1 and 2 are the
model's encoding, not glibc's, as the model says; two hypotheses are labelled
in the lesson (why competing threads rarely slept, and why two threads slowed
about as much as eight); the timings are from an unpinned VM without
frequency control.

## Condition variables lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/condition-variables`, the third
page of Chapter 3, with the draft-lesson skill. The learner sees a wait that
releases the mutex, steps producers and consumers through a one-slot bounded
queue in a stepper (static list behind "Check after stepping"), compares a
wait guarded by `if` with one in a while loop under Mesa semantics, and reads
a recording of how often a woken consumer found the queue empty. The mutexes
lesson's recap now links here.

Evidence: `buffer.c` moves 200,000 numbers from one producer to three
consumers through a pthread queue of four slots, with one mutex, two
condition variables and every wait in a while loop. Consumers count wakeups
that found the queue still empty, and the program checks that every number
was taken exactly once. It counts events and times nothing. Recorded through
the shared runner as `buffer.json` (five rounds) on 2026-12-02 at 07:05 UTC in
the cloud container (Linux 6.18.44-fc-v1098, KVM, 4 vCPUs), not on the owner's
WSL2 machine, after the load average fell below 0.5. Empty wakeups per round:
2,956, 3,006, 2,916, 3,956 and 3,391, 2.0–3.0% of 115,484–143,629 consumer
waits. A first attempt to record did nothing, because the registry edit had
not matched after formatting; the entry was added and the recording made.

Model and tests: `queue.ts` models a bounded blocking queue in which blocked
threads wait in order and items are handed to the longest waiter, plus a
scripted Mesa-semantics scenario (`mesa`) whose last step computes the
underflow from the queue. Seven model tests pass, including card 01's answer
and that in every round 2,500–4,500 wakeups found the queue empty, 2–3.5% of
consumer waits. Nine hidden contract cases pass; `pnpm lab
operating-systems-runtime-internals/condition-variables` fails all nine
against the starter. A separate Python implementation written from the
contract's wording, with one list of blocked threads, agreed with all nine.

Sources opened on 2026-12-02 before citing: OSTEP chapter 30;
pthread_cond_wait(3p) and pthread_cond_broadcast(3p) on man7.org
(pthread_cond_signal(3p) only refers to the latter, so the latter is cited).
Problems: the proposal named Print FooBar Alternately and Print Zero Even Odd
on LeetCode, to be checked when drafting. This container's network policy
refuses leetcode.com (HTTP 403 from the egress proxy), so their titles,
difficulty and paid-only status could not be checked, and add-problem.md says
not to guess; none is linked, and they are listed for the owner.

Same command as the previous entry. Results: zero type errors, warnings or hints; formatting and lint passed;
769 tests passed and 1 skipped in 103 files (the Docker test); 55 pages; 216
browser tests. `pnpm subject:report
operating-systems-runtime-internals/condition-variables`: no flags.

First-run failures and fixes: my hand answer for card 01 in the test was
wrong (it left the third producer blocked); the model showed that the
consumer's take lets the blocked item in, and the test and the lesson now
match it. A rounded "120,000 consumer waits" in an interview answer was
replaced with the recorded range.

Visual review: `pnpm shots` captured the stepper and the Mesa figure at 1280
and 390 px in both themes and the page at 390 px without JavaScript; a scratch
script captured the stepper after two and after five events and both
disclosure figures at the same widths and themes, with no overflow or page
errors. Nothing needed changing.

For the owner: the pickup-counter analogy; the model's hand-off to the
longest waiter is a simplification the lesson names; the empty-wakeup count
cannot tell stolen wakeups from spurious ones, and the lesson says so; card
02's three-sleepers scenario is OSTEP's, described and not run; the two
LeetCode problems are unchecked candidates.

## Semaphores lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/semaphores`, the fourth page of
Chapter 3, with the draft-lesson skill. The learner traces waits and posts on
a two-permit semaphore guarding a connection pool, sees the three uses its
starting value gives (lock, bound, ordering), compares a reader–writer lock
that prefers readers with one that prefers writers step by step, and reads a
glibc recording of both kinds. The condition-variables recap now links here.

Evidence: `permits.c` has six threads enter a section guarded by a semaphore
of two permits 2,000 times each, recording the most ever inside; then three
readers keep a pthread read-write lock busy while a writer asks for it 20 ms
after they start, with glibc's default kind and with
`PTHREAD_RWLOCK_PREFER_WRITER_NONRECURSIVE_NP`, alternating each round, and
counts the reads that finished while the writer waited. Readers stop after
300 ms. Recorded through the shared runner as `permits.json` (five rounds) on
2026-12-02 at 07:15 UTC in the cloud container (Linux 6.18.44-fc-v1098, KVM,
4 vCPUs), not on the owner's WSL2 machine, after the load average fell below
0.5. Most inside: 2 in every round. Reads past the waiting writer: default 2,
304, 6,931, 83 and 2,703; writer-preferring 2, 2, 2, 2 and 3. In every
recorded round the writer got the lock before the readers stopped; a trial
during a gate run had shown the default writer waiting until they stopped in
two of three rounds, so the lesson claims starvation only as glibc documents
it, not from the recording. The session's worker restarted after the
recording; the files, toolchains and branch were intact and work resumed.

Model and tests: `semaphore.ts` models a POSIX counting semaphore with
waiters woken in order, and a reader–writer lock under both policies with
per-event grants. Ten model tests pass, including card 01's answer, the
writer never granted in the reader-preferring example, and what the lesson
says about the recording: never more than two threads inside, at most three
reads past the writer with writer preference, over a thousand in some round
and over a hundred times as many in all with the default. Nine hidden
contract cases pass; `pnpm lab operating-systems-runtime-internals/semaphores`
fails all nine against the starter. A separate Python implementation written
from the contract's wording agreed with all nine.

Sources opened on 2026-12-02 before citing: OSTEP chapter 31;
sem_overview(7), sem_wait(3), sem_post(3) and
pthread_rwlockattr_setkind_np(3) on man7.org. Problems: the proposal named
Building H2O on LeetCode, to be checked; leetcode.com is refused by this
container's network policy, so it was not checked or linked.

Same command as the previous entry. Results: zero type errors, warnings or
hints; formatting and lint passed; 788 tests passed and 1 skipped in 105
files (the Docker test); 56 pages; 220 browser tests. `pnpm subject:report
operating-systems-runtime-internals/semaphores`: no flags.

First-run failures and fixes: the first reader–writer example released R3,
which under writer preference was still queued, and the model refused it; the
example now ends after R1 and R2 release. An unsourced claim that a plain
mutex is often as fast as a reader–writer lock became advice to measure.

Visual review: `pnpm shots` captured the semaphore figure at 1280 and 390 px
in both themes and the page at 390 px without JavaScript; a scratch script
captured both disclosure figures at the same widths and themes, with no
overflow or page errors. Nothing needed changing.

For the owner: the club-wristband analogy; the in-order wake-up is the
model's assumption (POSIX leaves it to the scheduling policy); the recording
shows readers passing a waiting writer, not indefinite starvation; Building
H2O is an unchecked candidate.

## Deadlock lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/deadlock`, the last page of
Chapter 3, with the draft-lesson skill. The learner names the four conditions
for deadlock, builds wait-for graphs (two transfers, visible; four workers,
behind a prediction), reads the JVM's own deadlock report from a thread dump,
and removes the cycle with a global lock order. The semaphores recap now
links here.

Evidence: `Transfer.java` starts two daemon threads that lock two accounts in
opposite orders, with a latch so they always deadlock, waits until both are
BLOCKED, runs `jcmd <its own pid> Thread.print` and prints the dump's deadlock
section with addresses replaced by `0xADDR`. It is registered as a
`java-output` artifact, so the shared runner rebuilds and reruns it with
OpenJDK 21 (javac 21.0.13.1) and fails on any change. Six runs before
recording gave identical output. `--record` with every toolchain set rewrote
only the new file; it also added a `cc-arm64` entry to this subject's
`toolchain.json`, which no artifact here uses, and that change was reverted.
The first attempt printed "0x…" as "0x?" under the JVM's default output
encoding, so the placeholder is now ASCII.

Model and tests: `waitfor.ts` builds wait-for edges from holds and waits,
finds the cycle (canonical rotation, smallest when several), and checks lock
sequences against an order. Six model tests pass, including card 01's answer,
no cycle once both transfers take A first, and that the JVM report's two
threads each wait for the other exactly as the model's cycle says. Ten hidden
contract cases pass; `pnpm lab operating-systems-runtime-internals/deadlock`
fails all ten against the starter. A separate Python implementation written
from the contract's wording agreed with all ten.

Sources opened on 2026-12-02 before citing: OSTEP chapter 32 and the Java SE
21 jcmd page on docs.oracle.com. Problems: the proposal named The Dining
Philosophers on LeetCode, to be checked; leetcode.com is refused by this
container's network policy, so it was not checked or linked.

Same command as the previous entry. Results: zero type errors, warnings or
hints; formatting and lint passed; 804 tests passed and 1 skipped in 107
files (the Docker test); 57 pages; 224 browser tests. `pnpm subject:report
operating-systems-runtime-internals/deadlock`: no flags.

First-run failures and fixes: the test first read the recording through a
file URL, which the test environment refused; it now reads the repository
path like the other labs. The style lint required font-size tokens in the
graph's SVG.

Visual review: `pnpm shots` captured the transfers graph at 1280 and 390 px in
both themes and the page at 390 px without JavaScript; a scratch script
captured the workers' graph inside its disclosure at the same widths and
themes, with no overflow or page errors. Review narrowed both SVGs' viewBoxes,
whose labels were too small on phones, and bent the W1–W2 arrows further
apart.

For the owner: the single-lane street analogy; line 38 in the dump is the
statement inside the inner synchronized block, as the lesson says; the
interview answer on avoidance ("rare outside special systems") is a judgment;
The Dining Philosophers is an unchecked candidate.

## Chapter 3 audit — 2026-12-02

Audits Chapter 3 of Operating Systems & Runtime Internals (`os-concurrency`)
at aac0d69 with the audit-subject skill and records the result in
`docs/reviews/operating-systems-runtime-internals-chapter-3-audit-2026-12-02.md`;
adds the chapter's entry to `IMPLEMENTATION.md` and aligns the subject
overview's concurrency experiments with what the lessons recorded (C7). No
lesson changes.

Inventory: `pnpm subject:report
operating-systems-runtime-internals#os-concurrency` at aac0d69: five lessons,
125 minutes, 48 hidden contract cases, no flags. Scores: P0 0, P1 0, P2 0, P3
5 (unchecked proposal problems because leetcode.com is unreachable, the
semaphores recording shows passing rather than starvation, one rare race
recording, a scripted Mesa figure, owner-machine recordings). With no P0 or
P1 findings, nothing else was fixed.

Same command as the previous entry. Results are in the next paragraph.

Results: zero type errors, warnings or hints; formatting and lint passed; 804
tests passed and 1 skipped in 107 files (the Docker test); 57 pages; 224
browser tests.

## File descriptors lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/file-descriptors`, the first page
of Chapter 4 (Files and I/O for services), on a branch built on Chapter 3's.
The learner follows descriptors to the open-file descriptions they share
through open, dup, fork and exec, predicts the offsets in a real run, and
diagnoses a descriptor leak that ends in `EMFILE`. The threads lesson said a
child's descriptor table copies "go their own ways"; it now adds that each
copied descriptor still shares its open file and offset, and links here. The
catalog test's sidebar list includes the new chapter.

Evidence: `fds.c` opens a file, dups it, opens it again with `O_CLOEXEC`,
reads 5 bytes, has a forked child read 3 through its copy of the duplicate,
closes and reopens, lists its descriptors before and after an `exec` of
itself, and lowers `RLIMIT_NOFILE` to 16 and opens until `EMFILE`. It prints
descriptor numbers and offsets only, and three runs gave identical output, so
it is registered as an `output` artifact, drift-checked by the shared runner
(`fds-output.txt`). `--record` again added an unused `cc-arm64` entry to this
subject's `toolchain.json`, which was reverted.

Model and tests: `fds.ts` models per-process tables, descriptions with
offsets, lowest-free allocation under a limit, dup without close-on-exec,
fork and exec. Seven model tests pass, including card 01's answer and every
number `fds.c` printed, computed from the model's run of the same steps (the
independent check against the kernel). Ten hidden contract cases pass; `pnpm
lab operating-systems-runtime-internals/file-descriptors` fails all ten
against the starter. A separate Python implementation in which descriptions
are shared lists agreed with all ten.

Sources opened on 2026-12-02 before citing: open(2), dup(2), fork(2),
getrlimit(2) and proc_pid_fd(5) on man7.org. No problem in the registered
bank applies descriptor tables; none is linked.

Same command as the previous entry. Results: zero type errors, warnings or
hints; formatting and lint passed; 821 tests passed and 1 skipped in 109
files (the Docker test); 58 pages; 228 browser tests. `pnpm subject:report
operating-systems-runtime-internals/file-descriptors`: no flags.

First-run failures and fixes: the model's limit line first opened from an
empty table (13 opens) instead of after the recorded steps (10, as `fds.c`
found); the example now runs the recorded steps first. A sentence saying
epoll instances count against the limit went beyond getrlimit(2)'s wording
and now names the calls it lists.

Visual review: `pnpm shots` captured the descriptor-table figure at 1280 and
390 px in both themes and the page at 390 px without JavaScript; a scratch
script captured the recorded output in its disclosure. No overflow; nothing
needed changing. The figure shows the state before any read, so it does not
answer the offset prediction.

For the owner: the cloakroom analogy; the model ignores file sizes (reads
always succeed); the threads lesson's wording was corrected in this change.

## Epoll lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/epoll`, the second page of Chapter
4, with the draft-lesson skill. The learner compares blocking, non-blocking
and readiness-based waiting, traces two connections through a level-triggered
loop (visible) and an edge-triggered one (behind a prediction), and reads a
real pipe's reports under both modes and with a draining handler. The
file-descriptors recap now links here.

Evidence: `ready.c` writes 10 KiB into a non-blocking pipe at once and runs an
`epoll_wait` loop with a 50 ms timeout and a handler that reads 1 KiB per
report, level-triggered, edge-triggered and edge-triggered until `EAGAIN`, and
reads an empty non-blocking pipe. Its counts follow from epoll's rules, and
three runs gave identical output, so it is an `output` artifact compared by
the shared runner (`ready-output.txt`): level 10 reports, 10,240 bytes read;
edge 1 report, 1,024 read, 9,216 left; edge with drain 1 report, 10,240 read;
the empty read returned -1 with `EAGAIN`. The unused `cc-arm64` entry that
`--record` adds to `toolchain.json` was reverted again.

Model and tests: `readiness.ts` runs ticks of arrivals and reports under
either mode with a per-report read bound. Five model tests pass, including
every line of `ready.c`'s output against the model's run of the same loop and
card 01's answer. Nine hidden contract cases pass; `pnpm lab
operating-systems-runtime-internals/epoll` fails all nine against the
starter. A separate Python implementation written from the contract's wording
agreed with all nine.

Sources opened on 2026-12-02 before citing: epoll(7), epoll_wait(2) and
fcntl(2) on man7.org. No problem in the registered bank applies readiness
loops; none is linked.

Same command as the previous entry. Results: zero type errors, warnings or
hints; formatting and lint passed; 835 tests passed and 1 skipped in 111
files (the Docker test); 59 pages; 232 browser tests. `pnpm subject:report
operating-systems-runtime-internals/epoll`: no flags.

First-run failures and fixes: my hand answer for card 01 in the test was
wrong (1,200 bytes left instead of 200); the model's count is right and the
test and the reveal now use it. A stray `<inspect>` tag in one disclosure was
removed before the build.

Visual review: `pnpm shots` captured the level-triggered timeline at 1280 and
390 px in both themes and the page at 390 px without JavaScript; a scratch
script captured the side-by-side timeline in its disclosure. No overflow;
nothing needed changing.

For the owner: the waiter analogy; the proposal suggested a stepper for this
page, and a static tick-by-tick timeline was used instead, because the loop
has four ticks and a stepper would add clicks without showing more state; the
two-connection byte counts are illustrative (said in the caption).

## io_uring lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/io-uring`, the third page of
Chapter 4, with the draft-lesson skill. The learner sees io_uring's shared
submission and completion rings, a recorded raw io_uring program that submits
five operations in one system call, and a timeline of four reads as blocking
calls and as one batch behind a prediction, and contrasts readiness with
completion. The epoll recap now links here. The proposal asked to check
io_uring's availability first: `/proc/sys/kernel/io_uring_disabled` is 0 in
this container, so the lesson has real evidence rather than being model-only.

Evidence: `ring.c` calls `io_uring_setup`, maps the rings and calls
`io_uring_enter` directly (no liburing is installed). It sets up 8 submission
entries, writes a 16 KiB file, queues four reads and a no-op, submits all five
with one call waiting for five completions, checks the bytes read, and then
fills the submission queue. On a kernel that refuses io_uring it prints one
`unavailable` line. It is a measurement, recorded with kernel provenance as
`ring.json` on 2026-12-02 in the cloud container (Linux 6.18.44-fc-v1098,
KVM, 4 vCPUs), not on the owner's WSL2 machine, so the owner's kernel cannot
make a drift check fail. Recorded: 8 submission and 16 completion entries,
one `io_uring_enter` submitting 5, completions 4,096, 4,096, 4,096, 100 and 0
in submission order, and a full submission queue at 8.

Model and tests: `ring.ts` models batches on a submission queue of fixed
size, completion by time with ties in submission order, peak operations in
flight, and the same operations as blocking calls. Six model tests pass,
including card 01's answer and what the lesson says about the recording (CQ
twice the SQ, one call for five operations, each result, a full SQ at its
size). Nine hidden contract cases pass; `pnpm lab
operating-systems-runtime-internals/io-uring` fails all nine against the
starter. A separate Python implementation that simulates tick by tick agreed
with all nine.

Sources opened on 2026-12-02 before citing: io_uring(7), io_uring_setup(2),
io_uring_enter(2) and epoll_ctl(2) on man7.org. No problem in the registered
bank applies io_uring; none is linked.

Same command as the previous entry. Results: zero type errors, warnings or
hints; formatting and lint passed; 850 tests passed and 1 skipped in 113
files (the Docker test); 60 pages; 236 browser tests. `pnpm subject:report
operating-systems-runtime-internals/io-uring`: no flags.

First-run failures and fixes: the first `ring.c` used a GNU statement
expression for queuing entries, which needed `-std=gnu17`; it is now a plain
function and builds with the runner's `-std=c17`. Two claims were replaced
before review: that some systems disable io_uring (no opened source; the
lesson now says only what the program does on a refusing kernel) and that
regular files are always "ready" (replaced by epoll_ctl(2)'s `EPERM` for
regular files).

Visual review: `pnpm shots` captured the ring figure at 1280 and 390 px in
both themes and the page at 390 px without JavaScript; a scratch script
captured the timeline in its disclosure. No overflow; nothing needed changing.

For the owner: the print-shop analogy; the CQ size of twice the SQ is what
this kernel reported, not a documented default the lesson claims; the
recorded completions came in order, and the lesson says that is not
promised; ticks in the model are illustrative.

## fsync lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/fsync`, the last page of Chapter
4, with the draft-lesson skill. The learner separates what `write`, `fsync`
and a directory fsync each make durable, works out what a crash after each
step of a file replacement leaves (the safe sequence visible, the shortcut
without fsync behind a prediction), reads a traced durable save, and reads a
measurement of what fsync costs. The resident-memory lesson's page-cache
section now links here.

Evidence: `save.c` writes `config.txt.tmp`, fsyncs it, renames it over
`config.txt` and fsyncs the directory, printing with one plain `write` so its
trace contains only its own calls. It is registered as an `strace` artifact
from its first `openat` (`save-trace.txt`), drift-checked with strace 6.19.
`save.c --cost` writes 4 KiB 200 times with and without fsync after each,
alternating, 15 rounds; recorded as `cost.json` on 2026-12-02 at 12:45 UTC in
the cloud container (Linux 6.18.44-fc-v1098, KVM, 4 vCPUs, ext4 on a virtual
disk), not on the owner's WSL2 machine, after the load average fell below 0.5.
Medians: 2.1 µs per write, 226.1 µs per write with fsync, a ratio of about 110. `--record` again added the unused `cc-arm64` toolchain entry, reverted.
A trial printed through stdio, which added C-library calls to the trace; the
program now writes its one line with `write`.

Model and tests: `durability.ts` keeps a durable and an in-memory copy of the
directory and file contents, with fsync of a file, of the directory, atomic
rename and crash at any point. Six model tests pass, including that every
crash point of the safe sequence leaves the old or new contents, that the
shortcut can leave the file empty, card 01's answer, the traced order of
calls, and the cost relationships the lesson states (median ratio between 50
and 200, fsync more than 30 times slower in every round). Ten hidden contract
cases pass; `pnpm lab operating-systems-runtime-internals/fsync` fails all ten
against the starter. A separate Python implementation that keeps durable and
volatile copies agreed with all ten.

Sources opened on 2026-12-02 before citing: fsync(2) and rename(2) on
man7.org; OSTEP chapters 39 and 42; the kernel's memory concepts page. No
problem in the registered bank applies durability; none is linked.

Same command as the previous entry. Results: zero type errors, warnings or
hints; formatting and lint passed; 866 tests passed and 1 skipped in 115
files (the Docker test); 61 pages; 240 browser tests. `pnpm subject:report
operating-systems-runtime-internals/fsync`: no flags.

Visual review: `pnpm shots` captured the safe crash-point figure at 1280 and
390 px in both themes and the page at 390 px without JavaScript; a scratch
script captured the shortcut's crash points and the cost chart in their
disclosures. No overflow; nothing needed changing.

For the owner: the whiteboard-and-notebook analogy; no crash was performed,
so durability claims rest on fsync(2), rename(2) and OSTEP and the model
reports what a program can count on, not what a particular crash leaves; the
fsync cost is from a virtual disk with unknown caching and only the ratio is
claimed; torn writes are named as out of the model.

## Chapter 4 audit — 2026-12-02

Audits Chapter 4 of Operating Systems & Runtime Internals (`os-files-io`) at
51df0e3 with the audit-subject skill and records the result in
`docs/reviews/operating-systems-runtime-internals-chapter-4-audit-2026-12-02.md`;
adds the chapter's entry to `IMPLEMENTATION.md`. No lesson changes.

Inventory: `pnpm subject:report operating-systems-runtime-internals#os-files-io`
at 51df0e3: four lessons, 95 minutes, 38 hidden contract cases, no flags.
Scores: P0 0, P1 0, P2 0, P3 4 (a static timeline where the proposal planned
a stepper, crash outcomes from the model rather than an observed crash,
io_uring completions recorded only in order, a thinner running thread in the
io_uring page). With no P0 or P1 findings, nothing else was fixed.

Same command as the previous entry. Results are in the next paragraph.

Results: zero type errors, warnings or hints; formatting and lint passed; 866
tests passed and 1 skipped in 115 files (the Docker test); 61 pages; 240
browser tests.

## namespaces lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/namespaces`, the first page of
Chapter 5, with the draft-lesson skill, on branch
`claude/focused-thompson-44w0t5-chapter-5`, which starts from Chapter 4's
branch because that chapter's pull request has not merged. The learner sees a
container as processes in their own namespaces, predicts the PIDs a host and a
container each see (answer behind a disclosure), and reads what a program saw
after making namespaces itself. The processes lesson's recap now links here.

Evidence: `ns.c` forks a helper that unshares a user namespace (mapping its
user ID to 0, setgroups denied), then PID, UTS, mount and network namespaces,
and forks the new PID namespace's first process, which sets a hostname,
mounts a fresh `/proc` and reports; the original process reports what it
still sees. It is a measurement in the shared native runner, not a drift-
checked artifact, so a kernel that forbids unprivileged user namespaces
prints "unavailable" instead of failing the gate. Recorded as `ns.json` on
2026-12-02 at 13:02 UTC in the cloud container (Linux 6.18.44-fc-v1098, KVM,
4 vCPUs), not on the owner's WSL2 machine, after the load average fell below
0.5, as root. Run again as `nobody` with `setpriv`, it printed the same nine
lines; root is not needed. The first trial let the original process unshare
itself; it now forks a helper so the original stays outside. The owner-run
`docker-view.sh` records a real Docker container's view; Docker has no daemon
here, so only its refusal (exit 2 with a message when `docker` is missing) is
tested and no output is shown.

Model and tests: `view.ts` numbers each process in its own PID namespace and
every ancestor, in creation order, and reports the viewer's hostname and
interfaces. Model tests pass for the expected output, the entrypoint's PIDs
(1 inside, 3 on the host), card 01's answer, every recorded line the lesson
describes and the Docker script's refusal. Nine hidden contract cases pass;
`pnpm lab operating-systems-runtime-internals/namespaces` fails all nine
against the starter. A separate Python implementation written from the
contract agreed with all nine.

Sources opened on 2026-12-02 before citing: namespaces(7),
pid_namespaces(7), user_namespaces(7), unshare(2), network_namespaces(7) and
uts_namespaces(7) on man7.org. No problem in the registered bank applies; none
is linked.

Same command as the previous entry. Results: zero type errors, warnings or
hints; formatting and lint passed; 880 tests passed and 1 skipped in 117
files (the Docker test); 62 pages; 244 browser tests. `pnpm subject:report
operating-systems-runtime-internals#os-containers`: one lesson, no flags. A
first gate run failed type checking (the recording figure read `root`
without declaring it); fixed and rerun.

Visual review: `pnpm shots` captured the namespace boxes at 1280 and 390 px in
both themes and the page at 390 px without JavaScript; a scratch script
captured the numbered boxes and the recording in their disclosures. No
overflow. The recording's caption said "made without root" although this run
was root; it now says the program needs no root and which user the recording
ran as.

For the owner: the one-way-glass office analogy; the claim that a container is
not a security boundary like a virtual machine's is stated without a cited
incident; the Docker view awaits `docker-view.sh` on your machine; whether
your WSL2 kernel allows unprivileged user namespaces is unknown.

## cgroups-cpu lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/cgroups-cpu`, Chapter 5's second
page, with the draft-lesson skill. The learner sees a CPU quota per period
and throttling for one thread (visible), predicts when four threads under one
CPU finish (answer behind a disclosure), and compares the model with recorded
throttling. The scheduling lesson's paper answer now links here.

Evidence: `throttle.c` makes a child of its cgroup in the cgroup v1 `cpu`
controller (this container mounts v1 for `cpu`; its v2 hierarchy has only
`hugetlb`), moves itself in, and for each of four cases (one thread and four
threads, each with no limit and with a quota of 50 or 100 ms per 100 ms)
spins until each thread has used its share of 200 ms of CPU, printing wall
time and the change in `cpu.stat`. It needs root to make a cgroup, which is
why it ran as root; run as `nobody` with `setpriv` it printed
`unavailable,mkdir cgroup,Permission denied`. It removes its cgroup (checked:
no `anvaya-throttle-*` directory left after the recording or the gate). It is
a measurement, so a machine without a v1 `cpu` controller or root records
"unavailable" instead of failing the gate. Recorded as `throttle.json` on
2026-12-02 at 13:15 UTC in the cloud container (Linux 6.18.44-fc-v1098, KVM,
4 vCPUs), not on the owner's WSL2 machine, after the load average fell below
0.5, five rounds. Medians: 205 ms with no limit and 395 ms at half a CPU for
one thread (model 200 and 350); 52 ms and 145 ms for four threads (model 50
and 125). Throttled periods: 3–4 and 2 per round; none without a limit. The
owner-run `docker-cpus.sh` records Docker's quota for `--cpus 0.5`; only its
refusal is tested and no output is shown.

Model and tests: `quota.ts` runs threads, each on its own CPU, through
periods, spending quota at one millisecond per running thread per
millisecond. Model tests pass for the expected output, finish times of 350,
125 and 50 ms, card 01's answer (215 ms), the recording's relationships the
lesson states (limited rounds throttled at least as often as the model,
unlimited never, every limited case slower than its unlimited one in every
round, medians between the model's finish and 25% above it) and the Docker
script's refusal. Nine hidden contract cases pass;
`pnpm lab operating-systems-runtime-internals/cgroups-cpu` fails all nine
against the starter. A separate Python simulation in half-millisecond steps,
written from the contract, agreed with the seven value cases and refused the
five invalid inputs of cases 8 and 9.

Sources opened on 2026-12-02 before citing: the kernel's CFS bandwidth
control and Control Group v2 pages on docs.kernel.org, and cgroups(7) on
man7.org. No problem in the registered bank applies; none is linked.

Same command as the previous entry. Results: zero type errors, warnings or
hints; formatting and lint passed; 897 tests passed and 1 skipped in 119
files (the Docker test); 63 pages; 248 browser tests. `pnpm subject:report
operating-systems-runtime-internals/cgroups-cpu`: no flags. The first build
failed on an unregistered skill (`estimation`); replaced with
`profiling-measurement`.

Visual review: `pnpm shots` captured the one-thread periods figure at 1280
and 390 px in both themes and the page at 390 px without JavaScript; a
scratch script captured the four-thread figure and the recording table. The
table wrapped every cell at 390 px; units moved to the headers and labels
shortened, recaptured without overflow.

For the owner: the data-allowance analogy; the claim that runtimes with many
threads (collectors, pools sized to the machine) spend quota in bursts is
reasoning from the model, not a recording of such a runtime; card 02's Java
service is hypothetical; the recording is cgroup v1, and how Docker sets
`cpu.max` on your machine awaits `docker-cpus.sh`.

## memory-limits lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/memory-limits`, Chapter 5's third
page, with the draft-lesson skill. The learner sees allocations charged to a
cgroup against `memory.high` and `memory.max` (first four steps visible),
predicts the last two (throttle, then OOM kill, behind a disclosure), and
predicts which of two recorded children is killed. The page-faults and
resident-memory lessons now link here.

Evidence: `oom.c` makes two cgroups in the cgroup v1 `memory` controller,
each with `memory.limit_in_bytes` 64 MiB, on a machine with no swap (`free`
shows 0), and forks a child into each: one writes 192 MiB to an unlinked file
in `/tmp`, the other touches anonymous memory 8 MiB at a time, writing each
completed step unbuffered. The parent reports the signal, the shell-style
status, `memory.failcnt`, `memory.max_usage_in_bytes` and `oom_kill`. It
needs root to make a cgroup, which is why it ran as root; as `nobody` it
printed `unavailable,mkdir cgroup,Permission denied`. No cgroup or file was
left after the trial, the recording or the gate. Recorded as `oom.json` on
2026-12-02 at 13:28 UTC in the cloud container (Linux 6.18.44-fc-v1098, KVM,
4 vCPUs), not on the owner's WSL2 machine, after the load average fell below
0.5. Page cache: status 0, no signal, limit hit 131 times, peak 64 MiB, no
OOM kill. Anonymous: last step 56 MiB, signal 9, status 137, limit hit 99
times, one OOM kill. During the trial run `dmesg` showed "Memory cgroup out of
memory: Killed process … anon-rss:65280kB" naming the cgroup; that log is not
part of the recording. The owner-run `docker-oom.sh` records a kill under
Docker's `--memory 64m`; only its refusal is tested and no output is shown.

Model and tests: `charge.ts` charges anonymous memory and page cache against
`max` (reclaim cache, else kill and stop) and then `high` (reclaim cache,
else throttle), counting `memory.events`. Model tests pass for the expected
output, every outcome in the example, the recording's two cases under the
model, card 01's answer and the recorded relationships the lesson states
(cache: limit hit, peak at most the limit, not killed; anonymous: signal 9,
status 137, one OOM kill, last step at least 56 and below 64 MiB), and the
Docker script's refusal. Nine hidden contract cases pass;
`pnpm lab operating-systems-runtime-internals/memory-limits` fails all nine
against the starter. A separate Python implementation that charges one MiB
at a time agreed with the seven value cases and the five refusals.

Sources opened on 2026-12-02 before citing: Control Group v2 and the cgroup
v1 memory controller on docs.kernel.org; signal(7) and bash(1) on man7.org.
No problem in the registered bank applies; none is linked.

Same command as the previous entry. Results: zero type errors, warnings or
hints; formatting and lint passed; 914 tests passed and 1 skipped in 121
files (the Docker test); 64 pages; 252 browser tests. `pnpm subject:report
operating-systems-runtime-internals/memory-limits`: no flags.

Visual review: `pnpm shots` captured the first four steps at 1280 and 390 px
in both themes and the page at 390 px without JavaScript; a scratch script
captured all six steps and the recording table. The page-cache colour was
nearly invisible in the dark theme and the key's markers split from their
labels at 390 px; both fixed and recaptured.

For the owner: the desk analogy; that dirty cache must be written back before
it is reclaimed is stated in an interview answer but not modelled; the
recording is cgroup v1, which has no `memory.high`, so throttling rests on
the cgroup v2 documentation and the model; card 02's worker is hypothetical;
Docker's report of an OOM kill awaits `docker-oom.sh` on your machine.

## signals lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/signals`, Chapter 5's last page,
with the draft-lesson skill. The learner reads dispositions, default actions
and the 128 + n status (signal table visible), predicts what a stop's
SIGTERM-then-SIGKILL does to an ordinary process and two kinds of PID 1
(behind a disclosure), predicts the recording, and designs a graceful
shutdown. The processes, namespaces and file-descriptors lessons now link
here. Chapter 5's path section has no planned topics left.

Evidence: `stop.c` sends SIGTERM to an ordinary child; makes a user and a PID
namespace (no root) and sends SIGTERM from the parent namespace to the new
namespace's first process with no handler, then SIGKILL, and with a handler
that cleans up and exits 0; and writes to a pipe with no reader, with
SIGPIPE's default action and ignored. Children report readiness through
pipes so no signal races its handler. It prints relations only, and is a
measurement so a kernel that refuses unprivileged user namespaces records
"unavailable" lines instead of failing the gate. Recorded as `stop.json` on
2026-12-02 at 13:39 UTC in the cloud container (Linux 6.18.44-fc-v1098, KVM,
4 vCPUs), not on the owner's WSL2 machine, after the load average fell below
0.5, as root; run as `nobody` with `setpriv`, the output was byte-identical
(same MD5). Results: ordinary child, signal 15, status 143; PID 1 without a
handler still running 200 ms after SIGTERM, no cleanup, then signal 9,
status 137; PID 1 with a handler, cleanup ran, exit 0; pipe, signal 13,
status 141; ignored, `write` failed with EPIPE. The owner-run
`docker-stop.sh` stops two real containers with `docker stop -t 3`; only its
refusal is tested and no output is shown.

Model and tests: `signals.ts` applies dispositions, default actions and
pid_namespaces(7)'s rule for init to a sequence of signals. Model tests pass
for the expected output, SIGPIPE's status and the ignored case, card 01's
answer, every recorded case against the model and the lesson's statements,
and the Docker script's refusal. Nine hidden contract cases pass;
`pnpm lab operating-systems-runtime-internals/signals` fails all nine
against the starter. A separate Python implementation written from the
contract agreed with the eight value cases and four refusals.

Sources opened on 2026-12-02 before citing: signal(7), sigaction(2),
pid_namespaces(7), pipe(7) and bash(1) on man7.org. No problem in the
registered bank applies; none is linked.

Same command as the previous entry. Results: zero type errors, warnings or
hints; formatting and lint passed; 932 tests passed and 1 skipped in 123
files (the Docker test); 65 pages; 256 browser tests. `pnpm subject:report
operating-systems-runtime-internals/signals`: no flags.

Visual review: `pnpm shots` captured the signal table at 1280 and 390 px in
both themes and the page at 390 px without JavaScript; a scratch script
captured the three stop outcomes and the recording. No overflow; nothing
needed changing.

For the owner: the fire-alarm analogy; that a stop sends SIGTERM and then
SIGKILL after ten seconds is Docker behaviour stated as an assumption, to be
checked by `docker-stop.sh`; the shell-script-as-PID-1 mistake follows from
the model (a shell without a trap drops SIGTERM) and was not recorded; card
02's timings are hypothetical.

## Chapter 5 audit — 2026-12-02

Audits Chapter 5 of Operating Systems & Runtime Internals (`os-containers`) at
221207e with the audit-subject skill and records the result in
`docs/reviews/operating-systems-runtime-internals-chapter-5-audit-2026-12-02.md`;
adds the chapter's entry to `IMPLEMENTATION.md` and aligns the overview's
container experiment with what was recorded (cgroups and a PID namespace, not
a container runtime). No lesson changes.

Inventory: `pnpm subject:report operating-systems-runtime-internals#os-containers`
at 221207e: four lessons, 100 minutes, 36 hidden contract cases, no flags.
Scores: P0 0, P1 0, P2 0, P3 4 (Docker evidence awaits the owner, recordings
on cgroup v1, Docker behaviour stated as assumptions, two recordings needing
root). With no P0 or P1 findings, nothing else was fixed.

Same command as the previous entry. Results: zero type errors, warnings or
hints; formatting and lint passed; 932 tests passed and 1 skipped in 123
files (the Docker test); 65 pages; 256 browser tests.

## use-method lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/use-method`, the first page of
Chapter 6, with the draft-lesson skill, on branch
`claude/focused-thompson-44w0t5-chapter-6`, which starts from Chapter 5's
branch because that chapter's pull request (jinsts/anvaya#25) has not
merged. The learner reads utilization, saturation and errors, walks a host's
checklist (readings visible, verdicts behind a prediction), and tells a busy
CPU from a saturated one in a recording. The cgroups-cpu lesson now links
here; the catalog sidebar test lists the new chapter.

Evidence: `use.c` spins 0, 2 and 8 threads on this 4-CPU host and over a
window reads utilization from `/proc/stat`'s `cpu` line, the average of
`procs_running` sampled every 20 ms (which counts its own sampler), and the
share of time in `/proc/pressure/cpu`'s `some` total, clamped to 100%. It
needs no root. Recorded as `use.json` on 2026-12-02 at 13:57 UTC in the
cloud container (Linux 6.18.44-fc-v1098, KVM, 4 vCPUs), not on the owner's
WSL2 machine, after the load average fell below 0.5, two seconds per phase:
0% / 1.0 runnable / 0%; 51% / 3.0 / 0%; 100% / 9.0 / 99%. Two trial runs
(1 s and 2 s windows) gave the same picture.

Model and tests: `use.ts` checks each resource's average and peak and gives
the first verdict of errors, saturated, busy (peak 100%), high (peak 70%) or
ok, and the first problem in checklist order. Model tests pass for the
expected output, card 01's answer and the recording (half the CPUs busy: ok;
twice as many threads: saturated, with the bounds the lesson states). Nine
hidden contract cases pass; `pnpm lab operating-systems-runtime-internals/use-method`
fails all nine against the starter. A separate Python implementation written
from the contract agreed with the seven value cases and six refusals.

Sources opened on 2026-12-02 before citing: Brendan Gregg's USE Method page
and Linux checklist; the kernel's PSI page; proc_stat(5) and proc_loadavg(5)
on man7.org (the last not cited). No problem in the registered bank applies;
none is linked.

Same command as the previous entry. Results: zero type errors, warnings or
hints; formatting and lint passed; 944 tests passed and 1 skipped in 125
files (the Docker test); 66 pages; 260 browser tests. `pnpm subject:report
operating-systems-runtime-internals/use-method`: no flags.

Visual review: `pnpm shots` flagged the checklist table as wide at 390 px; it
became a list, and the recording's table got shorter headers and tighter
cells at narrow widths. Recaptured at 1280 and 390 px in both themes and
without JavaScript, with both disclosures open: no overflow.

For the owner: the inspection-sheet analogy; the example host's readings are
illustrative; CPU errors are not measured; the verdict thresholds (70%, 100%,
any saturation) follow Gregg's suggested interpretations, not a hard rule.

## stuck-processes lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/stuck-processes`, Chapter 6's
second page, with the draft-lesson skill. The learner reads a task's state
letter, CPU over a sample, `wchan` and blocked system call (serve's threads
visible, diagnoses behind a prediction), predicts the states of five
processes stuck on purpose, and picks the next step for each diagnosis. The
use-method and mutexes lessons now link here.

Evidence: `stuck.c` starts a spinning loop, a `read` from a pipe nobody
writes, a `pthread_mutex_lock` on a mutex another thread holds, a parent
inside `vfork` while its child sleeps, and an unreaped zombie, and reads each
from `/proc/<pid>/stat`, `wchan` and `syscall`. It needs no root; as
`nobody` it gave the same states and calls. The proposal planned traces of
`serve` in each state; these purpose-built processes give the same readings
without timing races, and `/proc/<pid>/syscall` stands in for `strace -p`,
which the page describes from strace(1). The `wchan` names are kernel
specific, so it is a measurement. Recorded as `stuck.json` on 2026-12-02 at
14:08 UTC in the cloud container (Linux 6.18.44-fc-v1098, KVM, 4 vCPUs), not
on the owner's WSL2 machine, after the load average fell below 0.5: spin R,
20 ticks, `running`; pipe S, `anon_pipe_read`, `read`; lock S,
`futex_do_wait`, `futex`; vfork D, `kernel_clone`, `vfork`; zombie Z, no call.
The first version's `vfork` child slept 5 s and outlived the program; it now
sleeps 2 s. No stuck process or zombie was left after the recording or gate.

Model and tests: `diagnose.ts` maps state, CPU, `wchan` and call to cpu-spin,
cpu-starved, lock-wait, waiting-for-child, blocked-io, sleeping, zombie,
stopped or unknown. Model tests pass for the expected output, card 01's
answer and every recorded case (states and calls as described, and the
model's five diagnoses). Nine hidden contract cases pass;
`pnpm lab operating-systems-runtime-internals/stuck-processes` fails all nine
against the starter. A separate Python implementation written from the
contract agreed with the ten value checks and three refusals.

Sources opened on 2026-12-02 before citing: proc_pid_stat(5),
proc_pid_wchan(5), proc_pid_syscall(5), strace(1), vfork(2) and
proc_loadavg(5) on man7.org. No problem in the registered bank applies; none
is linked.

Same command as the previous entry. Results: zero type errors, warnings or
hints; formatting and lint passed; 956 tests passed and 1 skipped in 127
files (the Docker test); 67 pages; 264 browser tests. `pnpm subject:report
operating-systems-runtime-internals/stuck-processes`: no flags.

Visual review: `pnpm shots` captured serve's threads at 1280 and 390 px in
both themes and the page at 390 px without JavaScript; a scratch script
captured the diagnoses and the recording. No overflow; nothing needed
changing.

For the owner: the assembly-line analogy; using `vfork` to show D without
disk or root is a judgment call, explained on the page; serve's thread
snapshot and card 02's Java service are illustrative; the page describes
`strace -p` without a recording of it.

## flame-graphs lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/flame-graphs`, Chapter 6's last
page, with the draft-lesson skill. The learner reads a flame graph's axes,
widths and top edges (example visible, self time behind a prediction),
predicts and reads two real Node.js profiles of the same code, and sees what
a CPU profile cannot show. The stuck-processes lesson now links here.
Chapter 6's path section has no planned topics left.

Runner change: `scripts/native.ts` gains a `node` measurement kind, which
runs a script under the gate's own Node with given options in an empty
folder and passes its output and the files it wrote to the parser; it needs
no toolchain variable and records `runtime` instead of `compiler`. A new
unit test in `tests/unit/native-runner.test.ts` runs one quickly with no
tool variables and records it, and the tools-per-kind test covers it. The
subject's native README describes it. No existing artifact changed; the
gate's drift checks passed.

Source change: the registered Node.js documentation source gains the prefix
`https://nodejs.org/api/` beside `https://nodejs.org/en/learn/`, so the
command-line options page can be cited; the build had rejected it.

Evidence: `work.mjs` handles requests for 1.5 s (`parseQuery`, `renderPage`,
`checksum`) and then waits 0.5 s on a timer. It is profiled twice with
`node --cpu-prof --cpu-prof-interval 500`, as usual and with
`--no-opt --no-sparkplug --no-maglev`, and each `.cpuprofile` is folded into
stacks of `work.mjs`'s functions plus V8's entries. Recorded as
`profile-default.json` and `profile-interpreted.json` on 2026-12-02 in the
cloud container (Node v24.14.0, Linux 6.18.44-fc-v1098, KVM, 4 vCPUs), not
on the owner's WSL2 machine, after the load average fell below 0.5. Default:
3,151 samples, 4,731 requests; most busy samples in `(module)`, `main` and
`handle` themselves, and a `(module);main;renderPage` stack; `(idle)` 25%.
Interpreter only: 3,092 samples, 734 requests; nearly every busy sample under
`handle`, `checksum` the widest top edge; `(idle)` 25%. Trial runs showed the
same shapes; one with `--no-turbo-inlining` alone still put most samples in
`handle`, so the lesson compares the default with the interpreter only. That
the default profile's shape comes from inlining is stated as the likeliest
reading, not as documented fact.

Model and tests: `fold.ts` merges folded stacks into rectangles (depth,
start, width, self) with siblings sorted alphabetically, and lists the widest
top edges. Model tests pass for the expected output, card 01's answer and the
recordings' relationships the lesson states (idle between 15% and 35%; more
busy samples in callers than callees and a `main` to `renderPage` stack by
default; over 95% under `handle` and `checksum` widest when interpreted; the
default handling more than three times as many requests). Nine hidden
contract cases pass; `pnpm lab operating-systems-runtime-internals/flame-graphs`
fails all nine against the starter. A separate Python implementation written
from the contract agreed with the seven value cases and four refusals.

Sources opened on 2026-12-02 before citing: Brendan Gregg's Flame Graphs and
Off-CPU Analysis pages; Node.js's command-line options page; the V8 blog's
Sparkplug and Maglev posts. No problem in the registered bank applies; none
is linked.

Same command as the previous entry. Results: zero type errors, warnings or
hints; formatting and lint passed; 973 tests passed and 1 skipped in 129
files (the Docker test); 68 pages; 268 browser tests. `pnpm subject:report
operating-systems-runtime-internals/flame-graphs`: no flags. The first build
failed on the unregistered Node.js API prefix, fixed as above.

Visual review: `pnpm shots` captured the example and interpreter-only flame
graphs at 1280 and 390 px in both themes and the page at 390 px without
JavaScript; a scratch script captured the self-time and default-profile
disclosures. No overflow; nothing needed changing.

For the owner: the glancing-teacher analogy; the inlining explanation is a
hypothesis; the proposal said "a recorded Node `--cpu-prof` profile of
`work`", and `work` (the Node service of later chapters) does not exist yet,
so `work.mjs` stands in for its request handler; the source-prefix and
runner changes need your review.

## Chapter 6 audit — 2026-12-02

Audits Chapter 6 of Operating Systems & Runtime Internals (`os-diagnostics`)
at f3937d7 with the audit-subject skill and records the result in
`docs/reviews/operating-systems-runtime-internals-chapter-6-audit-2026-12-02.md`;
adds the chapter's entry to `IMPLEMENTATION.md`. No lesson changes; the
overview lists no experiment for this chapter, so it needed no alignment.

Inventory: `pnpm subject:report operating-systems-runtime-internals#os-diagnostics`
at f3937d7: three lessons, 70 minutes, 27 hidden contract cases, no flags.
Scores: P0 0, P1 0, P2 0, P3 5 (evidence adapted from the proposal, the
inlining explanation as a hypothesis, a CPU-only USE recording, runner and
source changes to review, interpreter-only proportions). With no P0 or P1
findings, nothing else was fixed.

Same command as the previous entry. Results are in the next paragraph.

Results: zero type errors, warnings or hints; formatting and lint passed; 973
tests passed and 1 skipped in 129 files (the Docker test); 68 pages; 268
browser tests.

## concurrency-models lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/concurrency-models`, the first
page of Chapter 7, with the draft-lesson skill, on branch
`claude/focused-thompson-44w0t5-chapter-7`, which starts from Chapter 6's
branch because that chapter's pull request (jinsts/anvaya#26) has not
merged. The learner sees what a waiting request holds under an event loop, a
thread pool and goroutines, predicts finish times for one load under four
runtimes (the event loop visible, the rest with the recording behind a
disclosure), and sizes a thread pool. The epoll lesson now links here; the
catalog sidebar test lists the new chapter.

Evidence: `models.mjs` serves eight requests that arrive together (5 ms of
CPU, then a 50 ms wait) on one event loop with a timer wait, on the same loop
with `Atomics.wait` blocking the thread, and on four worker threads that each
block during the wait. Recorded through the runner's `node` kind as
`models.json` on 2026-12-02 at 17:16 UTC in the cloud container (Node
v24.14.0, Linux 6.18.44-fc-v1098, KVM, 4 vCPUs), not on the owner's WSL2
machine, after the load average fell below 0.5: last finishes 91, 443 and
115 ms against the model's 90, 440 and 110. Two trial runs gave the same
shapes. Goroutines are modelled only; the Go chapter records them.

Model and tests: `serve.ts` simulates cores, slots and whether a wait holds a
core, first come first served. Model tests pass for the expected output, card
01's answer, every recorded finish within 5% below and 15% above the model,
and the blocked loop's last finish four to six times the free loop's. Nine
hidden contract cases pass; `pnpm lab operating-systems-runtime-internals/concurrency-models`
fails all nine against the starter. A separate Python simulation in 1 ms
steps, written from the contract, agreed with the seven value cases and five
refusals.

Sources opened on 2026-12-02 before citing: Node.js's "Don't Block the Event
Loop" and "The Node.js Event Loop" guides (their `/en/learn/` addresses
redirect to `/learn/`), the `worker_threads` API page, and Effective Go. No
problem in the registered bank applies; none is linked.

Same command as the previous entry. Results: zero type errors, warnings or
hints; formatting and lint passed; 986 tests passed and 1 skipped in 131
files (the Docker test); 69 pages; 272 browser tests. `pnpm subject:report
operating-systems-runtime-internals/concurrency-models`: no flags. The first
lint caught an unregistered skill (`estimation`), replaced. Two analogies were
replaced before committing because the epoll lesson uses a waiter and the
architecture pipelining lesson uses laundry.

Visual review: `pnpm shots` captured the event-loop chart at 1280 and 390 px
in both themes and the page at 390 px without JavaScript; a scratch script
captured the four-model chart with the recording. No overflow.

For the owner: the call-centre analogy; the pool-sizing formula is derived
from the model, not cited; the `work` service the hook mentions is planned in
the proposal and not built yet; goroutines are not recorded here.

## gc-designs lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/gc-designs`, Chapter 7's second
and last page, with the draft-lesson skill. The learner reads tricolor
marking, steps through a pointer moving during marking with the write
barrier off and on (an interactive stepper with a prediction, and both runs
as lists behind a disclosure), and reads a recorded V8 trace of young and
whole-heap collections. The allocators lesson now links here. Chapter 7's
path section has no planned topics left.

Evidence: `gc.mjs` allocates two million short-lived objects and keeps one in
twenty, run with `node --trace-gc` through the runner's `node` kind; the
parser keeps each collection's kind, heap sizes, pause and, where V8 reports
it, incremental marking steps. Recorded as `gc.json` on 2026-12-02 at 17:28
UTC in the cloud container (Node v24.14.0, Linux 6.18.44-fc-v1098, KVM, 4
vCPUs), not on the owner's WSL2 machine, after the load average fell below
0.5: 30 scavenges (median pause 0.55 ms, longest 3.79 ms) and one
Mark-Compact (6.24 ms final pause after 2.4 ms of marking in 40 steps). Three
trial runs gave 30 scavenges and one Mark-Compact each.

Model and tests: `mark.ts` marks with three colours from a first-in,
first-out worklist, applies the program's writes between scans, and
optionally runs a Dijkstra-style barrier. Model tests pass for the expected
output, the barrier shading C at the write, card 01's answer and the
recording's relationships (at least ten scavenges, more than ten per
Mark-Compact, median scavenge pause below every Mark-Compact pause, marking
partly in steps). The stepper has unit tests for both runs and a browser test
that toggles the barrier, predicts and steps by keyboard. Nine hidden
contract cases pass; `pnpm lab operating-systems-runtime-internals/gc-designs`
fails all nine against the starter. A separate Python implementation written
from the contract agreed with the seven value cases and four refusals.

Sources opened on 2026-12-02 before citing: the V8 blog's "Concurrent
marking in V8" and "Trash talk", and Node.js's command-line options page. No
problem in the registered bank applies; none is linked.

Same command as the previous entry. Results: zero type errors, warnings or
hints; formatting and lint passed; 1,001 tests passed and 1 skipped in 134
files (the Docker test); 70 pages; 278 browser tests. `pnpm subject:report
operating-systems-runtime-internals/gc-designs`: no flags. The first gate
failed four browser tests (two pages, two viewports) because the page had no
figure visible outside a disclosure; a static figure of the example heap now
sits above the stepper.

Visual review: `pnpm shots` captured the heap figure and, with `--select`, the
stepper at 1280 and 390 px in both themes, and the page at 390 px without
JavaScript; a scratch script captured both step lists and the GC table. The
barrier checkbox rendered oversized above its label and the table wrapped its
units at 390 px; both fixed and recaptured.

For the owner: the warehouse-audit analogy; the model's worklist order and
step granularity are simplifications; the recorded counts depend on the heap
sizes V8 chose here.

## Chapter 7 audit — 2026-12-02

Audits Chapter 7 of Operating Systems & Runtime Internals
(`os-runtime-models`) at a148d5c with the audit-subject skill and records the
result in
`docs/reviews/operating-systems-runtime-internals-chapter-7-audit-2026-12-02.md`;
adds the chapter's entry to `IMPLEMENTATION.md`. The report raised one L6
flag on gc-designs: the prediction before the stepper was followed by the
heap figure. The figure now comes before the prediction; the report then
showed no flags. No other lesson change.

Inventory: two lessons, 60 minutes, 18 hidden contract cases. Scores: P0 0,
P1 0, P2 0, P3 4 (goroutines modelled not recorded, threads recorded with
Node workers, pool sizing derived, one barrier design).

Same command as the previous entry. Results are in the next paragraph.

Results: zero type errors, warnings or hints; formatting and lint passed;
1,001 tests passed and 1 skipped in 134 files (the Docker test); 70 pages;
278 browser tests.

## event-loop lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/event-loop`, the first page of
Chapter 8, with the draft-lesson skill, on branch
`claude/focused-thompson-44w0t5-chapter-8`, which starts from Chapter 7's
branch because that chapter's pull request (jinsts/anvaya#27) has not
merged. The learner reads the loop's phases (visible), predicts timeout
against immediate inside an I/O callback and from the main module (model and
Node behind a disclosure), and predicts whether a bigger thread pool finishes
CPU-bound work sooner (recording behind a disclosure). The
concurrency-models lesson now links here; the catalog sidebar test lists the
new chapter.

Evidence: `loop.mjs` runs three orderings Node documents as fixed, the
main-module race in fresh processes, and eight `pbkdf2` hashes with
`UV_THREADPOOL_SIZE` 4 and 8. The runner's parser throws if Node runs a fixed
ordering differently, so every gate run (quick mode: 3 races, small hashes)
checks them against real Node, as the proposal asked. Recorded as
`loop.json` on 2026-12-02 at 17:55 UTC in the cloud container (Node v24.14.0,
Linux 6.18.44-fc-v1098, KVM, 4 vCPUs), not on the owner's WSL2 machine, after
the load average fell below 0.5: fixed orders as documented; main-module race
47 immediate-first and 3 timeout-first of 50; pool of 4 finished at 57–69 ms
and 114–133 ms, pool of 8 at 88–189 ms. Trial runs gave the same shapes.

Model and tests: `phases.ts` runs timers, poll (blocking only when nothing
else waits), check and close, with a 1 ms minimum timeout and a loop start
time. Model tests pass for the expected output, card 01's answer, Node's
recorded orders against the model, the race going both ways, and the pool's
two waves and no earlier finish at 8. Nine hidden contract cases pass;
`pnpm lab operating-systems-runtime-internals/event-loop` fails all nine
against the starter. A separate Python simulation written from the contract
agreed with the eight value checks and three refusals.

Sources opened on 2026-12-02 before citing: Node.js's event-loop guide (its
`/en/learn/` address redirects), libuv's design overview, and Node.js's
command-line options (UV_THREADPOOL_SIZE, its default and the APIs that use
the pool). No problem in the registered bank applies; none is linked.

Same command as the previous entry. Results: zero type errors, warnings or
hints; formatting and lint passed; 1,014 tests passed and 1 skipped in 136
files (the Docker test); 71 pages; 282 browser tests. `pnpm subject:report
operating-systems-runtime-internals/event-loop`: no flags.

Visual review: `pnpm shots` captured the phases figure at 1280 and 390 px in
both themes and the page at 390 px without JavaScript; a scratch script
captured the ordering and pool figures. No overflow; nothing needed changing.

For the owner: the museum-guard analogy; the model leaves out the pending and
idle phases and the pool's limit; the main-module race's split depends on the
machine.

## microtasks lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/microtasks`, Chapter 8's second
page, with the draft-lesson skill. The learner sees what the example's main
body leaves in each queue (visible), predicts its order as CommonJS and as an
ES module (behind a disclosure), and learns how the nextTick and promise
queues alternate and can starve the loop. The event-loop lesson now links
here.

Evidence: as the proposal planned, the hidden cases are checked against real
Node in the gate rather than recorded. `cases.ts` holds the nine ordering
cases; `node.test.ts` renders each with `toJavaScript`, runs it as `.cjs` or
`.mjs` under the gate's Node (v24.14.0 here) and checks the printed order, as
it does for the card's program and the example (`example.cjs`, shown on the
page, is checked to equal the rendered example). A first trial compared the
model with real Node on ten programs in both module types: all matched.

Model and tests: `queues.ts` runs the main body, empties nextTick then
promise queues until both are empty (promises first once after an ES module's
body), then runs immediates in order with the same emptying after each.
Model tests pass for the expected output, card 01's answer (also run in real
Node) and the rendering. Ten hidden contract cases pass (nine orders and the
refusals); `pnpm lab operating-systems-runtime-internals/microtasks` fails all
ten against the starter. The real-Node runs are the independent cross-check.

Sources opened on 2026-12-02 before citing: Node.js's `process` API page
(nextTick, queueMicrotask and the CommonJS and ES module difference) and the
event-loop guide. The proposal also named ECMA-262's job queues; tc39.es was
refused by this environment's network policy, so it is not cited. No problem
in the registered bank applies; none is linked.

Same command as the previous entry. Results: zero type errors, warnings or
hints; formatting and lint passed; 1,038 tests passed and 1 skipped in 139
files (the Docker test); 72 pages; 286 browser tests. `pnpm subject:report
operating-systems-runtime-internals/microtasks`: no flags, after the contract
titles were written out literally (the report counts them; a loop had hidden
them).

Visual review: `pnpm shots` captured the queue snapshot at 1280 and 390 px in
both themes and the page at 390 px without JavaScript; a scratch script
captured the order figure. No overflow.

For the owner: the editor's sticky-notes analogy; await's extra steps and
rejections are left out of the model; ECMA-262 is not cited because it could
not be opened here.

## blocking-the-loop lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/blocking-the-loop`, Chapter 8's
last page, with the draft-lesson skill. The learner reads what an event-loop
delay monitor records (the model's samples visible), predicts the
percentiles and collector activity of three recorded runs (behind a
disclosure), and learns to offload CPU work. The event-loop lesson now links
here. Chapter 8's path section has no planned topics left.

Evidence: `blocking.mjs` measures `monitorEventLoopDelay` (10 ms resolution)
for two seconds idle, with 30 ms of CPU work and short-lived allocations
every 100 ms on the main thread, and with the same work on a worker, under
`node --trace-gc`; it prints a marker as each phase starts so the parser
attributes collections to phases and threads. Recorded as `blocking.json` on
2026-12-02 at 18:18 UTC in the cloud container (Node v24.14.0, Linux
6.18.44-fc-v1098, KVM, 4 vCPUs), not on the owner's WSL2 machine, after the
load average fell below 0.5: idle p99 10.5 ms; inline p50 10.2, p99 39.5,
max 40.5 ms, 148 main-thread collections (longest 3.98 ms); worker p99 10.9
ms, 0 main-thread and 119 worker collections. Two trial runs gave the same
picture.

Model and tests: `delay.ts` is the monitor's timer, set again from when it
fires, with nearest-rank percentiles; it predicts 40 ms for the inline run's
p99 and maximum. Model tests pass for the expected output, card 01's answer
and the recording's relationships the lesson states. Nine hidden contract
cases pass; `pnpm lab operating-systems-runtime-internals/blocking-the-loop`
fails all nine against the starter. A separate Python simulation in 1 ms
steps, written from the contract, agreed with the eight value cases and three
refusals. My first hand answer for card 01 was wrong (nine samples instead of
ten); the model test caught it.

Sources opened on 2026-12-02 before citing: Node.js's `perf_hooks` and
`worker_threads` pages, the "Don't Block the Event Loop" guide, and the V8
blog's "Trash talk". "Each worker has its own heap" was removed while
drafting because no opened page states it; the page says what the recording
showed instead. No problem in the registered bank applies; none is linked.

Same command as the previous entry. Results: zero type errors, warnings or
hints; formatting and lint passed; 1,051 tests passed and 1 skipped in 141
files (the Docker test); 73 pages; 290 browser tests. `pnpm subject:report
operating-systems-runtime-internals/blocking-the-loop`: no flags.

Visual review: `pnpm shots` captured the model's samples at 1280 and 390 px
in both themes and the page at 390 px without JavaScript; a scratch script
captured the recording table. No overflow. The analogy was changed before
committing because the SIMD lesson uses a cashier.

For the owner: the level-crossing analogy; the monitor model leaves out timer
jitter and histogram rounding; the GC attribution to threads relies on V8's
isolate addresses in `--trace-gc` lines.

## Chapter 8 audit — 2026-12-02

Audits Chapter 8 of Operating Systems & Runtime Internals (`os-nodejs`) at
bcd5a03 with the audit-subject skill and records the result in
`docs/reviews/operating-systems-runtime-internals-chapter-8-audit-2026-12-02.md`;
adds the chapter's entry to `IMPLEMENTATION.md`. No lesson changes; the
overview's Node.js experiment is the one the blocking-the-loop page runs.

Inventory: three lessons, 75 minutes, 28 hidden contract cases, no flags.
Scores: P0 0, P1 0, P2 0, P3 4 (a simplified phase model, ECMA-262 not
cited, stand-in scripts instead of `work`, collections attributed to threads
by isolate).

Same command as the previous entry. Results are in the next paragraph.

Results: zero type errors, warnings or hints; formatting and lint passed;
1,051 tests passed and 1 skipped in 141 files (the Docker test); 73 pages;
290 browser tests.

## jvm-execution lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/jvm-execution`, the first page of
Chapter 9, with the draft-lesson skill, on branch
`claude/focused-thompson-44w0t5-chapter-9`, which starts from Chapter 8's
branch because that chapter's pull request (jinsts/anvaya#28) has not
merged. The learner reads `javap -c` output for a small method, sees the
model's tiers for 2,000 calls (visible), and predicts the recorded warm-up
with and without the JIT (behind a disclosure). The flame-graphs lesson now
links here; the catalog sidebar test lists the new chapter.

Runner change: `scripts/native.ts` gains a `java` measurement kind, which
compiles sources with the existing `javaBuild`, runs `java` with options in
an empty folder with `JAVA_TOOL_OPTIONS`, `_JAVA_OPTIONS` and
`JDK_JAVA_OPTIONS` removed, and passes the parser its output and the files
it wrote; it records `runtime` (the JDK's version line) instead of
`compiler`. A new test in `tests/unit/native-runner.test.ts` runs one with
the real JDK (skipped where `ANVAYA_JAVA_HOME` is unset), and the
tools-per-kind test covers it.

Evidence: `Hot.java` calls `score` in 40 batches of 1,000 calls. Its
`javap -c` listing is a new drift-checked artifact, `hot-javap.txt`; `--record`
rewrote no other artifact (it added the unused `cc-arm64` toolchain entry
again, reverted). Recorded through the `java` kind as `hot-jit.json`
(`-XX:+PrintCompilation`) and `hot-interpreted.json` (`-Xint`) on 2026-12-02
in the cloud container (OpenJDK 21.0.13.1, Linux 6.18.44-fc-v1098, KVM, 4
vCPUs), not on the owner's WSL2 machine, after the load average fell below
0.5: `score` compiled at tier 3 at 31 ms and tier 4 at 53 ms, tier-3 code
made not entrant at 55 ms; batches from 364 ns a call to 25; `-Xint` 331–374
ns throughout. The JIT run has a later batch at 392 ns and a second drop near
batch 24 that `score`'s log does not explain; the page says so and claims
only the relationships below.

Model and tests: `tiers.ts` counts calls through tier thresholds with
optional deoptimization and costs per tier, all illustrative. Model tests
pass for the expected output, card 01's answer, the javap listing's
operations, and the recording's relationships (tier 3 before tier 4, tier-3
code retired, no `-Xint` compilations, the first batch the slowest of the
first five and over three times the final ten's median, the final ten over
ten times faster than `-Xint`, `-Xint` within a factor of 1.5). Nine hidden
contract cases pass; `pnpm lab operating-systems-runtime-internals/jvm-execution`
fails all nine against the starter. A separate Python implementation written
from the contract agreed with the six value cases and five refusals.

Sources opened on 2026-12-02 before citing: the JVM specification's chapter
2, the `java` and `javap` manual pages for JDK 21, and Oracle's HotSpot
performance enhancements page. No problem in the registered bank applies;
none is linked.

Same command as the previous entry. Results: zero type errors, warnings or
hints; formatting and lint passed; 1,066 tests passed and 1 skipped in 143
files (the Docker test); 74 pages; 294 browser tests. `pnpm subject:report
operating-systems-runtime-internals/jvm-execution`: no flags.

Visual review: `pnpm shots` captured the tier bands at 1280 and 390 px in
both themes and the page at 390 px without JavaScript; a scratch script
captured the recorded batches. Reviewing them showed the first batch was not
the slowest overall, which the draft had said; the text was corrected.

For the owner: the barista analogy; the thresholds and costs are
illustrative, not HotSpot's; the deoptimization explanation in an interview
answer is general knowledge, not from an opened page; the runner change needs
your review.

## jvm-g1 lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/jvm-g1`, Chapter 9's second
page, with the draft-lesson skill. The learner reads G1's two phases and
their pauses (an illustrative log, read by the model, visible), predicts the
pause kinds and share of a recorded run (behind a disclosure), and learns
which signs in a log matter. The gc-designs lesson now links here.

Evidence: `Work.java` is the proposal's `work` service's request handling
without the network (eight threads; short-lived responses; one in four kept
in a cache of the 5,000 most recent; a 1 ms sleep as the blocking call). A
first trial with 1,000,000-entry latency arrays per thread could not run in a
64 MB heap; the arrays were cut to 200,000. At 128 MB only young pauses
appeared, so the recording uses 64 MB, where whole cycles happen within
seconds. Recorded through the `java` kind as `work-g1.json` (`-Xmx64m
-Xlog:gc`, six seconds) on 2026-12-02 at 18:54 UTC in the cloud container
(OpenJDK 21.0.13.1, Linux 6.18.44-fc-v1098, KVM, 4 vCPUs), not on the owner's
WSL2 machine, after the load average fell below 0.5: 41,690 requests (p50
1.1 ms, p99 1.8 ms, max 22.5 ms); 59 pauses (15 young, 9 each of concurrent
start, remark, cleanup and prepare mixed, 8 mixed), median 1.39 ms, longest
2.56 ms, 73.2 ms in all.

Model and tests: `g1log.ts` parses `-Xlog:gc` pause lines into kinds, heap
before and after, and pause, with nearest-rank median and p99, maximum and
total. Model tests pass for the expected output, card 01's answer and the
recording's relationships the lesson states. Nine hidden contract cases
pass; `pnpm lab operating-systems-runtime-internals/jvm-g1` fails all nine
against the starter. A separate Python implementation written from the
contract agreed with the eight value cases and the refusal.

Sources opened on 2026-12-02 before citing: the JDK 21 GC tuning guide's G1
chapter and the `java` manual page. No problem in the registered bank
applies; none is linked.

Same command as the previous entry. Results: zero type errors, warnings or
hints; formatting and lint passed; 1,079 tests passed and 1 skipped in 145
files (the Docker test); 75 pages; 298 browser tests. `pnpm subject:report
operating-systems-runtime-internals/jvm-g1`: no flags.

Visual review: `pnpm shots` captured the cycle figure at 1280 and 390 px in
both themes and the page at 390 px without JavaScript; a scratch script
captured the recorded summary. No overflow. The analogy was changed before
committing because the page-tables lesson uses a library.

For the owner: the restaurant-kitchen analogy; `Work.java` stands in for the
planned `work` service's handler (no network); the 64 MB heap is chosen to
show whole cycles quickly; that the collector did not set request p99 is an
inference from the pause lengths, not a correlation of pauses with requests.

## jvm-zgc lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/jvm-zgc`, Chapter 9's third page,
with the draft-lesson skill. The learner reads generational ZGC's pauses and
concurrent phases (an illustrative log, read by the model, visible) and
predicts how the same recorded workload compares under G1 and ZGC (behind a
disclosure). The G1 lesson now links here.

Evidence: the G1 lesson's `Work.java` again, six seconds in a 64 MB heap,
with `-XX:+UseZGC -XX:+ZGenerational -Xlog:gc,gc+phases`, through the `java`
kind as `work-zgc.json`. The first recording kept no collection lines: the
registry's filter matched `[gc]` and `[gc,…]` but not ZGC's padded
`[gc       ]`; the filter now also accepts whitespace, and the run was
recorded again on 2026-12-02 at 19:06 UTC in the cloud container (OpenJDK
21.0.13.1, Linux 6.18.44-fc-v1098, KVM, 4 vCPUs), not on the owner's WSL2
machine, after the load average fell below 0.5: 41,694 requests (p99 1.5
ms); 20 major and 151 minor collections, 559 pauses, longest 0.072 ms, 7.6 ms
paused in all, 1,239 ms of concurrent phases logged. The G1 recording was not
re-recorded; the wider filter selects the same lines from G1's log.

Model and tests: `zgclog.ts` parses pauses by generation (`y:`, `Y:`, `O:`)
and kind, counts collections on their closing lines, and sums concurrent
phases. A first version knew only `Y:` and `O:`; the real log's `y:` (minor
collections) made it throw, and the parser and contract now cover it. Model
tests pass for the expected output, card 01's answer and the comparisons the
lesson states between the two recordings. Nine hidden contract cases pass;
`pnpm lab operating-systems-runtime-internals/jvm-zgc` fails all nine against
the starter. A separate Python implementation written from the contract
agreed with the eight value cases and the refusal.

Sources opened on 2026-12-02 before citing: JEP 439 and the JDK 21 GC tuning
guide's available-collectors and G1 pages. The guide's JDK 21 ZGC page now
redirects to another release's documentation, so it is not cited. No
problem in the registered bank applies; none is linked.

Same command as the previous entry. Results: zero type errors, warnings or
hints; formatting and lint passed; 1,093 tests passed and 1 skipped in 147
files (the Docker test); 76 pages; 302 browser tests. `pnpm subject:report
operating-systems-runtime-internals/jvm-zgc`: no flags.

Visual review: `pnpm shots` captured the phase figure at 1280 and 390 px in
both themes and the page at 390 px without JavaScript; a scratch script
captured the comparison table. No overflow.

For the owner: the road-crew analogy; G1's concurrent marking time is not
summed for comparison (its log line was not parsed); the small heap
exaggerates both collectors' activity, deliberately.

## jvm-threads lesson — 2026-12-02

Drafts `operating-systems-runtime-internals/jvm-threads`, Chapter 9's last
page, with the draft-lesson skill. The learner reads carriers, mounting and
pinning (the model's four handlers on two carriers, visible), predicts three
recorded experiments (behind a disclosure) and reads a JSON thread dump. The
concurrency-models and deadlock lessons now link here. Chapter 9's path
section has no planned topics left.

Evidence: `Threads.java` times 1,000 tasks that each sleep 100 ms on 100
platform threads and on virtual threads; eight virtual threads sleeping
100 ms inside `synchronized` and holding a `ReentrantLock`, on two carriers
(`-Djdk.virtualThreadScheduler.parallelism=2`); and runs
`jcmd <pid> Thread.dump_to_file -format=json` on itself while 100 virtual
threads sleep. The runner's parser reads the dump file the `java` kind hands
it. Recorded as `threads.json` on 2026-12-02 at 19:19 UTC in the cloud
container (OpenJDK 21.0.13.1, Linux 6.18.44-fc-v1098, KVM, 4 vCPUs), not on
the owner's WSL2 machine, after the load average fell below 0.5: 1,020 ms
against 120 ms; 403 ms against 101 ms; jcmd exit 0, with 100 threads under
`ThreadPerTaskExecutor` parked in `VirtualThread.parkNanos` and 2 in the
scheduler's `ForkJoinPool-1`. A first program counted `"virtual": true` in
the dump, a key JDK 21's format does not have; counting moved to the parser.
A first parser read "100" from "platform 100" as the time; it now reads the
third field, and the run was recorded again.

Model and tests: `carriers.ts` runs virtual threads' steps on carriers; a
mounted thread keeps its carrier across CPU and pinned steps and unmounts to
sleep. A first version queued a thread for a carrier before it could start a
sleep; the hand-worked case caught it. Model tests pass for the expected
output, card 01's answer and the recording's relationships the lesson states.
Nine hidden contract cases pass; `pnpm lab operating-systems-runtime-internals/jvm-threads`
fails all nine against the starter. A separate Python simulation in 1 ms
steps agreed with the eight value cases and four refusals. My first written
walkthrough of card 01 named the wrong carrier; it was corrected to the
model's sequence.

Sources opened on 2026-12-02 before citing: JEP 444 and the `java` manual
page. No problem in the registered bank applies; none is linked.

Same command as the previous entry. Results: zero type errors, warnings or
hints; formatting and lint passed; 1,107 tests passed and 1 skipped in 149
files (the Docker test); 77 pages; 306 browser tests. `pnpm subject:report
operating-systems-runtime-internals/jvm-threads`: no flags, after the list of
experiments was moved before the prediction (it had flagged L6).

Visual review: `pnpm shots` captured the carrier figure at 1280 and 390 px in
both themes and the page at 390 px without JavaScript; a scratch script
captured the recording. No overflow.

For the owner: the ferry analogy; the model leaves out the scheduler's
compensating carriers and time slicing; card 02's JDBC service is
hypothetical.

## Chapter 9 audit — 2026-12-03

Audits Chapter 9 of Operating Systems & Runtime Internals (`os-jvm`) at
e61cfaf with the audit-subject skill and records the result in
`docs/reviews/operating-systems-runtime-internals-chapter-9-audit-2026-12-03.md`;
adds the chapter's entry to `IMPLEMENTATION.md`. No lesson changes; the
overview's G1-against-ZGC experiment is the one the ZGC page runs.

Inventory: four lessons, 110 minutes, 36 hidden contract cases, no flags.
Scores: P0 0, P1 0, P2 0, P3 4 (unexplained steps in the JIT run, the ZGC
guide page not cited, small heaps, the new `java` kind to review).

Same command as the previous entry, after this session's container was
restarted (kernel 6.18.44-fc-v1157; the toolchains in /tmp were intact).
Results are in the next paragraph.

Results: zero type errors, warnings or hints; formatting and lint passed;
1,107 tests passed and 1 skipped in 149 files (the Docker test); 77 pages;
306 browser tests.

## go-scheduler lesson — 2026-12-03

Drafts `operating-systems-runtime-internals/go-scheduler`, Chapter 10's first
page, with the draft-lesson skill, on a new branch built on Chapter 9's. The
learner reads G, M and P from the runtime's design comment, sees eight
goroutines queued on one P (visible figure), predicts which P runs the last
one and steps the model in a keyboard-operable stepper (an island; the same
events are listed behind "Check after stepping" for readers without
JavaScript), then predicts a recording of `GOMAXPROCS` scaling and a
system-call handoff. The concurrency-models and cgroups-cpu lessons now link
here.

Platform change: the shared runner gains a `go` measurement kind, like the
`node` and `java` kinds: `go build` with optional build flags, a run with
extra environment, allowed exit statuses, and the parser receiving standard
output, standard error (where the Go runtime traces) and the files written. A
unit test builds and runs a real Go program through it.

Evidence: `sched.go` times one fixed unit of CPU work (30,000,000 xorshift
steps; a first version spun for a fixed time, which hid sharing a P); eight
units on `GOMAXPROCS` 1, 2 and 4; and, with `GOMAXPROCS` 1, four units beside a
goroutine in a 300 ms `nanosleep` system call, reading `Threads:` from
`/proc/self/status` during the call. Recorded as `sched.json` on 2026-12-03 at
04:14 UTC in the cloud container (go1.26.8, Linux 6.18.44-fc-v1157, KVM, 4
vCPUs), not on the owner's WSL2 machine, after the load average fell below
0.5: one unit 47 ms; eight units 376, 194 and 108 ms; with the blocked call,
the work finished at 196 ms, the call at 300 ms, and the process had 5 OS
threads.

Model and tests: `gmp.ts` runs goroutines on Ps with local queues; idle Ps,
in index order, steal half (rounded up) of the longest other queue from its
front. Model tests pass for the expected output, card 01's answer and the
recording's relationships the lesson states. Nine hidden contract cases pass;
`pnpm lab operating-systems-runtime-internals/go-scheduler` fails all nine
against the starter. A separate Python implementation written from the
contract agreed with the seven value cases and five refusals. The stepper has
a unit test (a steal and scoring the prediction) and a browser test that
predicts and steps with the keyboard.

Sources opened on 2026-12-03 before citing: `runtime/proc.go` (the design
comment, `runqsteal`, `handoffp`, `sysmon`), the `runtime` package
documentation (GOMAXPROCS, threads in system calls, the cgroup-based default
and its language-version note) and Effective Go. No problem in the
registered bank applies; none is linked.

Checks: `pnpm verify` with the toolchain environment (ANVAYA_CC,
ANVAYA_BINUTILS, ANVAYA_STRACE, ANVAYA_JAVA_HOME, ANVAYA_GO): zero type
errors, formatting and lint passed, 1,123 tests passed and 1 skipped in 152
files (the Docker test), 78 pages, 312 browser tests. Run again after the
visual fixes below: the same counts, all passing. `pnpm subject:report
operating-systems-runtime-internals#os-go-runtime`: no flags.

Visual review: `pnpm shots` captured the starting figure and the stepper at
1280 and 390 px in both themes and the page at 390 px without JavaScript; a
scratch script captured both disclosures. No overflow. The first captures
showed the prose list rules indenting and staggering the queue boxes; the
stepper's and the figure's lists now reset them. A heading said "a hundred
thousand" goroutines where the text says tens of thousands; it now agrees.

For the owner: the orchard analogy; the model leaves out the global queue,
the network poller, preemption, spinning threads and system calls (the
recording shows the handoff instead); the thread count of 5 includes threads
the runtime starts for itself, so only "at least two" is claimed; the
`go` runner kind changes a platform file.

## go-gc lesson — 2026-12-03

Drafts `operating-systems-runtime-internals/go-gc`, Chapter 10's second page,
with the draft-lesson skill. The learner reads the compiler's escape-analysis
report (visible), the GC guide's heap-target formula with the model's targets
for four settings (visible), then predicts three recorded gctrace runs. The
gc-designs and memory-limits lessons now link here.

Platform change: the shared runner's Go runs (builds, artifacts and the `go`
measurement kind) now remove `GOGC`, `GOMEMLIMIT`, `GODEBUG` and `GOMAXPROCS`
inherited from the caller's environment, as the Java runs already remove JVM
option variables; a measurement sets them through its run-time environment.
The runner's real-Go unit test now passes `GOGC=50` in and checks the program
does not see it.

Evidence: `escape.txt`, `go build -gcflags=-m escape.go`, is a drift-checked
artifact through the existing `go-escape` kind: two points "moved to heap",
one parameter that "does not escape", and nothing for `sum`'s stack value
(`//go:noinline` keeps inlining out of the report). `alloc.go` keeps 20 MB
live and allocates 400 MB in 64 KB pieces with some work between them (a
first version without the work let allocation outrun marking, and the live
heap read up to 90 MB). Recorded through the `go` kind with
`GODEBUG=gctrace=1` as `gogc100.json`, `gogc200.json` and `limit40.json` on
2026-12-03 at 04:36 UTC in the cloud container (go1.26.8, Linux
6.18.44-fc-v1157, KVM, 4 vCPUs), not on the owner's WSL2 machine, after the
load average fell below 0.5: 24, 12 and 30 cycles; steady goals 37–41, 61–65
and 33–34 MB with 20 MB live.

Model and tests: `target.ts` computes the target as the lower of the GOGC
formula and the limit minus other runtime memory, the headroom and whole
cycles for an allocation. It reproduces the guide's own example (8 MB live,
2 MB of roots: 18 MB at GOGC=100). Model tests pass for the expected output,
card 01's answer, the escape report and the recordings' relationships the
lesson states. Nine hidden contract cases pass; `pnpm lab
operating-systems-runtime-internals/go-gc` fails all nine against the
starter. A separate Python implementation written from the contract agreed
with the eight value checks and seven refusals.

Sources opened on 2026-12-03 before citing: the Go GC guide (escape analysis,
mark-sweep and non-moving, the GOGC formula and takeaway, the memory limit,
its soft 50% CPU cap and the advice on containers, latency) and the runtime
package's gctrace field list. No problem in the registered bank applies;
none is linked.

Checks: `pnpm verify` with the toolchain environment: zero type errors,
formatting and lint passed, 1,138 tests passed and 1 skipped in 154 files
(the Docker test), 79 pages, 316 browser tests. Two earlier runs failed and
were fixed: the type check could not resolve a `?raw` import in the lab test,
which now reads the file; and my edit to the runner's Go test had also
changed the identical lines of its Java test.
`pnpm subject:report operating-systems-runtime-internals#os-go-runtime`: no
flags.

Visual review: `pnpm shots` captured the target figure at 1280 and 390 px in
both themes and the page at 390 px without JavaScript; a scratch script
captured the recorded runs. The first recorded figure was a five-column
table that overflowed by 186 px at 390 px; it is now a stacked list, with no
overflow.

For the owner: the carpenter analogy; the model leaves out the minimum heap,
the soft limit's CPU cap and the pacer, so the first cycles of each run are
not compared; gctrace prints whole MB, so goals are compared within
1 + GOGC/100 MB; card 02's service is hypothetical; the runner change to Go
environments.

## go-concurrency lesson — 2026-12-03

Drafts `operating-systems-runtime-internals/go-concurrency`, Chapter 10's
third page, with the draft-lesson skill. The learner reads the memory model's
definition of a data race and its synchronization rules, sees the memory
model's first channel example as two goroutine lanes with the model's edges
(visible), predicts the swapped version under an unbuffered and a buffered
channel, and predicts a recorded race detector run. The race-conditions
lesson now links here.

Evidence: `race.go` has two goroutines add 1,000 each to a counter with no
synchronization, under a mutex, and through a channel to an owning goroutine.
Recorded through the `go` kind with `buildFlags: ['-race']` and allowed exit
status 66 as `race.json` on 2026-12-03 at 04:52 UTC in the cloud container
(go1.26.8, Linux 6.18.44-fc-v1157, KVM, 4 vCPUs), not on the owner's WSL2
machine, after the load average fell below 0.5: exit 66, "Found 1 data
race(s)", a read by goroutine 9 and a previous write by goroutine 8, both in
`main.unsynchronized.func1()` at `race.go:21`; counts 2,000, 2,000 and 2,000.
No runner change was needed.

Model and tests: `hb.ts` builds the happens-before graph of one execution
from program order, go statements, the kth send before the kth receive, the
kth receive before the (k+C)th send, close before a receive it ends, and
unlock before the next lock, and reports unordered conflicting accesses. It
reproduces the memory model's three stated outcomes for its first example
(capacity 10, unbuffered swapped, capacity 1 swapped). Model tests pass for
the expected output, card 01's answer, the unbuffered edges in both
directions, the recording and the model's verdict on `race.go`'s patterns.
Nine hidden contract cases pass; `pnpm lab
operating-systems-runtime-internals/go-concurrency` fails all nine against
the starter. A separate Python implementation written from the contract,
using a fixed-point set of predecessors instead of graph search, agreed with
the eleven value checks and ten refusals. My first expected list of the
unbuffered edges named the wrong target for the go edge; the test now uses
the model's.

Sources opened on 2026-12-03 before citing: the Go memory model (data race,
DRF-SC, happens before, goroutine creation, channel, close and lock rules,
the buffered example's outcome) and the Data Race Detector article (-race,
runtime-only detection, cost, exit code 66). No problem in the registered
bank applies; none is linked.

Checks: `pnpm verify` with the toolchain environment: zero type errors,
formatting and lint passed, 1,152 tests passed and 1 skipped in 156 files
(the Docker test), 80 pages, 320 browser tests.
`pnpm subject:report operating-systems-runtime-internals#os-go-runtime`: no
flags.

Visual review: `pnpm shots` captured the lanes figure at 1280 and 390 px in
both themes and the page at 390 px without JavaScript; a scratch script
captured the three disclosures. No overflow. Racing operations were marked
only by colour; they now also say "(races)".

For the owner: the relay analogy; the model leaves out atomics, RWMutex,
WaitGroup, Once and select; all three counts were right in this run, so the
page claims only that the detector reported the missing order; card 02 is
the memory model's busy-waiting idiom in my own words.

## choosing-a-runtime lesson — 2026-12-03

Drafts `operating-systems-runtime-internals/choosing-a-runtime`, Chapter 10's
and the subject's last page, with the draft-lesson skill. The learner sizes
`work`'s load for a platform pool, virtual threads, goroutines and Node.js
event loops (visible figure from the model), predicts the eight-request burst
under all four concurrency models with recordings from Node.js and Go, reads
one line of evidence per runtime from the earlier chapters' recordings, and
works through four questions for choosing. The concurrency-models page's
finish-time figure now shows the goroutine recording it said would come from
the Go chapter, and its text says so; the concurrency-models, go-scheduler
and jvm-threads pages link here.

Evidence: `work.go` runs the concurrency-models load as goroutines with
`GOMAXPROCS` 4, calibrating 5 ms of fixed CPU work from the fastest of five
timed runs. Recorded through the `go` kind as `work-go.json` on 2026-12-03 at
05:03 UTC in the cloud container (go1.26.8, Linux 6.18.44-fc-v1157, KVM, 4
vCPUs), not on the owner's WSL2 machine, after the load average fell below
0.5: 3,200,487 steps; finishes 56, 56, 56, 58, 58, 61, 61, 63 ms against the
model's 55 ×4 and 60 ×4. A trial run while the gate was busy (55–73 ms) was
not recorded. The evidence figure reads `models.json`, `threads.json`,
`hot-jit.json`, both GC logs through their tested parsers, `work-go.json` and
`gogc100.json`.

Model and tests: `sizing.ts` applies Little's law and the CPU demand to the
four runtime models with a 70% CPU target. Model tests pass for the expected
output, card 01's answer and the recording against the concurrency-models
model. Nine hidden contract cases pass; `pnpm lab
operating-systems-runtime-internals/choosing-a-runtime` fails all nine against
the starter. A separate Python implementation with exact fractions agreed
with the ten value checks and eight refusals.

Sources: the Node.js event-loop guide, JEP 444, Effective Go and the Go GC
guide, all opened earlier in this subject's drafting and again checked for
the quoted phrases today. The proposal's Python free-threading paragraph is
left out: `docs.python.org` is refused by this environment's network proxy,
so the page could not be opened or registered. No problem in the registered
bank applies; none is linked.

Checks: `pnpm verify` with the toolchain environment: type check with 0 errors, formatting and lint passed, 1,164 tests passed and 1 skipped (the Docker test) in 158 files, 81 static pages built and validated, 324 browser tests passed; `pnpm lab` fails all 9 hidden cases against the starter; `pnpm shots` and the disclosure captures at 1280 and 390 px in both themes showed no overflow or page errors.
`pnpm subject:report operating-systems-runtime-internals#os-go-runtime`: four
lessons, no flags.

Visual review: `pnpm shots` captured the sizing figure for this page and the
concurrency-models page's figures at 1280 and 390 px in both themes and both
pages at 390 px without JavaScript; a scratch script captured both
disclosures. No overflow. The finish-time caption first said the Go run was
"in the same environment", though the container had restarted onto a newer
kernel; it now names the Go run's kernel and date. An evidence line said the
JIT's fastest batch came "after JIT compilation", which the Chapter 9 audit
found the compile log does not fully explain; it now says "fastest batch".

For the owner: the parcel-delivery analogy; the 70% CPU target and the four
choosing questions are judgment; the model leaves out memory per thread,
GC, pinning and bursts; card 02's service is hypothetical; the Python
paragraph needs a registered, openable source.

## Chapter 10 audit — 2026-12-03

Audits Chapter 10 of Operating Systems & Runtime Internals (`os-go-runtime`)
at 8353ae6 with the audit-subject skill and records the result in
`docs/reviews/operating-systems-runtime-internals-chapter-10-audit-2026-12-03.md`;
adds the chapter's entry to `IMPLEMENTATION.md` and checks off the `work`
service item, now that `work.go` exists.

Inventory: four lessons, 110 minutes, 36 hidden contract cases, no flags.
Scores: P0 0, P1 1 found and fixed, P2 0, P3 4 (Python free-threading
omitted, the new `go` kind to review, small runs and runtime threads in the
count, recordings across two container boots).

The fix: the capstone's hook reused the parcel-delivery analogy of the
architecture I/O mechanisms lesson, which the previous entry listed for the
owner. It is now a taxi firm's rota; a search of every lesson found no other
taxi analogy.

While checking the audit's claims against the pages, the scheduler page did
not say what its recorded thread count covers; it now says the count comes
from `/proc/self/status` and includes every thread in the process.

Checks: `pnpm verify` with the toolchain environment. Results: 0 type errors, warnings or hints; formatting and lint passed; 1,164 tests passed and 1 skipped (the Docker test) in 158 files; 81 static pages built and validated; 324 browser tests passed. The two prose edits change no figure, so I did not re-run `pnpm shots`.

## Repair the lockfile after the Dependabot merges — 2026-12-03

`main` fails CI after #19, #20 and #21 merged. Git merged their
`pnpm-lock.yaml` changes without a textual conflict, but the combined file
has duplicate keys, so `pnpm install --frozen-lockfile` stops with
`ERR_PNPM_BROKEN_LOCKFILE`. Before that, Dependabot's regenerated lockfile
for #18 had resolved the optional `@emnapi/runtime` peer of
`@astrojs/astro2tsx` to 2.0.0-beta.2 (already in the lockfile for
rolldown's WebAssembly binding), and `astro check` then fails at start-up
with "this.bridge.setLastError is not a function"; reproduced locally.

The fix rebuilds `pnpm-lock.yaml` from #18's lockfile with `main`'s
`package.json` (`@types/react` 19.3.3, `@playwright/test` 1.65.1, `jsdom`
31.0.1, `typescript-eslint` 8.74.0) and adds `@emnapi/runtime` 1.11.1, the
version `main` resolved before, as a devDependency so pnpm resolves the peer
to it. A further `pnpm add` of two other packages kept that resolution.
`@axe-core/playwright` points at `playwright-core` 1.65.1, the same as
`@playwright/test`; `pnpm install --lockfile-only` leaves the file
unchanged and `pnpm install --frozen-lockfile` accepts it.

Checks: `pnpm verify` with the toolchain environment: 0 type errors,
formatting and lint passed, 1,164 tests passed and 1 skipped (the Docker
test) in 158 files, 81 static pages built and validated. The browser tests
could not launch the Chromium build Playwright 1.65.1 expects (1255; this
container has 1243 and must not install another), so they were run with a
temporary, uncommitted config that launches the installed Chromium (1243):
324 browser tests passed. CI runs them with the expected build.

## Dependency and CI refresh — 2026-12-03

Brings every package to its newest release that the toolchain accepts, moves
the runtime pin to Node 24.23.0 (the newest 24 LTS release; the owner chose
to stay within the Node 24 and pnpm 9 majors), and bumps the workflow's
`pnpm/action-setup` from v4 to v6.1.1 and `actions/setup-node` from 7.1.0 to
7.2.0, pinned by commit. `actions/checkout` 7.0.1 and pnpm 9.15.9 were already
the newest.

Upgrades: Astro 7.4.14, `@astrojs/mdx` 8.1.6, `@astrojs/react` 7.1.9,
`@lucide/astro` 1.87.0, Playwright 1.65.2, `@axe-core/playwright` 4.14.1,
Vitest 5.1.2, ESLint 10.16.0, `eslint-plugin-astro` 3.2.3,
`typescript-eslint` 8.74.0, Prettier 3.10.1, Pagefind 1.6.0, globals 17.15.0,
`@testing-library/user-event` 14.6.14, `@types/react` 19.3.3,
`@types/node` 24.19.4, and two majors: `@testing-library/jest-dom` 8.0.0 and
jsdom 31.0.1.

Held back: TypeScript stays on 6.0.3, because `@astrojs/check` 0.9.12
accepts `^5 || ^6` and `typescript-eslint` 8.74.0 accepts `<6.1.0`;
`@types/node` stays on 24 to match the runtime.

One break: Lucide 1.87 renamed the `triangle-alert` icon module to
`triangle-exclamation-point` (its alias list maps `TriangleAlert` to it), so
`Icon.astro` imports the new path and keeps the site's `triangle-alert` name.

Checks, run as the workflow does on Node 24.23.0 without the native toolchain
variables (as in CI): `pnpm install --frozen-lockfile`; `pnpm check` 0 errors,
warnings or hints in 649 files; `pnpm format:check` and `pnpm lint` passed;
`pnpm test` 1,153 tests passed and 12 skipped in 158 files (156 passed, 2
skipped: the native checks without their tools); `pnpm build` built and
validated 81 static pages; `pnpm test:e2e` 324 browser tests passed. This
machine's apt index was stale, so `setup-browser-deps.sh` could not fetch
`libasound2t64`; the same three packages came from a fresh private `resolute`
package list (`scripts/ubuntu-packages.sh`). The full `pnpm verify` with the
native toolchains was not run, and the workflow itself has not run on GitHub.

## Merge `main` into the dependency refresh — 2026-12-09

Merging `main` (the lockfile repair above) into this branch conflicted in
`package.json`, `pnpm-lock.yaml` and this file. `package.json` keeps this
branch's newer versions and adds `main`'s `@emnapi/runtime` 1.11.1 pin, so
`@astrojs/astro2tsx` cannot resolve the 2.0.0-beta.2 peer again. The lockfile
is this branch's, updated with `pnpm install --lockfile-only`; the only change
is the new direct `@emnapi/runtime` 1.11.1 entry. Both records are kept, in
merge order.

Checks, without the native toolchain variables (as in CI), on this
container's Node 24.14.0: `pnpm install --frozen-lockfile` passed;
`pnpm check` 0 errors, warnings or hints; `pnpm format:check` and `pnpm lint`
passed; `pnpm test` 1,153 tests passed and 12 skipped in 158 files (2 files
skipped: the native checks without their tools); `pnpm build` built and
validated 81 static pages; `pnpm test:e2e` 324 browser tests passed. The full
`pnpm verify` with the native toolchains was not run.

## Arrays lesson brought up to the standard — 2026-12-09

**Scope:** `dsa/arrays` leaves the legacy exceptions (enhance-lesson, the
standard's "Known exceptions"). The textbook model (`array-model.ts`) and its
operations (`array-operations.ts`) moved from `src/lib/` into
`labs/dsa/arrays/` as `model.ts` and `operations.ts`, with their unit tests, so
the explorer and both figures import from the lab. New: `insertWithGrowth` (the
attempt lab's reference), `addressOf` (the memory figure), `growthCopies` and
the `GrowthCopies` chart (doubling against growing by one cell), and
`arraysExample()` for the verified output. The old two-exercise lab
(`linearSearch`, `removeAt`, `solution.ts`) is replaced by one attempt lab
with hidden contracts and a second card that prices growth policies. The
predictions moved behind "Check after predicting" disclosures, the
implementation section now ends in the tested model disclosure, and
`estimatedMinutes` went from 45 to 40.

**Models and tests:** `labs/dsa/arrays/model.test.ts` checks the explorer's
trace, every helper's bounds and refusals, the figure's addresses
(1000, 1004, 1008, 1012), `insertWithGrowth` against `planOperation`'s
frame-by-frame copies and shifts for every length, index and capacity the
explorer shows (a second implementation), both growth policies (doubling from
one cell stays below 2m copies and reaches 2m − 3 at m = 2^j + 1; growing by
one copies m(m − 1)/2), both practice reveals, and the verified output with
`toBe`. Every contract case and both growth totals for card 02 (63 and 528)
were recomputed in an independent Python implementation. `pnpm lab dsa/arrays`
failed all 8 cases against the starter; the reference passed them in
`practice.test.ts`.

**Sources and problems:** Both cited pages were opened on 2026-12-09 after the
environment allowed their hosts: Open Data Structures 2.1 (shifting costs
proportional to n − i, `resize()` allocates `max(2n, 1)` and copies,
Lemma 2.1 on resizes over a sequence) and the ECMAScript Array objects section
(exotic objects; no layout or contiguity promise). The five linked problems
were checked with LeetCode's GraphQL `question(titleSlug:)` query (title,
difficulty and `isPaidOnly: false` all match) and their Blind 75 and NeetCode
150 memberships against NeetCode's `.problemSiteData.json`.

**Command and results:** The gate from verify-change.md with every toolchain
variable set (GCC 15.2, binutils 2.46, aarch64 GCC, strace 6.19, OpenJDK
21.0.13.1, Go 1.26.8, Docker 29.9.3 with a daemon started in the container),
`PLAYWRIGHT_PORT=4371`, on Node 24.23.0: `pnpm check` 0 errors, warnings or
hints in 649 files; format and lint passed; `pnpm test` 1,166 tests passed in
158 files with none skipped; `pnpm build` indexed 73 pages and validated 81;
`pnpm test:e2e` 328 browser tests passed (the arrays lesson now runs the
per-lesson standard checks on both projects).

**First-run failures:** The test for "doubling stays below one copy per
append" failed at m = 3 (3 copies); the claim was wrong, and the prose, test
and card 02 now use the correct bound of two copies per append. The first
full gate failed because the container's Node was replaced with the pinned
24.23.0 while Vitest was spawning workers (`ENOENT` on the old binary); the
rerun on 24.23.0 passed. `scripts/setup-jdk-ubuntu.sh` extracted the JDK's
`/etc` links as plain files on this machine; they were relinked by hand in the
`/tmp` toolchain only, and `setup-browser-deps.sh` could not fetch its three
packages, which this container's Chromium does not need (`ldd` reports none
missing).

**Visual review:** `pnpm shots dsa/arrays`: three figures at 1280 and 390 px in
light and dark, overflow 0 px, no console errors, plus the 390 px page without
JavaScript, cropped and read around the explorer and the chart. Review changed
the chart key (prose list margins misaligned its two entries). The step-by-step
disclosure opens without JavaScript; the browser test now asserts that.

**Limits and owner review:** Card 01's prediction first repeated a hidden case
(index 0 into a full one-cell buffer); it now uses a case no contract tests.
Two linked problems (Best Time to Buy and Sell Stock, Product of Array Except
Self) need ideas the lesson does not teach; keeping them is the owner's call
(audit F1). The lesson-scoped audit is
`docs/reviews/dsa-audit-2026-12-09-arrays.md`.

## Hash Maps lesson brought up to the standard — 2026-12-10

**Scope:** `dsa/hash-maps` leaves the legacy exceptions (enhance-lesson, the
standard's "Known exceptions"). The lesson was rewritten around one running
example: the words `array`, `map`, `set`, `list` in four buckets, where `set`
and `list` collide, then `key`, which doubles the table to eight buckets and
splits the collision. New in `labs/dsa/hash-maps/`: a chained hash table model
(`model.ts`: `hashString`, `bucketOf`, `insertKey`, `buildTable`, `lookup`,
and `chainedBuckets` as the attempt lab's reference), `hashMapsExample()` for
the verified output, a nine-case attempt lab, and the `BucketChains` figure
(four buckets in the body, eight inside the second prediction's disclosure).
The old `example.test.ts` moved into `model.test.ts`. `estimatedMinutes` went
from 15 to 30, with new summary and objectives and three cited pages instead
of two.

**Models and tests:** `model.test.ts` checks the string hash for every word
shown (values computed independently in Python), bucket remainders, the
four-bucket layout, both lookups from the first prediction (two comparisons
for `list`, two for the absent `tree`), the resize to eight buckets, that an
equal key is not added twice, that a hash sending every key to one bucket
makes a lookup compare all of them, refused setups, the `Map` word count, both
practice reveals and the verified output with `toBe`. The nine contract cases
were recomputed with an independent Python implementation of the same rules.
`pnpm lab dsa/hash-maps` failed all 9 against the starter; the reference
passed them in `practice.test.ts`.

**Sources and problems:** Opened on 2026-12-09: Open Data Structures 5.1
(array of lists; `add` grows when `n + 1 > t.length` by doubling and
reinserting; `find` and `remove` compare with `equals` along one list; a lemma
bounds the expected list length under multiplicative hashing), 5.2 (the `del`
marker for deleted slots in linear probing) and ECMAScript Map objects ("hash
tables or other mechanisms that, on average, provide access times that are
sublinear", SameValueZero, insertion-order iteration). The nine linked
problems were checked with LeetCode's GraphQL query (titles, difficulty, none
paid-only) and their list memberships against NeetCode's
`.problemSiteData.json` (LRU Cache: NeetCode 150 only; LFU Cache and Ransom
Note: neither).

**Command and results:** Same gate and toolchains as the arrays entry above,
on Node 24.23.0: `pnpm check` 0 errors, warnings or hints in 655 files;
format and lint passed; `pnpm test` 1,186 tests passed in 159 files with none
skipped; `pnpm build` validated 81 pages; `pnpm test:e2e` 328 browser tests
passed (hash maps now runs the per-lesson standard checks).

**First-run failures:** The first gate failed `format:check` on
`BucketChains.astro` after a caption edit; formatted and rerun. The report
first flagged E2 because quote characters in the output were escaped
differently in the MDX and the test; the output now has no quotes. The first
caption listed the words in bucket order while saying "in that order"; it now
lists them in insertion order.

**Visual review:** `pnpm shots dsa/hash-maps` at 1280 and 390 px in light and
dark (overflow 0 px, no console errors) and the 390 px page without
JavaScript. The eight-bucket figure sits in a closed disclosure, so a short
Playwright script opened it and captured it at the same widths and themes.
All images were opened; at 390 px the chain wraps below its bucket label and
stays readable.

**Limits and owner review:** The polynomial string hash is a teaching hash,
not a production one (audit F4). LRU and LFU Cache also need a linked list
(audit F1). The lesson-scoped audit is
`docs/reviews/dsa-audit-2026-12-10-hash-maps.md`.

## Merge `main` into the hash maps branch — 2026-12-16

The arrays pull request merged first. Merging `main` into this branch
conflicted in three files. `docs/SUBJECT_STANDARD.md` now says both DSA
lessons were brought up to the standard (arrays on 2026-12-09, hash maps on
2026-12-10; this branch's wording had given hash maps the earlier date in
error), and that no lesson remains excluded. `tests/e2e/lessons.spec.ts`
keeps an empty `legacy` set, so every lesson, arrays and hash maps included,
runs the per-lesson browser checks. This file keeps both lessons' records,
in merge order.

`pnpm verify` with the native toolchain variables, on Node 24.23.0: zero
type errors (655 files); formatting and lint passed; 1,187 tests in 159 files
passed; 81 pages built and validated; 332 browser tests passed, now with both
DSA lessons in the per-lesson checks. After this paragraph was written,
`pnpm format:check` and `pnpm lint` were run again.

## create-subject proposal: Computer Networking — 2026-12-10

The create-subject skill's Phases 2 and 3 for Computer Networking, stopped
before the owner's intake answers and approval: the owner asked for the
proposal with intake questions and recommended defaults rather than an
interview, so `docs/proposals/computer-networking.md` lists eleven intake
questions with defaults and builds the outline on them. It proposes 28 pages
in 8 chapters (695 minutes; 26 pages and 655 minutes without the two optional
pages), a coverage map, two running threads, a toolchain and evidence plan, a
duplication table, decisions for the owner and risks, and resolves all six
findings of the 2026-11-17 outline audit. No path, subject, source or lesson
file changed.

Candidate source pages were fetched and returned HTTP 200 with the expected
titles: 26 RFCs (RFC 8312 is obsoleted by RFC 9438, which is cited instead),
nine man7 pages, three MDN pages, six _Computer Networks: A Systems Approach_
sections, six _High Performance Browser Networking_ chapters and two Wireshark
User's Guide pages. They were not read in depth per claim; the proposal says
so. Tool availability was checked in this container (kernel 6.18.44, root):
`tcpdump` 4.99.6, iproute2 6.19 and `dig` 9.20.24 run when extracted from
Ubuntu 26.04 packages; a loopback TCP capture inside `unshare -n` recorded the
handshake, data and teardown; the kernel has no `netem`, so impaired-link runs
are planned as owner-run. LeetCode's Validate IP Address was confirmed free;
its list memberships were not checked.

`pnpm verify` with the native toolchain variables, on Node 24.23.0: zero
type errors; formatting and lint passed; 1,165 tests in 158 files passed;
81 pages built and validated; 324 browser tests passed.

## Merge `main` into the networking proposal — 2026-12-16

`main` was merged into this branch twice, after the arrays and then the hash
maps pull requests merged; each time only this file conflicted, and all
records are kept in merge order. After the second merge, `pnpm verify` with
the native toolchain variables, on Node 24.23.0: zero type errors (655
files); formatting and lint passed; 1,187 tests in 159 files passed; 81 pages
built and validated; 332 browser tests passed. After this paragraph was
written, `pnpm format:check` and `pnpm lint` were run again.

## Context switches: a new analogy and the switch cost's wording — 2026-12-10

Chapter 1 audit findings F2 and F4 (P3), with enhance-lesson. The
desk-shared-in-shifts analogy was close to the threads page's shared office,
so the page now uses a chess master in a simultaneous exhibition: each board
keeps its position (the saved state), and the analogy stops at the lines the
master was calculating, which are no use at the next board (caches and the
TLB). A search of the lessons found no other chess analogy. Two interview
answers said a switch costs "about a microsecond"; they now say "around a
microsecond or less", as OSTEP chapter 6 (opened again on 2026-12-10)
reports sub-microsecond results on modern systems. The recorded medians are
unchanged.

`pnpm verify` with the native toolchain variables, on Node 24.23.0: zero
type errors; formatting and lint passed; 1,165 tests in 158 files passed;
81 pages built and validated; 324 browser tests passed. `pnpm lab
operating-systems-runtime-internals/context-switches` fails all 9 cases.
`pnpm subject:report` on the lesson: 0 flags. `pnpm shots` was not run: no
figure changed.

## Allocators: the burst comes from the launcher's workers — 2026-12-10

Chapter 2 audit finding F1 (P3), with enhance-lesson. The allocators page
opened on "a service" after a burst; it now opens on one of the launcher's
workers from the resident-memory page building request objects, so the
retained memory is the same workers' resident size that page taught. No
claim, figure or lab changed.

`pnpm verify` with the native toolchain variables, on Node 24.23.0: zero
type errors; formatting and lint passed; 1,165 tests in 158 files passed;
81 pages built and validated; 324 browser tests passed. `pnpm lab
operating-systems-runtime-internals/allocators` fails every case.
`pnpm subject:report` on the lesson: 0 flags. `pnpm shots` was not run: no
figure changed.

## Microtasks: cite ECMA-262's jobs — 2026-12-10

Chapter 8 audit finding F2 (P3), with enhance-lesson. tc39.es was refused
when the page was drafted; it is reachable now. ECMA-262 9.5 "Jobs and Host
Operations to Enqueue Jobs" and 9.5.5 "HostEnqueuePromiseJob" were opened on
2026-12-10 (the single-page and multipage editions). The page now says, with
quotes, that a promise callback is a job, that a job "must run to completion"
before the next starts, that promise jobs "must run in the same order as"
they were queued, and that the specification notes browsers and Node.js give
them priority; the nextTick queue is Node's own. The registered `ecma262`
source covers the URL. The model and its recordings are unchanged; `await`'s
extra steps remain outside the model.

`pnpm verify` with the native toolchain variables, on Node 24.23.0: zero
type errors; formatting and lint passed; 1,165 tests in 158 files passed;
81 pages built and validated; 324 browser tests passed. `pnpm lab
operating-systems-runtime-internals/microtasks` fails all 10 cases.
`pnpm subject:report` on the lesson: 0 flags. `pnpm shots` was not run: no
figure changed.

## io_uring: open on the server's workers — 2026-12-10

Chapter 4 audit finding F4 (P3), with enhance-lesson. The io_uring page
opened on "a server" reading files per request; it now opens on one of the
server's workers from the epoll page, doing for four files what `serve` did
for one. No claim, figure or lab changed.

`pnpm verify` with the native toolchain variables, on Node 24.23.0: zero
type errors; formatting and lint passed; 1,165 tests in 158 files passed;
81 pages built and validated; 324 browser tests passed. `pnpm lab
operating-systems-runtime-internals/io-uring` fails all 9 cases.
`pnpm subject:report` on the lesson: 0 flags. `pnpm shots` was not run: no
figure changed.

## Condition variables: link Print Zero Even Odd — 2026-12-10

Chapter 3 audit finding F1 (P3), with add-problem. leetcode.com is reachable
now. Its GraphQL `question(titleSlug:)` query on 2026-12-10 returned "Print
Zero Even Odd", Medium, not paid-only; the problem's text was read to check
that it fits: three threads take turns on shared state, which the lesson's
wait-in-a-loop pattern solves. NeetCode's `.problemSiteData.json` (450
entries) does not list it, so `lists` is empty. The hints are original and
contain no code. `tests/e2e/practice.spec.ts` counts 27 problems, 12 of them
medium, and admits the new title in the mock interview.

The first gate run failed in the build: two hints contained ": " and parsed
as YAML maps. All hints are now quoted. The rerun of `pnpm verify` with the
native toolchain variables, on Node 24.23.0: zero type errors; formatting
and lint passed; 1,165 tests in 158 files passed; 81 pages built and
validated; 324 browser tests passed. `pnpm lab
operating-systems-runtime-internals/condition-variables` fails every case.
`pnpm subject:report` on the lesson: 1 problem, 0 flags.

## Semaphores: link Building H2O and Print FooBar Alternately — 2026-12-10

Chapter 3 audit finding F1 (P3), with add-problem. LeetCode's GraphQL
`question(titleSlug:)` query on 2026-12-10 returned "Building H2O", Medium,
not paid-only, and "Print FooBar Alternately", Medium, not paid-only. Both
problems' text was read to check the fit. Building H2O bounds each element
with permits; it is new, with original hints and no code. Print FooBar
Alternately was already in the bank for the architecture atomics lesson, and
its hints hand off with two semaphores, so it now also lists the semaphores
lesson. NeetCode's `.problemSiteData.json` lists neither, so `lists` stays
empty. `tests/e2e/practice.spec.ts` counts 28 problems, 13 of them medium,
and admits the new title in the mock interview.

The first gate run failed `prettier --check` on the new problem file. It was
formatted with Prettier. The rerun of `pnpm verify` with the native toolchain
variables, on Node 24.23.0: zero type errors; formatting and lint passed;
1,165 tests in 158 files passed; 81 pages built and validated; 324 browser
tests passed. `pnpm lab operating-systems-runtime-internals/semaphores` fails
all 9 cases. `pnpm subject:report` on the lesson: 2 problems, 0 flags.

## Deadlock: link The Dining Philosophers — 2026-12-10

Chapter 3 audit finding F1 (P3), with add-problem. LeetCode's GraphQL
`question(titleSlug:)` query on 2026-12-10 returned "The Dining
Philosophers", Medium, not paid-only. Its text was read to check the fit:
the hold-left-wait-right cycle is the lesson's wait-for graph, and a global
fork order removes it. NeetCode's `.problemSiteData.json` does not list it,
so `lists` is empty. The hints are original and contain no code.
`tests/e2e/practice.spec.ts` counts 29 problems, 14 of them medium, and
admits the new title in the mock interview. This completes F1: Print FooBar
Alternately, Print Zero Even Odd, Building H2O and The Dining Philosophers
are all free and linked.

`pnpm verify` with the native toolchain variables, on Node 24.23.0: zero
type errors; formatting and lint passed; 1,165 tests in 158 files passed;
81 pages built and validated; 324 browser tests passed. `pnpm lab
operating-systems-runtime-internals/deadlock` fails all 10 cases.
`pnpm subject:report` on the lesson: 1 problem, 0 flags.

## Operating Systems promotion checklist — 2026-12-10

`docs/reviews/operating-systems-runtime-internals-promotion-checklist.md`
collects, by chapter and lesson, the P3 findings of the ten chapter audits
that need the owner's decision, an owner-run recording or an unopened
source, and every "For the owner" claim in the 38 lesson records. The
open Chapter 1 P2 (F1, the running thread) is listed too. It starts with the
eight findings fixed on this branch, one lesson per commit, and marks the
claims those fixes settled.

One finding was tried and not fixed. For Chapter 2 F3, `faults.c` was
changed to fork after the file step and have the child read the 64 cached
pages through the inherited mapping. Built with the GCC 15.2 toolchain and
run for three rounds here, the child took 5 minor faults, not 64, each round:
the kernel's fault-around maps neighbouring cached pages, which the model
leaves out. Matching the model needs a decision, so the change was reverted
and the measurement is in the checklist. No lesson or lab changed in this
commit.

`pnpm verify` with the native toolchain variables, on Node 24.23.0: zero
type errors; formatting and lint passed; 1,165 tests in 158 files passed;
81 pages built and validated; 324 browser tests passed. After this paragraph
was written, `pnpm format:check` and `pnpm lint` were run again.

## Merge `main` into the Operating Systems review branch — 2026-12-16

`main` was merged into this branch three times, after the arrays, hash maps
and networking proposal pull requests merged; each time only this file
conflicted, and all records are kept in merge order. After the third merge,
The first `pnpm verify` after the third merge failed one test, "runs
everything that needs docker", because this container's Docker daemon had
stopped. The daemon was restarted, and `pnpm verify` with the native
toolchain variables, on Node 24.23.0, was run again: zero type errors (655
files); formatting and lint passed; 1,187 tests in 159 files passed; 81
pages built and validated; 332 browser tests passed, including the practice
page's count of 29 problems. After this paragraph was written,
`pnpm format:check` and `pnpm lint` were run again.

## Plan six DSA pages split from "Stacks & queues" and "Trees & graphs" — 2026-12-16

Planning change, following add-subject-or-path.md and the owner's decision of
2026-12-16 to split the two broad planned topics of
`src/content/paths/dsa-foundations.yaml` into one mechanism per page (C4).
"Stacks & queues" becomes "Stacks" and "Queues"; "Trees & graphs" becomes
"Binary trees and traversal", "Binary search trees", "Graphs and breadth-first
search" and "Depth-first search and topological order". A YAML comment names
each page's teaching unit. "Two pointers" and "Linked lists" stay first, so
the planned order is the drafting order. No lesson exists for either old
title, so no URL or lesson moves, and no material is handed over.

No test lists planned topics, so none changed. The six titles appear in no
other path or proposal, and `pnpm subject:report dsa` lists eight planned
topics in the Foundations chapter with no duplicate-title flag (its only flag
is the existing C4 note on `dsa/arrays` at 40 minutes).

`pnpm verify` with the native toolchain variables (GCC 15.2 and binutils 2.46,
aarch64 GCC 15.2, strace 6.19, OpenJDK 21.0.13.1, Go 1.26.8, Docker 29.9.3),
on Node 24.23.0: zero type errors, warnings or hints (655 files); formatting
and lint passed; 1,187 tests in 159 files passed, none skipped; 81 pages built
and validated; 332 browser tests passed. This container's system Chromium
libraries were used, so `LD_LIBRARY_PATH` was not set. The JDK's extracted
packages store their absolute `/etc` links as plain files in this container;
each was relinked to its extracted copy, which is what the setup script's own
relinking produces, before the gate ran.

## Linked lists: draft lesson — 2026-12-16

**Scope.** Drafted `dsa/linked-lists` ("Linked lists: Relink instead of
shift") with the draft-lesson skill, from the planned topic "Linked lists" on
main. It teaches a singly linked list behind a sentinel: an insertion sets two
links (the new node's first), a removal one, and reaching position p costs p
hops, so the array's shifting cost becomes the list's walking cost. A doubly
linked list closed into a ring by its sentinel unlinks a held node with no
walk and two writes, which is why an LRU cache pairs it with a hash map. It
redoes the arrays lesson's two operations on `[12, 24, 36, 48]` (insert 30 at
2, remove 36) by relinking. The arrays lesson's comparison paragraph now links
here.

**Models and tests.** `labs/dsa/linked-lists/model.ts` keeps the nodes in a
pool of numbered slots, slot 0 the sentinel, and counts hops and link writes;
each operation returns a copy of the pool, which is bookkeeping and not
counted. It also holds a doubly linked ring (`ringFromValues`,
`unlinkHeldDoubly`), the singly linked unlink of a held node, and a reversal by
a walk with two references. Its 22 tests assert every slot and link the
figures show; the 5 hops and 3 writes of the lesson's two operations; p hops
against the arrays lab's 8 − p shifts for every position of 8 values, with the
list ahead at 0–3, a tie at 4 and the array ahead at 5–8; the arrays lab's 4
copies and 2 shifts for the same insertion; `applyOperations` against array
splicing on 500 seeded random sequences; the reversal (6 writes, no new node,
each value node written once in walk order); unlinking a held node from both
lists at the middle, the front and the end, with every `prev` link checked;
that writing the predecessor's link first leaves slots 3 and 4 unreachable
and forms a cycle; the sentinel as predecessor at the front and in an empty
list; the refusal of a cycle; and the refusals of positions.
`linkedListsExample()` is asserted with `toBe`. The attempt lab has 8 hidden
cases (front, end, an empty list, several operations, no mutation, invalid
positions). `pnpm lab dsa/linked-lists` fails all 8 against the starter. An
independent Python check, in which a Python list stands for the link order and
the hop count is the position, recomputed every contract case, the lesson's
totals and the card 01 and README answers.

**Figures.** `ListNodes` (start, after the insertion inside the first "Check
after predicting", after the removal), `ReachShift` (inside the second
disclosure; it imports both the arrays lab and this one) and `RingUnlink`
(inside the third) import the model; no value is typed by hand.

**Sources and problems.** Opened on 2026-12-16: Open Data Structures 3.1
(removing an SLList's tail needs n − 2 steps from the head) and 3.2 (the
DLList's dummy node closes the list into a cycle; `remove(w)` sets two links;
once the node is found, adding or removing is constant time, unlike an array's
shifts; the `LinkedHashSet` example). LeetCode's GraphQL
`question(titleSlug:)` returned, on 2026-12-16: Reverse Linked List (Easy),
Merge Two Sorted Lists (Easy), Remove Nth Node From End of List (Medium) and
Design Linked List (Medium), none paid-only. NeetCode's `.problemSiteData.json`
lists the first three in Blind 75 and NeetCode 150 and Design Linked List in
neither. Hints are original and contain no code. LRU Cache and LFU Cache now
also link this lesson. `tests/e2e/practice.spec.ts` now counts 33 problems, 16
medium, and admits the two new medium titles in the mock interview; the path
progress reads "1 of 3", `catalog.spec.ts` reads "Lesson 1 of 3", and the Hash
Maps step of `foundation.spec.ts` follows the "Previous lesson" link by name.

**Command and results.** Same command and environment as the previous entry:
zero type errors, warnings or hints (665 files); formatting and lint passed;
1,217 tests in 161 files passed, none skipped; 82 pages built and validated;
336 browser tests passed; the run after the pre-PR review's prerequisite
fix gave the same counts. `pnpm subject:report dsa/linked-lists`: 30
minutes, 3 figures from labs, 1 verified output asserted, 8 lab cases, 6
problems, no flags.

**Visual review.** A Playwright capture with every disclosure open, at 1280
and 390 px in light and dark themes, and `pnpm shots dsa/linked-lists`; every
image opened. Review changed four things: the changed slots now say "write 1"
and "write 2" so the order the prose asks for is visible; slot cells align
to the top; the ring figure's cost table no longer stretches across the
figure, and its changed links are marked in words ("next set", "prev set")
rather than by underline; and the reach chart's key keeps each swatch with its
label at 390 px. The pre-PR review below added `dsa/hash-maps` to the
prerequisites, since the LRU section relies on it. Self-review before the gate also replaced the reversal, which
had walked a precomputed array of slots (O(n) extra space, contradicting card
02), with the two-reference walk the card describes, and replaced a doubly
linked unlink that returned fixed numbers with a real ring.

**Limits and owner review.** The treasure-hunt analogy is new in the
catalog. "Walking a list is a chain of dependent memory accesses that a CPU
cannot prefetch the way it streams an array" relies on the DRAM lesson's
measurement, not a new one. The LRU claim (expected O(1) per operation) is
the standard design, supported here by ODS's `LinkedHashSet` example and the
model's constant hops and writes; no cache is implemented.

## Merge `main` into the linked lists branch — 2026-12-17

`main` was merged into this branch after the DSA planning pull request
merged. This file and `src/content/paths/dsa-foundations.yaml` conflicted.
Both sides' records are kept here, `main`'s first. The path keeps `main`'s
split comment and planned list without "Linked lists", and `dsa/linked-lists`
follows `dsa/hash-maps` in the lessons. `pnpm verify` with the native and
network toolchain variables, on Node 24.23.0: zero type errors, warnings or
hints (665 files); formatting and lint passed; 1,217 tests in 161 files
passed; 82 pages built and validated; 336 browser tests passed. After this
paragraph was written, `pnpm format:check` and `pnpm lint` were run again.

## Divide Computer Networking into chapters — 2026-12-16

Applies the Computer Networking proposal the owner approved on 2026-12-16
with every recommendation. The subject's single path section becomes eight
chapter sections in `engineering-fundamentals.yaml` whose planned lists are
the 26 pages kept, in drafting order, with their lesson slugs in comments; the
optional UDP and long-lived streams pages are left out. The subject overview
drops its chapter sketch. Its introduction, one objective, the experiments
and one architecture point now describe the planned pages. UDP appears only
where DNS and QUIC use it. The experiments use local namespaces instead of
`dig +trace` on the live internet and `tc netem`, which stays owner-run. The
proposal records the approval and the final decisions above its original
text. The sources it marked for registration are registered in their own
pull request, and the network tools in a platform change.

`pnpm subject:report computer-networking` lists eight chapters with 0 lessons
and 26 planned titles, matching the proposal's page titles, and no flags. A new
browser test checks the eight chapters in order on the path page and that the
subject page has no chapter sketch and links chapter 5 to its path section.

`pnpm verify` with the native toolchain variables, on Node 24.23.0: zero
type errors, warnings or hints (655 files); formatting and lint passed; 1,187
tests in 159 files passed; 81 pages built and validated; 334 browser tests
passed, including the new chapter test on desktop and mobile. After this
paragraph was written, `pnpm format:check` and `pnpm lint` were run again.

## Merge `main` into the networking planning branch — 2026-12-17

`main` was merged into this branch after the DSA planning pull request
merged. Only this file conflicted, and both sides' records are kept, `main`'s
first. `pnpm verify` with the native and network toolchain variables, on Node
24.23.0: zero type errors, warnings or hints (655 files); formatting and lint
passed; 1,187 tests in 159 files passed; 81 pages built and validated; 334
browser tests passed, including the eight-chapter networking catalog test.
After this paragraph was written, `pnpm format:check` and `pnpm lint` were run
again.

## Merge `main` into the networking planning branch after linked lists — 2026-12-17

`main` was merged into this branch again after the linked lists pull request
merged. Only this file conflicted, and both sides' records are kept, `main`'s
first. `pnpm verify` with the native and network toolchain variables, on Node
24.23.0: zero type errors, warnings or hints (665 files); formatting and lint
passed; 1,217 tests in 161 files passed, none skipped; 82 pages built and
validated; 338 browser tests passed, including the eight-chapter networking
catalog test. After this paragraph was written, `pnpm format:check` and
`pnpm lint` were run again.

## Register _Computer Networks: A Systems Approach_ — 2026-12-16

Registers `computer-networks-systems-approach` for the Computer Networking
subject, as the owner approved on 2026-12-16 (proposal decision 7). No lesson
cites it yet. Opened on 2026-12-16, each answering HTTP 200 with the title
read: the table of contents at `https://book.systemsapproach.org/` ("Computer
Networks: A Systems Approach (6th Edition)", by Larry Peterson and Bruce
Davie), the preface, section 1.3 "Architecture" and section 2.6 "Multi-Access
Networks". Every chapter the proposal plans to cite lives under the registered
URL, so it needs no extra prefixes.

`pnpm verify` with the native toolchain variables, on Node 24.23.0: zero
type errors, warnings or hints (655 files); formatting and lint passed; 1,187
tests in 159 files passed; 81 pages built and validated; 332 browser tests
passed. After this paragraph was written, `pnpm format:check` and `pnpm lint`
were run again.

## Register _High Performance Browser Networking_ — 2026-12-16

Registers `hpbn` for the Computer Networking subject, as the owner approved on
2026-12-16 (proposal decision 7). No lesson cites it yet. Opened on
2026-12-16, each answering HTTP 200 with the title read: the book's home and
table of contents at `https://hpbn.co/` ("High Performance Browser Networking
(O'Reilly)", © Ilya Grigorik) and the chapter "Primer on Latency and
Bandwidth" at `https://hpbn.co/primer-on-latency-and-bandwidth/`, which the
proposal plans to cite for page 4. Chapters live under the registered URL, so
it needs no extra prefixes.

`pnpm verify` with the native toolchain variables, on Node 24.23.0: zero
type errors, warnings or hints (655 files); formatting and lint passed; 1,187
tests in 159 files passed; 81 pages built and validated; 332 browser tests
passed. After this paragraph was written, `pnpm format:check` and `pnpm lint`
were run again.

## Register the _Wireshark User's Guide_ — 2026-12-16

Registers `wireshark-users-guide` for the Computer Networking subject, as the
owner approved on 2026-12-16 (proposal decision 7). No lesson cites it yet.
Opened on 2026-12-16, each answering HTTP 200 with the title read: the
project's documentation page at `https://www.wireshark.org/docs/` ("Wireshark •
Go Deep | Documentation"), the guide's table of contents at
`https://www.wireshark.org/docs/wsug_html_chunked/` ("Wireshark User's Guide",
version 5.1.0, by Richard Sharpe, Ed Warnicke and Ulf Lamping) and section 7.2
"Following Protocol Streams". The guide's pages live under the registered URL,
so it needs no extra prefixes. Lessons record captures with `tcpdump`; the
guide is cited for reading captures and filters, not for installing Wireshark.

`pnpm verify` with the native toolchain variables, on Node 24.23.0: zero
type errors, warnings or hints (655 files); formatting and lint passed; 1,187
tests in 159 files passed; 81 pages built and validated; 332 browser tests
passed. After this paragraph was written, `pnpm format:check` and `pnpm lint`
were run again.

## Merge `main` into the networking sources branch — 2026-12-17

`main` was merged into this branch after the DSA planning pull request
merged. Only this file conflicted, and both sides' records are kept, `main`'s
first. The Docker daemon in this container had stopped and was restarted
before the run. `pnpm verify` with the native and network toolchain
variables, on Node 24.23.0: zero type errors, warnings or hints (655 files);
formatting and lint passed; 1,187 tests in 159 files passed; 81 pages built
and validated; 332 browser tests passed. After this paragraph was written,
`pnpm format:check` and `pnpm lint` were run again.

## Merge `main` into the networking sources branch after linked lists — 2026-12-17

`main` was merged into this branch again after the linked lists pull request
merged. Only this file conflicted, and both sides' records are kept, `main`'s
first. `pnpm verify` with the native and network toolchain variables, on Node
24.23.0: zero type errors, warnings or hints (665 files); formatting and lint
passed; 1,217 tests in 161 files passed, none skipped; 82 pages built and
validated; 336 browser tests passed. After this paragraph was written,
`pnpm format:check` and `pnpm lint` were run again.

## Network namespaces in the shared native runner — 2026-12-16

Adds the platform change that the approved Computer Networking proposal plans
before its first lesson: the shared runner (ADR 0010, amended) gains a
network namespace and `tcpdump`, `ip`/`ss` and `dig`, a `netns` artifact kind
(drift-checked after `normalizeNetwork`) and a `netns` measurement kind (raw
output, recorded with provenance), and
`scripts/setup-network-tools-ubuntu.sh`. Recording now writes to a subject's
`toolchain.json` only the tools its registry uses. `verify-change.md` gains
the setup rows and the gate variables, and the authoring guide's lab layout
names network scripts. No subject registers a network script yet; the
networking lessons will.

Evidence. On this container (Ubuntu 24.04.5, kernel 6.18.44, util-linux
2.39.3, Node 24.23.0), the setup script ran with
`ANVAYA_UBUNTU_SUITE=resolute` into an empty folder and again over an earlier
extraction: 14 packages extracted each time, and the wrappers
reported tcpdump 4.99.6, iproute2 6.19.0 (`ip` and `ss`) and DiG
9.20.24-1ubuntu0.5-Ubuntu. With the four variables set,
`tests/unit/native-runner.test.ts` passed five times in a row as root: the
real-tool tests captured a loopback SYN and SYN-ACK and compared a second run
as unchanged, showed that the namespace has only its own loopback, resolved
`10.0.0.2` across a veth pair to a peer namespace (ARP request and reply,
then `REACHABLE`), measured a hex dump of a SYN (`4500`, total length 60)
without comparing it, and queried a local DNS server with dig. The runner
was also run as an unprivileged user (uid 65534, through `setpriv`) on a
loopback capture: the namespace and tcpdump were present, the capture was
recorded, and `id -u` printed 0 inside the namespace. The ephemeral range
the normalizer assumes, 32768–60999, was read from
`/proc/sys/net/ipv4/ip_local_port_range` on the host and inside a namespace.

Tests. The stand-in tools test the runner on every machine: detection and
identities of the four tools; the refusal paths (no namespace where one may
not be created, and then no tcpdump either; no tcpdump where it may not
capture; a tool the script did not declare; a capture that sees fewer
packets than it waits for); skipping a network artifact without a namespace,
or when it was recorded on another kernel series; normalization of ports in
both notations, SYN and SYN-ACK numbers, windows, options, verbose headers
and dig, and the refusal of a hex dump; a measurement's raw output and
provenance; and that recording writes only the tools a registry uses.

`pnpm verify` with the native toolchain variables and the four network
variables, on Node 24.23.0: zero type errors, warnings or hints (655 files);
formatting and lint passed; 1,200 tests in 159 files passed, none skipped,
including the architecture and Operating Systems drift checks with no
artifact skipped; 81 pages built and validated; 332 browser tests passed. The
authoring guide's row was edited while this run was in progress, after its
formatting check.

Not checked: the owner's WSL2 machine, where user namespaces, veth pairs and
captures were not tried; `nft` and `tc netem`, which this change does not
add. After this paragraph was written, `pnpm format:check` and `pnpm lint`
were run again.

## Merge `main` into the network tools branch — 2026-12-17

`main` was merged into this branch after the DSA planning pull request
merged. Only this file conflicted, and both sides' records are kept, `main`'s
first. The Docker daemon in this container had stopped and was restarted
before the run. `pnpm verify` with the native toolchain variables and the
four network variables (`ANVAYA_UNSHARE`, `ANVAYA_IPROUTE2`, `ANVAYA_TCPDUMP`
and `ANVAYA_DIG`), on Node 24.23.0: zero type errors, warnings or hints (655
files); formatting and lint passed; 1,200 tests in 159 files passed, none
skipped, including the runner's namespace tests with the real tools; 81
pages built and validated; 332 browser tests passed. After this paragraph was
written, `pnpm format:check` and `pnpm lint` were run again.

## Merge `main` into the network tools branch after linked lists — 2026-12-17

`main` was merged into this branch again after the linked lists pull request
merged. Only this file conflicted, and both sides' records are kept, `main`'s
first. `pnpm verify` with the native toolchain variables and the four network
variables (`ANVAYA_UNSHARE`, `ANVAYA_IPROUTE2`, `ANVAYA_TCPDUMP` and
`ANVAYA_DIG`), on Node 24.23.0: zero type errors, warnings or hints (665
files); formatting and lint passed; 1,230 tests in 161 files passed, none
skipped, including the runner's namespace tests with the real tools; 82
pages built and validated; 336 browser tests passed. After this paragraph was
written, `pnpm format:check` and `pnpm lint` were run again.

## Two pointers: draft lesson — 2026-12-16

**Scope.** Drafted `dsa/two-pointers` ("Two pointers: Walk in from both
ends") with the draft-lesson skill, from the planned topic "Two pointers"
on main. It teaches the inward scan on a sorted array: which pointer moves
after each sum, why each move rules out a whole row or column of pairs, and
why the scan computes at most n − 1 sums. It continues the arrays lesson's
readings, `[12, 24, 30, 36, 48]` after inserting 30, with targets 66 (found
after four sums) and 50 (absent after four). The arrays lesson's closing
paragraph now links here instead of calling two pointers a future lesson.

**Models and tests.** `labs/dsa/two-pointers/model.ts` holds the scan
(`inwardScan`, and `findPair`, which refuses unsorted or non-integer input),
the pair grid, a brute force over all pairs and `countPairsAtMost` for card 02. Its 18 tests assert both traces and both grids exactly; that the scan
finds a pair exactly when brute force does, within n − 1 sums, for every
non-decreasing array of length 0–6 over −3..3 (1,716 arrays) and every
target from −7 to 7; the four pitfall examples (an unsorted array whose two
pairs are both missed, pointers that meet, moving both pointers, which pair
is returned) and a floating-point sum that rounds; that moving j after a
sum below the target skips 5 + 9 in `[1, 5, 9]` (the concept check's wrong
option); and the pair count
against counting every pair. `twoPointersExample()` is asserted with `toBe`.
The attempt lab has 8 hidden cases (misses, duplicates, negatives, several
matching pairs, no mutation, three kinds of refusal). `pnpm lab
dsa/two-pointers` fails all 8 against the starter. Every contract case, the
lesson's traces, the card 01 and README cases and card 02's count were
recomputed by an independent Python scan and brute force, which also agreed
with each other on 2,400 random sorted arrays.

**Figures.** `PointerTrace` (start state, and the full trace inside the first
"Check after predicting") and `PairGrid` (the hit in the body, the miss inside
the second disclosure) import the model; no value is typed by hand.

**Sources and problems.** Opened on 2026-12-16: algs4 section 1.4 (2-sum by
brute force in N² and by sorting and binary search in N log N) and section
2.3 (partitioning scans from both ends and exchanges until the indices
cross). LeetCode's GraphQL `question(titleSlug:)` returned, on 2026-12-16:
Two Sum II - Input Array Is Sorted (Medium), Valid Palindrome (Easy), 3Sum
(Medium) and Container With Most Water (Medium), none paid-only. NeetCode's
`.problemSiteData.json` lists Two Sum II in NeetCode 150 only, and the other
three in both Blind 75 and NeetCode 150. Hints are original and contain no
code. `tests/e2e/practice.spec.ts` now counts 33 problems, 17 medium, and
admits the three medium titles in the mock interview; the path progress text
reads "1 of 3", `catalog.spec.ts` reads "Lesson 1 of 3", and the Hash Maps
step of `foundation.spec.ts` follows the "Previous lesson" link by name now
that Hash Maps has a next lesson.

**Command and results.** Same command and environment as the previous entry:
zero type errors, warnings or hints (664 files); formatting and lint passed;
1,213 tests in 161 files passed, none skipped; 82 pages built and validated;
336 browser tests passed. These counts are from the rerun after the pre-PR
review below. `pnpm subject:report dsa/two-pointers`: 25
minutes, 2 figures from labs, 1 verified output asserted, 8 lab cases, 4
problems, no flags.

**Visual review.** `pnpm shots dsa/two-pointers` and a Playwright capture with
every disclosure open, at 1280 and 390 px in light and dark themes; every
image opened. Review changed three things: the pair grid overflowed the page
by 24 px at 390 px (its cells and caption were narrowed, and the screen-reader
caption became a visible key); the trace wrapped its fifth cell at 390 px (the
cells became a five-column grid); and the found step read "66 = 66" (now "30 + 36 = 66: found", and the
verified output changed with it).

**Pre-PR review.** A lesson-scoped audit
(`docs/reviews/dsa-audit-2026-12-16-two-pointers.md`) found one P0: the
concept check's third explanation claimed that moving j could skip the pair
`values[i] + values[j − 1]`, which the sorted order rules out. It now explains
that moving j can skip a pair that uses `values[j]`, with the `[1, 5, 9]`
example the new test asserts. Four P3s remain open and are listed in the
audit.

**Limits and owner review.** The calipers analogy is new in the catalog. The
hook's "check" for two readings that sum to 66 is a framing, not a real
monitoring rule. The lesson states that quicksort's partition uses the same
two-scan idea, citing algs4 2.3; the lesson does not teach quicksort.
Valid Palindrome uses the walk from both ends without the pair-elimination
argument; it is linked because it is the simplest opposite-ends scan.

## Merge `main` into the two pointers branch — 2026-12-17

`main` was merged into this branch after the DSA planning pull request
merged. This file conflicted, and both sides' records are kept, `main`'s
first. `src/content/paths/dsa-foundations.yaml` merged without a conflict:
`dsa/two-pointers` follows `dsa/hash-maps` in the lessons, and the planned
list is `main`'s split list without "Two pointers", with the split comment
kept. `pnpm verify` with the native and network toolchain variables, on Node
24.23.0: zero type errors, warnings or hints (664 files); formatting and lint
passed; 1,213 tests in 161 files passed; 82 pages built and validated; 336
browser tests passed. After this paragraph was written, `pnpm format:check`
and `pnpm lint` were run again.

## Merge `main` into the two pointers branch after linked lists — 2026-12-17

`main` was merged into this branch again after the linked lists pull request
merged. Three files conflicted. In this file both sides' records are kept,
`main`'s first. In `src/content/paths/dsa-foundations.yaml` the lessons are
arrays, hash maps, two pointers and linked lists, the planned order, and
neither title stays planned. In `tests/e2e/practice.spec.ts` the counts are
the combined ones, 37 problems and 19 medium, and the mock interview admits
all five new medium titles. The path progress text ("1 of 4 complete") and
`catalog.spec.ts` ("Lesson 1 of 4") merged without a conflict at the old
count and were updated by hand. The arrays lesson merged cleanly with both
new links. `pnpm verify` with the native and network toolchain variables, on
Node 24.23.0: zero type errors, warnings or hints (674 files); formatting and
lint passed; 1,243 tests in 163 files passed, none skipped; 83 pages built
and validated; 340 browser tests passed. After this paragraph was written,
`pnpm format:check` and `pnpm lint` were run again.

## Stacks: draft lesson — 2026-12-17

**Scope.** Drafted `dsa/stacks` ("Stacks: Work from the top") with the
draft-lesson skill, from the planned topic "Stacks" on main (split from
"Stacks & queues" on 2026-12-16). It teaches the array-backed stack: push and
pop touch one cell at the end, a full buffer doubles, and the buffer halves
only when a pop leaves it a quarter full, because halving at half full copies
the whole stack on every operation that alternates across the boundary. It
then uses last-in, first-out order to check brackets and name the first error.
It continues the arrays lesson's readings 12, 24, 36 and 48, and links the
Call frames lesson for the call stack.

**Models and tests.** `labs/dsa/stacks/model.ts` holds the stack (`push`,
`pop` with either shrink rule, `peek`), `runStack`, which records every step,
the boundary run for both rules and the bracket checker. Its 20 tests assert
the figures' buffers exactly; that halving at half full copies all n values on
every boundary operation for n = 4, 16 and 64, against 4 in total at a quarter
full; that, starting from one cell, every resize leaves the buffer exactly
half full and the capacity stays below four cells per value, over every
sequence of up to 12 operations; that every valid sequence of up to 10
operations from capacities 1 to 8 copies at most two values per operation;
the bracket checker's three kinds of error, its agreement with repeatedly
deleting adjacent pairs on every bracket string up to length 6, and that
JavaScript's `pop` returns `undefined` on an empty array; underflow and
invalid capacities; and that no input is mutated. `stacksExample()` is asserted
with `toBe`. The attempt lab has 9 hidden cases (growth from one cell, a shrink,
a long drain, a large starting buffer that shrinks, an empty run, a frozen input
and refusals). `pnpm lab dsa/stacks` fails all 9 against the starter. An
independent Python stack, written from the README's rules, reproduced every
contract case and card 01's case; Python also reproduced the lesson's run
(`[12, 24, 48, 60, 72]`, capacity 8, 4 copies), the per-operation copies of
both shrink rules (4 on each of 8 operations, against 4 then 0) and all five
bracket results in the lesson and card 02.

**Figures.** `StackBuffer` (fill, reuse after a pop, growth), `ResizePolicies`
(copies per operation under both shrink rules, inside the first "Check after
predicting") and `BracketTrace` (the balanced example, and the mismatch inside
the third disclosure) import the model; no value is typed by hand.

**Sources and problems.** Opened on 2026-12-17: Open Data Structures 2.1
(ArrayStack doubles when full, shrinks when the array is at least three times
the size, and the amortized resize cost), algs4 section 1.3 and
`ResizingArrayStack.java` (doubles when full and halves when a quarter full)
and ECMAScript's `Array.prototype.pop` (an empty array returns `undefined`).
LeetCode's GraphQL `question(titleSlug:)` returned, on 2026-12-17: Valid
Parentheses (Easy), Min Stack (Medium) and Evaluate Reverse Polish Notation
(Medium), none paid-only. NeetCode's `.problemSiteData.json` lists Valid
Parentheses in Blind 75 and NeetCode 150, and the other two in NeetCode 150
only. The existing Exclusive Time of Functions (Medium, not in either list) now
also names this lesson. Hints are original and contain no code.
`tests/e2e/practice.spec.ts` now counts 32 problems, 16 medium, and admits Min
Stack and Evaluate Reverse Polish Notation in the mock interview; the path
progress text reads "1 of 3", `catalog.spec.ts` reads "Lesson 1 of 3", and the
Hash Maps step of `foundation.spec.ts` follows the "Previous lesson" link by
name now that Hash Maps has a next lesson.

**Command and results.** Same command and environment as the planning entry
above: zero type errors, warnings or hints (665 files); formatting and lint
passed; 1,216 tests in 161 files passed, none skipped; 82 pages built and
validated; 336 browser tests passed. `pnpm subject:report dsa/stacks`: 30
minutes, 3 objectives, 5 interview questions, 4 sources, 3 predictions all
gated, 3 figures from labs, 1 verified output asserted, 9 lab cases, 4
problems, no flags.

**Visual review.** `pnpm shots dsa/stacks` and a Playwright capture with every
disclosure open, at 1280 and 390 px in light and dark themes, and the page
without JavaScript; every image opened. Review changed four things: the
copies table was clipped at 390 px (it became three columns: operation and
one per rule); its bars were scaled to the column width, so equal copies drew
unequal bars (they now share a fixed track); the bracket table clipped its
"Stack after" column at 390 px (index and bracket share a column, and the
actions are shorter); and the "cleared" key showed on stages without a pop (it
now shows only when a step clears a cell).

**Limits and owner review.** The plate-dispenser analogy is new in the
catalog. The lesson states that the potential argument Open Data Structures
gives for its three-times rule also works for the quarter rule, which makes
pop amortized O(1); the tests check the copy bound over every short sequence,
not the proof. The Min Stack and Reverse Polish Notation hints apply the stack
beyond the page's two examples.

## Stacks: pre-PR lesson audit — 2026-12-17

**Scope.** A lesson-scoped audit-subject review of `dsa/stacks` at `ed25c8f`,
written to `docs/reviews/dsa-audit-2026-12-17-stacks.md`. It found no factual
error and no P0–P2 gap, so the lesson is unchanged. Four P3s remain open: no
page on monotonic stacks, Min Stack's hints going beyond the page, the quarter
rule's amortized bound argued rather than cited, and the links to Linked lists
and Queues that wait for those branches to merge.

**Checks.** `pnpm subject:report dsa/stacks` (no flags); `pnpm lab dsa/stacks`
(9 of 9 failed against the starter); `pnpm exec vitest run labs/dsa/stacks/`
(29 passed in 2 files); the four cited pages reread for the claims cited to
them. The audit adds one Markdown file and this entry, so the lesson's full
gate above still stands; `pnpm format:check` and `pnpm lint` passed after both
were written.

## Merge `main` into the stacks branch — 2026-12-17

`main` was merged into this branch after the linked lists pull request
merged. Three files conflicted. In this file both sides' records are kept,
`main`'s first. In `src/content/paths/dsa-foundations.yaml` the lessons are
arrays, hash maps, linked lists and stacks, and the planned list keeps "Two
pointers" and drops both drafted titles. In `tests/e2e/practice.spec.ts` the
counts are the combined ones, 36 problems and 18 medium, and the mock
interview admits all four new medium titles. The path progress text ("1 of 4
complete") and `catalog.spec.ts` ("Lesson 1 of 4") merged without a conflict
at the old count and were updated by hand. `pnpm verify` with the native and
network toolchain variables, on Node 24.23.0: zero type errors, warnings or
hints (675 files); formatting and lint passed; 1,246 tests in 163 files
passed, none skipped; 83 pages built and validated; 340 browser tests passed.
After this paragraph was written, `pnpm format:check` and `pnpm lint` were run
again.

## Queues: draft lesson — 2026-12-17

**Scope.** Drafted `dsa/queues` ("Queues: Serve in arrival order") with the
draft-lesson skill, from the planned topic "Queues" on main (split from "Stacks
& queues" on 2026-12-16). It teaches the ring buffer: dequeueing index 0 of a
plain array shifts every later value, while a ring keeps a head index and a
size, writes at (head + size) mod capacity, and wraps at the end. It shows why
the size, not two equal indices, tells a full ring from an empty one, and why a
full ring must be copied front first when it doubles. A deque gets one
paragraph. It continues the arrays lesson's readings 12, 24, 36 and 48, uses
that lab's `removeAt` for the shifting queue, and links the io_uring lesson for
its submission and completion rings.

**Models and tests.** `labs/dsa/queues/model.ts` holds the ring (`enqueue`,
`dequeue`, `front`, growth front first), the copying mistake for the figure,
`runQueue`, which records every step, and the shifting drain. Its 14 tests
assert every cell the figures show; that draining n values by shifting moves
n(n − 1)/2 of them for n = 1, 2, 8 and 64 while the ring moves none; the wrap
from the last cell to cell 0; growth in queue order and the cell-by-cell
mistake; that the next free cell equals head both when the ring is empty and
when it is full; and that 200 seeded runs of 40 operations from capacities 1 to
5 dequeue in the same order as a shifting array and never hold more than twice
the largest size reached, or the starting capacity. Underflow, invalid
capacities and mutation are refused or checked. `queuesExample()` is asserted
with `toBe`. The attempt lab has 8 hidden cases (wraps, growth from a wrapped
ring, a one-cell ring, a long drain, a frozen input and refusals). `pnpm lab
dsa/queues` fails all 8 against the starter. An independent Python ring,
written from the README's rules, reproduced every contract case, the lesson's
run, the README's example and card 01's answer; Python also reproduced card
02's front insertion (`[5, 6, 4]`, head 2), the shifting drain (3, 2, 1, 0) and
the mistake's front-to-back order.

**Figures.** `ShiftDrain` (moves per dequeue, inside the first "Check after
predicting"), `RingBuffer` (fill; the wrap inside the second disclosure; the
full ring) and `RingGrowth` (both copies, inside the third) import the model;
no value is typed by hand.

**Sources and problems.** Opened on 2026-12-17: Open Data Structures 2.3
(ArrayQueue's head index and count, the mod operator, growth that copies from
the head, shrinking at three times the size, and Theorem 2.2's O(m) resize
total from an empty queue) and 2.4 (ArrayDeque keeps the same ring and moves
head back to add at the front), algs4 `ResizingArrayQueue.java` (doubles when
full, wraps the back to 0, and copies from `first` into cells 0 onward, then
sets `first` to 0, and halves at a quarter full) and ECMAScript's
`Array.prototype.shift` (every later element moves down one index). LeetCode's
GraphQL `question(titleSlug:)` returned, on 2026-12-17: Design Circular Deque
(Medium) and Number of Recent Calls (Easy), none paid-only; neither is in
NeetCode's `.problemSiteData.json`. The existing Design Circular Queue (Medium)
now also names this lesson. Hints are original and contain no code.
`tests/e2e/practice.spec.ts` now counts 31 problems, 15 medium, and admits
Design Circular Deque in the mock interview; the path progress text reads "1 of
3", `catalog.spec.ts` reads "Lesson 1 of 3", and the Hash Maps step of
`foundation.spec.ts` follows the "Previous lesson" link by name.

**Command and results.** Same command and environment as the planning entry
above: zero type errors, warnings or hints (665 files); formatting and lint
passed; 1,209 tests in 161 files passed, none skipped; 82 pages built and
validated; 336 browser tests passed. These counts are from the rerun after the
self-review below. `pnpm subject:report dsa/queues`: 30 minutes, 3 objectives,
5 interview questions, 4 sources, 3 predictions all gated, 3 figures from labs,
1 verified output asserted, 8 lab cases, 3 problems, no flags.

**Visual review.** `pnpm shots dsa/queues` and a Playwright capture with every
disclosure open, at 1280 and 390 px in light and dark themes, and the page
without JavaScript; every image opened. Review changed the growth figure: its
two rows are now labelled "Mistake:" and "Correct:", with the mistake's title
in the error colour rather than the accent, and its caption now says the
wrapped values sit before the head, outside the four cells the queue reads,
instead of "behind the back of the queue".

**Self-review.** The first gate stopped at the type check: a bar width written
as `moved[i]! / most` inside a template expression did not parse in
`ShiftDrain`. The widths are now computed in the frontmatter, and the ring
column's moves come from the model's step records instead of a typed 0.
Rereading the page changed five things: the heading "Grow in queue order" gave
away the third prediction and is now "Grow a full ring"; the deque paragraph
said a deque "also adds and removes at the front", although a queue already
removes there, and now says it adds and removes at both ends, with the cell
each new operation uses; the Open Data Structures theorem now keeps its
condition, starting from an empty queue; a sentence notes that algs4's
ResizingArrayQueue grows the same way and both books' queues shrink; and card
02's JavaScript expression uses an ASCII minus so it can be typed as shown.

**Limits and owner review.** The deli ticket-roll analogy is new in the
catalog. The pitfall says an engine may make `shift` faster than its definition
but the language promises nothing; no engine was measured. The fifth interview
answer's examples of fixed-size rings (device and kernel queues, audio buffers,
logs of recent entries) are general knowledge; only io_uring has a lesson
behind it. Breadth-first search is named as a later lesson without a link,
because no page exists yet.

## Queues: pre-PR lesson audit — 2026-12-17

**Scope.** A lesson-scoped audit-subject review of `dsa/queues` at `8ebb97c`,
written to `docs/reviews/dsa-audit-2026-12-17-queues.md`. It found no factual
error and no P0–P2 gap, so the lesson is unchanged. Four P3s remain open: no
page or plan for priority queues and the monotonic deque, links to Stacks and
Linked lists that wait for those branches to merge, uncited examples of
bounded rings in one interview answer, and breadth-first search named without
a link until its page is drafted.

**Checks.** `pnpm subject:report dsa/queues` (no flags); `pnpm lab dsa/queues`
(8 of 8 failed against the starter); `pnpm exec vitest run labs/dsa/queues/`
(22 passed in 2 files); the four cited pages reread for the claims cited to
them. The audit adds one Markdown file and this entry, so the lesson's full
gate above still stands; `pnpm format:check` and `pnpm lint` passed after both
were written.

## Merge `main` into the queues branch — 2026-12-17

`main` was merged into this branch after the linked lists pull request
merged. Three files conflicted. In this file both sides' records are kept,
`main`'s first. In `src/content/paths/dsa-foundations.yaml` the lessons are
arrays, hash maps, linked lists and queues, and the planned list keeps "Two
pointers" and "Stacks" and drops both drafted titles. In
`tests/e2e/practice.spec.ts` the counts are the combined ones, 35 problems
and 17 medium, and the mock interview admits all three new medium titles. The
path progress text ("1 of 4 complete") and `catalog.spec.ts` ("Lesson 1 of
4") merged without a conflict at the old count and were updated by hand.
`pnpm verify` with the native and network toolchain variables, on Node
24.23.0: zero type errors, warnings or hints (675 files); formatting and lint
passed; 1,239 tests in 163 files passed, none skipped; 83 pages built and
validated; 340 browser tests passed. After this paragraph was written,
`pnpm format:check` and `pnpm lint` were run again.

## Combine the five open branches into one — 2026-12-24

At the owner's request, the five open pull requests (networking sources,
network tools, two pointers, stacks and queues) are merged into one branch
from `main` at the networking planning merge, so they can land together
without further conflicts. Each branch's pushed head was merged as it
stood; no lesson, lab or test changed beyond conflict resolution. This file
keeps `main`'s records first, then each branch's own entries in merge order.
`src/content/paths/dsa-foundations.yaml` lists arrays, hash maps, two
pointers, linked lists, stacks and queues, and plans only the four tree and
graph pages. `tests/e2e/practice.spec.ts` counts 42 problems, 22 medium, and
admits all eight new medium titles in the mock interview; the path progress
text reads "1 of 6 complete" and `catalog.spec.ts` reads "Lesson 1 of 6". The
Docker daemon in this container had stopped and was restarted before the
run. `pnpm verify` with the native toolchain variables and the four network
variables, on Node 24.23.0: zero type errors, warnings or hints (694 files);
formatting and lint passed; 1,307 tests in 167 files passed, none skipped; 85
pages built and validated; 350 browser tests passed. After this paragraph was
written, `pnpm format:check` and `pnpm lint` were run again.

## Binary trees: draft lesson — 2026-12-24

**Scope.** Drafted `dsa/binary-trees` ("Binary trees: Visit every node in
order") with the draft-lesson skill, from the planned topic "Binary trees and
traversal" on main (split from "Trees & graphs" on 2026-12-16). It is the first
lesson of the stacked branch the owner chose on 2026-12-24, which carries the
remaining DSA pages in one pull request, one commit per lesson. It teaches
depth and height counted in edges (−1 for an empty tree), the three
depth-first orders as one recursion that records the node before, between or
after its subtrees, level order with a queue, reading a tree from a level-order
list with nulls, and why recursion needs O(h) stack while level order's queue
holds up to a whole level. It links Linked lists, Queues and Stacks, and the
Queues lesson now links back for level order.

**Models and tests.** `labs/dsa/binary-trees/model.ts` holds the level-order
reader and writer, the entry-to-parent pairing the list figure shows, size,
height, levels, the recursive traversal with a frame counter, the level-order
walk with its queue at each step, and chain and perfect-tree builders. Its 29
tests assert every value the figures show; on 200 seeded random trees of up to
40 nodes, that each order visits every node once, that the root is first in
preorder, after its left subtree in inorder and last in postorder, that level
order equals the levels read top to bottom, that height is the greatest depth,
that recursion goes height + 1 calls deep and that a tree of n nodes has n + 1
empty child places; that 300 random trees round-trip through lists; that a
perfect tree's queue peaks at its bottom level (2^h) and a chain's at 1; that
100,000 nodes filled level by level have height 16; and that on Node 24.23.0 a
recursive traversal of a 1,000-node chain succeeds while a 100,000-node chain
throws `RangeError: Maximum call stack size exceeded`. Misplaced entries,
non-finite values and mutation are refused or checked. `binaryTreesExample()`
is asserted with `toBe`. The attempt lab has 8 hidden cases (empty and one-node
trees, chains on both sides, nulls in the middle and at the end, duplicates
and negatives, a frozen input, refusals). `pnpm lab dsa/binary-trees` fails all
8 against the starter. An independent Python implementation that traverses
with explicit stacks reproduced every contract case and 500 seeded random
lists, 176 of them refused (512 of 512 agree); it found that the first draft
of unseen case 5 had a hand-typed inorder with two values swapped, which was
corrected to the model's value before the contract was committed. Python also
confirmed card 02's stack peaks (5 for a five-node left chain, 3 for the
lesson tree).

**Figures.** `TreeShape` (the lesson tree by depth, and again with its empty
child places), `TraversalOrders` (inside the first "Check after predicting"),
`LevelQueue` (inside the second), `LevelList` and `TraversalSpace` import the
model; no value is typed by hand.

**Sources and problems.** Opened on 2026-12-24: Open Data Structures chapter 6
(root, parent, depth and height as path lengths, leaves, and n + 1 external
nodes), section 6.1 (height of nil is −1, recursion as deep as the height can
crash, non-recursive traversal needs a stack without parent links, and
breadth-first traversal with a queue) and section 6.3 (definitions of pre-,
in- and post-order). LeetCode's GraphQL `question(titleSlug:)` returned, on
2026-12-24: Maximum Depth of Binary Tree (Easy), Binary Tree Level Order
Traversal (Medium) and Binary Tree Inorder Traversal (Easy), none paid-only;
their `exampleTestcases` write trees as level-order lists with `null`, which
the lesson states. NeetCode's `.problemSiteData.json` lists the first two in
Blind 75 and NeetCode 150 and the third in neither. Hints are original and
contain no code. `tests/e2e/practice.spec.ts` now counts 45 problems, 23
medium, and admits Binary Tree Level Order Traversal in the mock interview;
the path progress text reads "1 of 7" and `catalog.spec.ts` reads "Lesson 1 of
7".

**Command and results.** `pnpm verify` with the native toolchain variables
and the four network variables, on Node 24.23.0: zero type errors, warnings or
hints (706 files); formatting and lint passed; 1,336 tests in 169 files
passed, none skipped; 86 pages built and validated; 354 browser tests passed.
The first run failed one native test because the Docker daemon in this
container had stopped; it was restarted and the whole gate rerun, with the
results above. `pnpm subject:report dsa/binary-trees`: 30 minutes, 3
objectives, 5 interview questions, 3 sources, 2 predictions both gated, 5
figures from labs, 1 verified output asserted, 8 lab cases, 3 problems, no
flags.

**Visual review.** `pnpm shots dsa/binary-trees` and a Playwright capture with
every disclosure open, at 1280 and 390 px in light and dark themes, and the
page without JavaScript; every image opened. Review changed two figures: the
tree drawing was narrowed and moved right so that "depth 2" no longer touches
node 4 at 390 px, and the space table's columns were shortened ("Call depth",
"Queue peak", "Chain") and its caption's numbers formatted with separators.
The list figure's caption now says no later entry belongs to a null, instead
of saying nulls "take no places".

**Limits and owner review.** The knockout-tournament analogy is new in the
catalog. The overflow limit is a measurement in the Vitest worker on this
container's Node 24.23.0; the lesson says the exact limit depends on the
runtime and frame size. "LeetCode's examples write their trees this way" rests
on the GraphQL example test cases of the problems linked here. The pitfall
says inserting sorted keys into a binary search tree builds a chain, which the
next lesson in this branch demonstrates.

## Binary trees: lesson audit — 2026-12-24

Ran the audit-subject single-lesson review on `dsa/binary-trees` at 41f8caa
and wrote `docs/reviews/dsa-audit-2026-12-24-binary-trees.md`: P0 0, P1 0, P2
0, P3 3 (tree interview themes without a page, the Binary search trees link
that the next commit adds, and the hook's uncited branching examples). No
lesson file changed, so the gate recorded above still applies; `pnpm
format:check` and `pnpm lint` were run after this entry.

## Binary search trees: draft lesson — 2026-12-24

**Scope.** Drafted `dsa/binary-search-trees` ("Binary search trees: One
comparison per level") with the draft-lesson skill, from the planned topic
"Binary search trees" on main, as the second lesson of the stacked branch. It
teaches the ordering rule over whole subtrees, why an inorder walk lists the
keys in increasing order, search and insertion along one path, and how the
insertion order decides the height and so the cost: middle-first, random and
sorted orders compared. A pitfall shows a tree that passes a children-only
check but breaks the rule. Removal is left to Open Data Structures 6.2 in one
sentence. It reuses the binary trees lab's nodes, traversal and height, and
the binary trees lesson's pitfall now links here.

**Models and tests.** `labs/dsa/binary-search-trees/model.ts` holds search,
insertion, building from a key sequence, the bounded check and the
children-only mistake, average hit cost, a seeded Fisher–Yates shuffle, the
middle-first order and the random-order statistics. Its 21 tests assert every
value the figures show; on 300 seeded sequences of up to 50 keys with repeats,
that the rule holds, inorder gives the distinct keys sorted, duplicates are
counted and ignored, and a search finds exactly the stored keys; on 200 random
trees, that every search compares at most h + 1 keys; that middle-first order
gives height ⌊log₂ n⌋ for n up to 1,023 and height 19 for 1,000,000 keys; that
increasing order builds a chain with n(n − 1)/2 comparisons and an average
hit of (n + 1)/2; and that 200 seeded random orders give averages within 3%
of the analytic value 2(1 + 1/n)Hₙ − 3, below 2 ln n, above the shortest
tree's, and with a ratio to 2 ln n that rises from n = 7 to 127 to 1,023.
Non-finite keys and mutation are refused or checked.
`binarySearchTreesExample()` is asserted with `toBe`. The attempt lab has 8
hidden cases (an empty and a one-key tree, a mixed tree with hits and misses,
chains in both directions, repeats, fractions and negatives, frozen inputs,
refusals). `pnpm lab dsa/binary-search-trees` fails all 8 against the
starter. An independent Python implementation that stores child links in
dictionaries and walks without recursion agreed on 509 of 509 inputs (the
contract cases, the lesson's tree and 500 seeded runs). Card 01's answer and
card 02's ceilings (70 for 65, none for 85) were traced by hand against the
model's search paths.

**Figures.** `BinaryTreeSvg` draws a tree from the binary trees model, with a
search path, a new node or a flagged node marked. `BstSearch` (the hit, and
the miss and insertion inside the first "Check after predicting"),
`BstShapes` (inside the second), `BstCost` and `ChildrenOnly` import the
model; no value is typed by hand.

**Sources and problems.** Opened on 2026-12-24: Open Data Structures 6.2 (the
binary search tree property, search, addition at the end of the search path,
a key stored once, removal, and Theorem 6.1's O(n) because the tree can become
a chain), algs4 section 3.2 (search hits and inserts in a BST built from N
random keys need about 2 ln N, or 1.39 lg N, compares on average; inorder
traversal prints the keys in order; operations take time proportional to the
height in the worst case) and the Java SE 21 `TreeMap` API page (a red-black
tree with guaranteed log(n) cost for `containsKey`, `get`, `put` and
`remove`). LeetCode's GraphQL `question(titleSlug:)` returned, on 2026-12-24:
Validate Binary Search Tree (Medium), Search in a Binary Search Tree (Easy),
Insert into a Binary Search Tree (Medium) and Kth Smallest Element in a BST
(Medium), none paid-only. NeetCode's data lists Validate and Kth Smallest in
Blind 75 and NeetCode 150, Insert in neither, and does not list Search. Hints
are original and contain no code. `tests/e2e/practice.spec.ts` now counts 49
problems, 26 medium, and admits the three new medium titles in the mock
interview; the path progress text reads "1 of 8" and `catalog.spec.ts` reads
"Lesson 1 of 8".

**Command and results.** Same command and environment as the binary trees
entry: zero type errors, warnings or hints (718 files); formatting and lint
passed; 1,357 tests in 171 files passed, none skipped; 87 pages built and
validated; 358 browser tests passed. `pnpm subject:report
dsa/binary-search-trees`: 30 minutes, 3 objectives, 5 interview questions, 3
sources, 2 predictions both gated, 4 figures from labs, 1 verified output
asserted, 8 lab cases, 4 problems, no flags.

**Visual review.** `pnpm shots dsa/binary-search-trees` and a Playwright
capture with every disclosure open, at 1280 and 390 px in light and dark
themes, and the page without JavaScript; every image opened. Review shortened
the cost table's headers ("Middle", "Random", "Sorted") so that every column
fits at 390 px, and its caption now says what h stands for.

**Self-review.** Rereading changed three sentences. The hook said a sorted
array "finds a key quickly by halving", which no earlier lesson teaches; it
now says only that inserting shifts larger keys. "The measured averages sit
just below that estimate" overstated the fit at n = 7, so it now says they sit
below it and approach it as n grows, which a test asserts. "Both books go on
to structures that keep the height O(log n)" claimed more than the opened
algs4 page shows, so the sentence names only Open Data Structures.

**Limits and owner review.** The signpost analogy is new in the catalog. The
random-order averages are a seeded simulation, cross-checked against the
analytic expectation 2(1 + 1/n)Hₙ − 3; that formula appears only in the tests
and this record, not in the lesson, because no registered page opened states
it. The fifth interview answer contrasts tree and hash-map costs from the
Hash maps lesson and this one; it cites no benchmark.

## Binary search trees: lesson audit — 2026-12-24

Ran the audit-subject single-lesson review on `dsa/binary-search-trees` at
b9c5380 and wrote `docs/reviews/dsa-audit-2026-12-24-binary-search-trees.md`:
P0 0, P1 0, P2 1, P3 2. The P2 (L6) is fixed here: the hook's analogy said an
unlucky order "builds one long road with every turn the same way", which hinted
at the answer to the second prediction, and now says only that the order of
arrivals decides how long the roads become. The P3s are removal taught in one
sentence and self-balancing trees without a page. After the fix, the full
gate was rerun with the same command and environment: zero type errors,
warnings or hints (718 files); formatting and lint passed; 1,357 tests in 171
files passed, none skipped; 87 pages built and validated; 358 browser tests
passed. `pnpm format:check` and `pnpm lint` were run again after this entry.

## Graphs and breadth-first search: draft lesson — 2026-12-24

**Scope.** Drafted `dsa/breadth-first-search` ("Graphs and breadth-first
search: Explore by distance") with the draft-lesson skill, from the planned
topic "Graphs and breadth-first search" on main, as the third lesson of the
stacked branch. It defines vertices, edges and paths, compares adjacency lists
with an adjacency matrix, traces breadth-first search with its queue, argues
why the first distance a vertex receives is the fewest edges, rebuilds paths
from parent links, preloads several sources, derives the O(n + m) cost, and
warns against marking vertices when they are dequeued. The queues lesson's
mention of breadth-first search now links here, closing its audit's F4.

**Models and tests.** `labs/dsa/breadth-first-search/model.ts` holds
adjacency lists and the matrix, the search with a record of every dequeue,
paths from parents, the late-marking mistake with its full queue, complete
graphs and the lab contract. Its 13 tests assert every value the figures show;
on 300 seeded random graphs of up to 25 vertices with self-loops and repeated
edges, that the distances equal those from repeatedly relaxing every edge
without a queue; on 300 more, that vertices leave in non-decreasing distance,
that the queue holds at most two adjacent distances in order, that each parent
is a neighbour one edge nearer, that each rebuilt path has distance + 1
vertices, that each reached vertex is enqueued once and that the entries
scanned equal the reached vertices' list lengths; and, on graphs with every
pair joined for n = 2, 8, 64 and 512, that late marking enqueues
1 + n(n − 1)/2 times with a queue peak of n(n − 1)/2 − n + 2, against n and
n − 1. They also check card 01's two traces, two sources at once, refusals and
that inputs are not mutated. `breadthFirstSearchExample()` is asserted with
`toBe`. The attempt lab has 8 hidden cases (one vertex, a path from the
middle, a cycle, a disconnected graph, edge order changing parents, self-loops
and repeated edges, a frozen star, refusals); `pnpm lab
dsa/breadth-first-search` fails all 8 against the starter. An independent
Python implementation using `collections.deque` and dictionaries agreed on
1,011 of 1,011 inputs (the contract cases, the lesson's graph and 1,000 seeded
random inputs, 418 of them refused).

**Figures.** `GraphPicture` (the graph, and with distances and parent links
heavier), `AdjacencyLists` (lists beside the matrix), `BfsTrace` (one row per
dequeue, inside the first "Check after predicting") and `MarkTiming` (enqueues
by when a vertex is marked, inside the pitfall's disclosure) import the model.
Vertex positions in `GraphPicture` are a drawing choice; every edge, distance
and parent comes from the model.

**Sources and problems.** Opened on 2026-12-24: Open Data Structures chapter 12
(graphs, vertices, edges, paths), 12.1 (Theorem 12.1: the matrix answers edge
queries in constant time, lists a vertex's edges in O(n), in O(n²) space),
12.2 (Theorem 12.2: adjacency lists add an edge in constant time, check an
edge in O(deg(i)), use O(n + m) space; `addEdge(i, j)` appends j to i's list
only) and 12.3 (breadth-first search with a seen array and a queue, O(n + m)
with adjacency lists, visits vertices in order of distance, the parent array
rebuilds shortest paths), and algs4 section 4.1 (adjacency-lists
representation; breadth-first search computes a shortest path to every
reachable vertex, no path has fewer edges, and takes time proportional to
V + E). LeetCode's GraphQL `question(titleSlug:)` returned, on 2026-12-24:
Find if Path Exists in Graph (Easy), Shortest Path in Binary Matrix (Medium)
and Rotting Oranges (Medium), none paid-only. NeetCode's data lists Rotting
Oranges in NeetCode 150 only, Shortest Path in Binary Matrix in neither list,
and does not list Find if Path Exists. Hints are original and contain no code.
`tests/e2e/practice.spec.ts` now counts 52 problems, 28 medium, and admits the
two new medium titles in the mock interview; the path progress reads "1 of 9"
and `catalog.spec.ts` reads "Lesson 1 of 9".

**Command and results.** Same command and environment as the binary trees
entry: zero type errors, warnings or hints (729 files); formatting and lint
passed; 1,378 tests in 173 files passed, none skipped; 88 pages built and
validated; 362 browser tests passed. `pnpm subject:report
dsa/breadth-first-search`: 30 minutes, 3 objectives, 5 interview questions, 5
sources, 2 predictions both gated, 4 figures from labs, 1 verified output
asserted, 8 lab cases, 3 problems, no flags.

**Visual review.** `pnpm shots dsa/breadth-first-search` and a Playwright
capture with every disclosure open, at 1280 and 390 px in light and dark
themes, and the page without JavaScript; every image opened. Review moved
vertex 5's distance label below the vertex, where it had crossed the 4–5 edge,
and cut the late-marking table to three columns with short headers so that it
fits at 390 px without scrolling; the queue peak moved into its caption, and a
test now asserts it.

**Self-review.** Rereading changed three sentences. The first prediction's
answer explained 5's parent with a muddled pair of distances; it now says 6 is
at distance 2 and 4 at distance 3, and why 6 leaves the queue first. The
pitfall said a tree's level-order walk "might" mark on dequeue; it now says
why that is harmless in a tree and not in a graph. "Algorithms, 4th Edition
proves" became "states", because the opened page gives the proposition, not a
proof.

**Limits and owner review.** The ripple analogy is new in the catalog. The
argument that the queue holds at most two adjacent distances is the lesson's
own, backed by a test on random graphs and by the sources' statement that the
search finds shortest paths. The sentence that weighted shortest paths need "a
different algorithm" names none, because no registered page on one was
opened.

## Graphs and breadth-first search: lesson audit — 2026-12-24

Ran the audit-subject single-lesson review on `dsa/breadth-first-search` at
80a7dd8 and wrote `docs/reviews/dsa-audit-2026-12-24-breadth-first-search.md`:
P0 0, P1 0, P2 1, P3 2. The P2 (C1, P7) is fixed here: two of the three linked
problems are set on grids, which the page did not relate to graphs; a paragraph
under "Several starting points" now explains that each open cell is a vertex
whose neighbours are computed from its row and column. The P3s are a missing
two-colouring example and no figure or lab case for grids. After the fix, the
full gate was rerun with the same command and environment: zero type errors,
warnings or hints (729 files); formatting and lint passed; 1,378 tests in 173
files passed, none skipped; 88 pages built and validated; 362 browser tests
passed. `pnpm format:check` and `pnpm lint` were run again after this entry.

## Depth-first search and topological order: draft lesson — 2026-12-24

**Scope.** Drafted `dsa/depth-first-search` ("Depth-first search and
topological order: Finish before you list") with the draft-lesson skill, from
the planned topic "Depth-first search and topological order" on main, as the
fourth lesson of the stacked branch and the last DSA page of the 2026-12-16
split. It teaches directed graphs, the recursive search with white, grey and
black vertices, why the reversed finish order respects every edge, why an
edge to a grey vertex closes a cycle and one to a black vertex does not, an
explicit stack of frames that keeps the recursive order, Open Data
Structures' push-all variant and what it cannot do, the O(n + m) cost, and
the mistake of listing vertices on entry. The DSA path's `planned` list is now
empty.

**Models and tests.** `labs/dsa/depth-first-search/model.ts` holds directed
adjacency lists, the recursive search with an event log, the explicit-stack
search, the push-all search, topological order, an order check, a chain and
the lab contract. Its 14 tests assert every value the figures show, including
the exact backward edges of the enter order (2 → 3, 4 → 5, 6 → 4) and none in
the reversed finish order; card 01's two answers; that on 300 seeded random
directed graphs with self-loops and repeated edges the explicit stack returns
exactly what the recursion returns; that on 400 more, half acyclic by
construction, a cycle is reported exactly when peeling vertices with no
incoming edge fails (more than 50 cycles seen), each cycle is a real cycle of
distinct vertices, and otherwise every edge points forward and every list is
scanned once; that the push-all search reaches exactly the recursively
reachable vertices on 200 graphs; that the recursion throws `RangeError`
("Maximum call stack size exceeded") on a 100,000-vertex path while the
explicit stack orders it with 100,000 frames; and refusals and frozen inputs.
`depthFirstSearchExample()` is asserted with `toBe`. The attempt lab has 9
hidden cases (one vertex, a reversed chain, a diamond, a three-cycle, a
self-loop after a finished part, no edges, edge order changing the result on
frozen input, a cycle not through vertex 0, refusals); `pnpm lab
dsa/depth-first-search` fails all 9 against the starter. An independent
Python implementation, iterative with a stack of list iterators, agreed on
1,013 of 1,013 inputs (the contract cases, the lesson's graph with and
without the extra edge, and 1,000 seeded random inputs, 359 with cycles and
65 refused).

**Figures.** `CourseGraph` (the prerequisite graph, and with the extra edge
and the reported cycle inside the second "Check after predicting"),
`DfsTrace` (one row per event with the open and finished vertices, inside the
first) and `OrderCheck` (both orders with forward and backward edges as arcs)
import the model. Vertex positions are a drawing choice.

**Sources and problems.** Opened on 2026-12-24: Open Data Structures 12.3
(depth-first search as recursion with white, grey and black; the recursive
code "will fail for many large graphs by causing a stack overflow"; `dfs2`
with an explicit stack that pushes all neighbours; Theorem 12.4, O(n + m) for
both; a grey-to-grey edge reveals a cycle), 12.2 (`addEdge(i, j)` appends j to
i's list) and algs4 section 4.2 (preorder, postorder and reverse postorder; a
digraph has a topological order if and only if it is a DAG; reverse postorder
in a DAG is a topological sort; time proportional to V + E). LeetCode's
GraphQL `question(titleSlug:)` returned, on 2026-12-24: Course Schedule, Course
Schedule II and Find Eventual Safe States, all Medium and none paid-only.
NeetCode's data lists Course Schedule in Blind 75 and NeetCode 150, Course
Schedule II in NeetCode 150 only, and Find Eventual Safe States in neither.
Hints are original and contain no code. `tests/e2e/practice.spec.ts` now
counts 55 problems, 31 medium, and admits the three titles in the mock
interview; the path progress reads "1 of 10" and `catalog.spec.ts` reads
"Lesson 1 of 10".

**Command and results.** Same command and environment as the binary trees
entry: zero type errors, warnings or hints (739 files); formatting and lint
passed; 1,401 tests in 175 files passed, none skipped; 89 pages built and
validated; 366 browser tests passed. `pnpm subject:report
dsa/depth-first-search`: 30 minutes, 3 objectives, 5 interview questions, 3
sources, 2 predictions both gated, 3 figures from labs, 1 verified output
asserted, 9 lab cases, 3 problems, no flags.

**Visual review.** `pnpm shots dsa/depth-first-search` and a Playwright
capture with every disclosure open, at 1280 and 390 px in light and dark
themes, and the page without JavaScript; every image opened, no overflow.
Review of the order figure showed three backward edges in the enter order
where the prose named two; the pitfall and the concept check now name 4 → 5
as well, and a test asserts the exact set.

**Self-review.** "1,000 random graphs" became "1,000 random inputs", because
some of the cross-check's inputs are refused before any graph is built. The
second prediction's answer points out that the edge that closes the cycle is
2 → 3, not the newly added 5 → 2, which the model's event log confirms.

**Limits and owner review.** The ball-of-thread analogy is new in the
catalog. Card 02's answer (four terms) was traced by hand along the model's
topological order; the learner writes `terms` and its test. The recursion
depth at which Node overflows depends on the engine and its stack size; only
the 100,000-vertex failure is asserted.

## Depth-first search and topological order: lesson audit — 2026-12-24

Ran the audit-subject single-lesson review on `dsa/depth-first-search` at
3098ef1 and wrote `docs/reviews/dsa-audit-2026-12-24-depth-first-search.md`:
P0 0, P1 0, P2 1, P3 2. The P2 (L11) is fixed here: the concept check's
correct option stacked two clauses with unclear referents and now says that
entering a task says nothing about tasks it depends on that lie on other
paths. The P3s are the in-degree ordering method, which needs a source opened
first, and undirected cycle detection left as a follow-up. After the fix, the
full gate was rerun with the same command and environment: zero type errors,
warnings or hints (739 files); formatting and lint passed; 1,401 tests in 175
files passed, none skipped; 89 pages built and validated; 366 browser tests
passed. `pnpm format:check` and `pnpm lint` were run again after this entry.

## Layers and encapsulation: draft lesson — 2026-12-24

**Scope.** Drafted `computer-networking/layers-and-encapsulation` ("Layers
and encapsulation: Envelopes inside envelopes") with the draft-lesson skill,
from the planned topic in the `net-local-delivery` section of
`engineering-fundamentals` on main, as the first lesson of Networking
Chapter 1 on the stacked branch. It reads a recorded SYN as Ethernet, IPv4
and TCP headers, shows how each header's own fields name the next protocol
and give its length, computes payload room from the MTU and the header stack
(1460 for the SYN's MSS, 1448 with the timestamp option every data segment
carries), shows a 3,000-byte write becoming three frames, works out what a
tunnel takes from the payload and what headers cost small messages, and
warns that segmentation and receive offload make a host's capture show
segments larger than the MTU. The path section now lists the lesson under
`lessons` and the three other Chapter 1 topics under `planned`.

**Native evidence.** The subject's native registry
(`labs/computer-networking/native/registry.ts`, with `toolchain.json`,
`native.test.ts` and a README) runs three scripts in an unprivileged network
namespace with a peer namespace joined by a veth pair:
`capture.sh` (artifact `capture.txt`: the SYN, the SYN-ACK and the write's
three data segments, normalized and compared on every check; three
re-records in a row were unchanged), `syn-bytes.sh` (measurement
`syn-bytes.json`: the SYN's 74 bytes parsed into headers, with provenance)
and `offload.sh` (measurement `offload.json`: the same write with offload at
its default, which both sides' captures recorded as one 3,000-byte segment).
Tools: Linux 6.18.44, unshare (util-linux 2.39.3), iproute2 6.19.0, tcpdump
4.99.6 with libpcap 1.10.6.

**Models and tests.** `model.ts` holds the header constants, `maxPayload`,
`encapsulate`, `onTheWire` and the lab contract `solve`. Its 17 tests read
the recorded capture and check its data segments have the model's payloads
and frame lengths and that every frame fits the MTU plus the Ethernet
header; read the recorded SYN and check its addresses, ethertype, the
don't-fragment bit, a 20-byte IPv4 header with total length 60 and protocol
6, a 40-byte TCP header whose five options add up to its 20 extra bytes, and
MSS 1460 = 1500 − 20 − 20; re-parse the bytes from a rebuilt dump; check the
offload measurement exceeds the MTU on both sides; assert every value the
figures show and card 01's and 02's answers; check on 500 seeded random
inputs that segments add up, all but the last are full and every packet fits;
and check refusals. `layersExample()` is asserted with `toBe`. The attempt
lab has 8 hidden cases (exact fit, one byte over, IPv6, UDP, no payload, a
jumbo MTU, no link header, refusals); `pnpm lab
computer-networking/layers-and-encapsulation` fails all 8 against the
starter. An independent Python implementation using `divmod` agreed on 1,000
of 1,000 seeded random inputs (25 refused).

**Figures.** `SynBytes` (the recorded SYN's bytes split by its own length
fields, from `syn-bytes.json`), `SegmentFrames` (the model's three frames
beside the captured lengths, from `model.ts` and `capture.txt`),
`PayloadRoom` and `HeaderShare` (from `model.ts`). The tunnel row's 80 bytes
is labelled illustrative.

**Sources.** Opened on 2026-12-24: A Systems Approach 1.3 (headers, payload,
encapsulation, demultiplexing key) and 2.6 (Ethernet frame: 64-bit preamble,
48-bit addresses, 16-bit type, up to 1500 bytes of data, 32-bit CRC, the
14-byte header a host sees); RFC 894 (MTU 1500), RFC 791 (IHL in 32-bit
words, Total Length, Protocol), RFC 9293 (data offset, MSS option,
effective send MSS less the TCP header actually sent), RFC 2464 (IPv6
ethertype 86DD), RFC 8200 (the 40-byte header), RFC 1191 (DF bit and
Datagram Too Big), and the kernel's Segmentation Offloads page (TSO, GSO and
GRO). No problems are linked; the proposal lists none for this lesson.

**Command and results.** Same command and environment as the binary trees
entry, with `ANVAYA_UNSHARE`, `ANVAYA_IPROUTE2` and `ANVAYA_TCPDUMP` set for
the networking registry: zero type errors, warnings or hints (755 files);
formatting and lint passed; 1,430 tests in 178 files passed, none skipped,
including the networking native test with no drift; 91 pages built and
validated; 370 browser tests passed. The first run failed 2 browser tests
(desktop and mobile) because the path sidebar now lists Computer Networking
and its first chapter; `catalog.spec.ts` now expects them, and the rerun
passed. `pnpm subject:report
computer-networking/layers-and-encapsulation`: 25 minutes, 3 objectives, 5
interview questions, 9 sources, 2 predictions both gated, 4 figures from labs,
1 verified output asserted, 8 lab cases, no problems, no flags.

**Visual review.** `pnpm shots computer-networking/layers-and-encapsulation`
and a Playwright capture with every disclosure open, at 1280 and 390 px in
light and dark themes, and the page without JavaScript; every image opened,
no overflow. Review showed the frame labels running into "(captured: …)"
without a space; fixed.

**Self-review.** An earlier pitfall said only the sender's capture shows
large segments; the offload measurement showed the receiver's capture did
too (receive offload), so the pitfall and its interview answer now name both
and the kernel page's GRO section is cited.

**Limits and owner review.** The internal-mail analogy is new in the
catalog. The 1448-byte figure depends on the timestamp option this kernel
sent on every segment; the lesson presents it as what these segments carry,
not as a universal value. The tunnel overhead in the prediction
is a round number, not a measured protocol. The offload measurement records
what one kernel did; whether a receiving capture shows merged segments
depends on the driver and timing, which is why it is not compared.

## Layers and encapsulation: lesson audit — 2026-12-24

Ran the audit-subject single-lesson review on
`computer-networking/layers-and-encapsulation` at 8aeee9c and wrote
`docs/reviews/computer-networking-audit-2026-12-24-layers-and-encapsulation.md`:
P0 0, P1 0, P2 1, P3 2. The P2 (E3, E9) is fixed here: the claim that every
data segment carries a 12-byte timestamp option rested on frame lengths, so
a new measurement, `segment-bytes.sh` (registered in
`labs/computer-networking/native/registry.ts`), records the first data
segment's 66 header bytes: a 1500-byte IPv4 packet whose 32-byte TCP header
holds two no-operation bytes and the 10-byte timestamp option. A model test
asserts it, the SYN parser became `parseSegment`, and the check-after text
and "The tests check" paragraph cite the recording. One P3, two wording
tidies, is also fixed; the other, path MTU discovery without evidence, waits
for Chapter 2. After the fix, the full gate was rerun with the same command
and environment: zero type errors, warnings or hints (755 files); formatting
and lint passed; 1,431 tests in 178 files passed, none skipped; 91 pages
built and validated; 370 browser tests passed. `pnpm format:check` and
`pnpm lint` were run again after this entry.

## Ethernet and switches: draft lesson — 2026-12-24

**Scope.** Drafted `computer-networking/ethernet-switching` ("Ethernet and
switches: Frames that find their port") with the draft-lesson skill, from the
planned topic in `net-local-delivery`, as Networking Chapter 1's second
lesson on the stacked branch. It teaches how a learning switch fills its
table from source addresses, forwards, filters and floods, treats group
addresses, ages and updates entries, what a moved host sees, broadcast
domains, and why a loop of switches without a spanning tree circulates and
multiplies a broadcast. The pitfall is the Linux bridge's `ageing_time` unit.

**Native evidence.** `learning.sh` (with `bridge.sh`, `echo.mjs` and
`send.mjs`) joins hosts a, b and c, each in its own network namespace,
through a Linux bridge, sets `ageing_time 200`, and records with tcpdump
(`-Q out`, immediate mode) what the bridge sends out of each port while a
sends datagrams of 1 to 5 bytes to b, b echoes each, and c only listens. The
artifact `learning.txt` is drift-checked by the subject's registry: three
recordings in the scratchpad and two registry reruns were identical. The
bridge sent c only datagrams 1 and 5. ip-link(8) calls `ageing_time` seconds,
but 200 forgot both entries within about four seconds and kept them after
one, so the value behaved as hundredths of a second.

**Models and tests.** `model.ts` holds the learning switch (`trace`, `solve`),
group-address detection, the worked example and the storm counter
`stormCopies`. Its 12 tests check that the bridge sent each port exactly the
frames the model forwards for the same timing and a 2-second ageing time,
and that 200 seconds would have filtered datagram 5; the worked example; a
moved host; expiry at the boundary; multicast; card 01's answer; agreement
with a look-back reference on 300 seeded random runs; loops (a chain dies
out, a triangle holds 2 copies for 100 hops, 4 fully linked switches double,
parallel links bounce); and refusals. `switchingExample()` is asserted with
`toBe`. The attempt lab has 8 hidden cases (unknown destination, broadcast,
filtering on a 2-port switch, a moved host, one entry ageing out, expiry
exactly at the boundary, an IPv6 multicast destination, refusals);
`pnpm lab computer-networking/ethernet-switching` fails all 8 against the
starter. An independent Python implementation that keeps a log of frames
instead of a table agreed on 1,000 of 1,000 seeded random inputs (276
refused, 559 with a filtered frame).

**Figures.** `SwitchPorts` (the network, placed from the model's final
table), `SwitchTrace` (the worked example, and with `moved` the three frames
after A moves), `BridgeCapture` (each datagram's ports from `learning.txt`
beside the model's decision) and `StormGrowth` (copies per hop from
`stormCopies`).

**Sources.** Opened on 2026-12-24: A Systems Approach 3.2 (learning from
source addresses, flooding unknown destinations, the timeout and its reset,
the port updated to the latest frame, the table as an optimization, a full
table not adding addresses, loops and the spanning tree, broadcast, VLAN
headers) and 2.6 (broadcast as all 1s, multicast with the first bit set,
repeaters and hubs); RFC 7042 (the Group bit 01 and Local bit 02 of the
first octet); ip-link(8) (`ageing_time` described in seconds, `stp_state`);
bridge(8) (per-port learning and flooding, on by default). No problems are
linked; the proposal lists none.

**Command and results.** Same command and environment as the layers and
encapsulation entry: zero type errors, warnings or hints (768 files);
formatting and lint passed; 1,451 tests in 180 files passed, none skipped,
including the networking native test with no drift; 92 pages built and
validated; 374 browser tests passed. The first run failed one Operating
Systems native test because this container's Docker daemon had stopped
(Docker reported absent); I restarted it and reran the whole gate.
`pnpm subject:report
computer-networking/ethernet-switching`: 20 minutes, 3 objectives, 5
interview questions, 5 sources, 2 predictions both gated, 4 figures from labs,
1 verified output asserted, 8 lab cases, no problems, no flags.

**Visual review.** `pnpm shots computer-networking/ethernet-switching` and a
Playwright capture with every disclosure open, at 1280 and 390 px in light
and dark themes, and the page without JavaScript; every image opened, no
overflow. Review moved the second switch below the host row, where C's box
had touched it, and cut the trace table from four columns to three after its
last column ran off a 390 px screen.

**Self-review.** The first recording missed datagram 5 because tcpdump hands
packets over in blocks; the script now captures in immediate mode. A first
version of contract case 5 expected one entry to survive when both had aged
out; it was recomputed before the model ran it.

**Limits and owner review.** The receptionist analogy is new in the catalog.
The `ageing_time` unit is inferred from one kernel's behaviour, against the
man page's wording. Card 02's answer follows from the book's full-table rule
and the flooding rule; the learner writes `capacity` and its test. The
interview answers on routers ending broadcast domains rely on the lesson's
own definition, not a separate source.

## Ethernet and switches: lesson audit — 2026-12-24

Ran the audit-subject single-lesson review on
`computer-networking/ethernet-switching` at 4a28019 and wrote
`docs/reviews/computer-networking-audit-2026-12-24-ethernet-switching.md`:
P0 0, P1 0, P2 1, P3 2. The P2 (E3, E9) is fixed here: the page said the
recorded bridge runs without spanning tree, which the recording did not
show, so `learning.sh` now prints `stp_state` first, `learning.txt` was
re-recorded (`same` on rerun), a test asserts `stp_state 0`, and the page
cites it. One P3 is also fixed: the hook's unsourced claim about containers
now rests on the recording and links the namespaces lesson. The other,
teaching the spanning tree algorithm itself, is left for the owner. After
the fix, the full gate was rerun with the same command and environment: zero
type errors, warnings or hints (768 files); formatting and lint passed;
1,451 tests in 180 files passed, none skipped; 92 pages built and validated;
374 browser tests passed. `pnpm format:check` and `pnpm lint` were run again
after this entry.

## Address resolution: draft lesson — 2026-12-25

**Scope.** Drafted `computer-networking/address-resolution` ("Address
resolution: ARP and IPv6 neighbour discovery") with the draft-lesson skill,
from the planned topic in `net-local-delivery`, as Networking Chapter 1's
third lesson on the stacked branch. It teaches how a host resolves a
neighbour's MAC address, holding the packets that wait for it; which hosts
add, update or ignore a mapping under RFC 826's reception algorithm; ARP
announcements and what they can and cannot do; Linux's neighbour states as
the model's boundary; and IPv6 solicited-node groups and their Ethernet
addresses. The pitfall is expecting an announcement to reach every host.

**Native evidence.** `neigh.sh` (with `udp.mjs`) joins a client and a server,
each in its own network namespace, with a veth pair, prints the client's
empty neighbour table, records the client's link with tcpdump (`-e`, ARP or
UDP port 4000) while the client sends two datagrams to the server, and
prints both tables afterwards. The artifact `neigh.txt` is drift-checked by
the subject's registry: three recordings in the scratchpad and two registry
reruns after recording were identical. It shows a broadcast request, a unicast reply, two
datagrams, the client's entry `REACHABLE` and the server's `DELAY`. IPv6 is
not recorded: this kernel has no IPv6 (no `/proc/sys/net/ipv6`).

**Models and tests.** `model.ts` holds the host's ARP module (`trace`,
`solve`) with a waiting queue and expiry, the worked example, and the IPv6
functions `ipv6Groups`, `solicitedNode` and `multicastMac`. Its 9 tests check
that the four recorded frames are the frames the model sends for the client
and the server, in order, and that both recorded tables match the model's
caches; the worked example; adding only when the packet is for this host,
including an unsolicited reply; expiry at the boundary; card 01's answer;
agreement with a reference that tracks accepted senders on 300 seeded random
runs; RFC 4291's own solicited-node example and the 33:33 mapping; the
lesson's example output with `toBe`; and refusals. The attempt lab has 8
hidden cases (a hit, a miss with two waiting packets, expiry at the
boundary, an announcement updating an entry, an announcement adding nothing,
a request for this host, an overheard request refreshing an entry,
refusals); `pnpm lab computer-networking/address-resolution` fails all 8
against the starter. An independent Python implementation written from RFC
826's text agreed on 1,000 of 1,000 seeded random inputs (134 refused, 581
with a reply, 153 releasing several waiting packets).

**Figures.** `ArpExchange` (the recorded frames, hosts named from the
model's addresses, and both tables from `neigh.txt`), `CacheTrace` (the
worked example from `trace`) and `SolicitedNode` (four addresses through
`solicitedNode` and `multicastMac`).

**Sources.** Opened on 2026-12-24 and 2026-12-25: A Systems Approach 3.3.6
(the cache, timeouts because cards change, the broadcast query, the target
adding the sender, others only refreshing, and why); RFC 826 (the packet
reception algorithm and merge flag); RFC 5227 (the ARP Announcement
definition and the quoted statement); RFC 4861 (solicitations to the
solicited-node address, the per-neighbour queue, replacing the oldest,
2<sup>24</sup> groups reducing interrupts, cache states); RFC 4291 (forming
the solicited-node address, its example, shared groups, joining them);
RFC 2464 section 7 (33:33 plus the last four octets); ip-neighbour(8) (the
states and the quoted `reachable` text); the kernel's ip-sysctl page
(`arp_accept`, and the quoted "will be updated regardless"). No problems are
linked; the proposal lists none.

**Command and results.** Same command and environment as the layers and
encapsulation entry: zero type errors, warnings or hints (779 files);
formatting and lint passed; 1,468 tests in 182 files passed, none skipped,
including the networking native test with no drift; 93 pages built and
validated; 378 browser tests passed. The first run failed one Operating
Systems native test: `threads/share-output.txt` differed from its committed
copy while I was running network namespace prototypes at the same time. This
change does not touch it; three standalone runs of that registry passed, and
the whole gate passed when rerun with nothing else running.
`pnpm subject:report
computer-networking/address-resolution`: 20 minutes, 3 objectives, 5
interview questions, 8 sources, 2 predictions both gated, 3 figures from labs,
1 verified output asserted, 8 lab cases, no problems, no flags.

**Visual review.** `pnpm shots computer-networking/address-resolution` and a
Playwright capture with every disclosure open, at 1280 and 390 px in light
and dark themes, and the page without JavaScript; every image opened, no
overflow. Review turned the IPv6 table into a list, because at 390 px its
addresses wrapped in the middle of hex groups, and shortened the cache
trace's labels ("2 × data to :02") after "data to …02" split across lines.

**Self-review.** The first draft of card 01's test expected an empty cache;
the entry updated at 20 s is only 20 seconds old at 40 s, and the test was
corrected before it ran. The first cross-check refused 589 of 1,000 inputs,
too many to test the valid paths, so invalid values were made rarer and it
was rerun.

**Limits and owner review.** The office analogy is new in the catalog. IPv6
is model-only, checked against RFC 4291's example but not recorded. The
announcement behaviour rests on RFC 826, RFC 5227 and the kernel's
`arp_accept` text, and is not recorded, because the container has no tool to
send one. The `DELAY` state is described only as the man page describes it.
Card 02's answer follows from RFC 4861's queue rule; the learner writes
`queueLimit` and its test. The interview answer on permanent entries as a
defence rests on ip-neighbour(8)'s description of `permanent`.

## Address resolution: lesson audit — 2026-12-25

Ran the audit-subject single-lesson review on
`computer-networking/address-resolution` at 1f8dadc and wrote
`docs/reviews/computer-networking-audit-2026-12-25-address-resolution.md`:
P0 0, P1 0, P2 1, P3 3. The P2 (L8) is fixed here: the page did not say that
the model waits for a reply forever, or what a real host does instead. It now
states RFC 4861's resend about every second (`RETRANS_TIMER`) and its giving
up after three solicitations (`MAX_MULTICAST_SOLICIT`), checked against the
RFC's constants table. One P3 is also fixed: the page now points out ARP's
EtherType `0x0806` beside IPv4's `0x0800` in the recording, and a test
asserts both. The others, recording an announcement and recording IPv6, need
tooling and are left for the owner. After the fix, the full gate was rerun
with the same command and environment: zero type errors, warnings or hints
(779 files); formatting and lint passed; 1,468 tests in 182 files passed,
none skipped; 93 pages built and validated; 378 browser tests passed.
`pnpm format:check` and `pnpm lint` were run again after this entry.

## Latency and bandwidth: draft lesson — 2026-12-25

**Scope.** Drafted `computer-networking/latency-and-bandwidth` ("Latency and
bandwidth: Round trips and the bandwidth-delay product") with the
draft-lesson skill, from the planned topic in `net-local-delivery`, as
Networking Chapter 1's fourth and last lesson on the stacked branch. It
teaches the four delays, the round trips of DNS, TCP and TLS before the first
byte, slow-start rounds after it, why more bandwidth rarely speeds up a page
for a distant user, and the bandwidth-delay product as a window size. The
pitfall is blaming the link for a window limit.

**Evidence: a change from the proposal.** The proposal planned `curl -w`
timings on loopback, kept as provenance only. The shared runner does not
declare or check `curl`, and a script that called the system's copy would use
an undeclared tool; loopback timings would also show no round-trip cost.
Instead, `rounds.sh` (with `server.mjs`, `client.mjs` and `hold.mjs`) joins a
client and a server namespace with a veth pair, records with tcpdump two GET
requests over one kept-alive connection, and prints the congestion window
ss reports on a new, idle connection. The packets and their order are
deterministic, so the artifact `rounds.txt` is drift-checked like the other
captures: five prototype runs were identical once ports, sequence numbers,
timestamps and windows were masked, and two registry reruns after recording
reported `same`. The first response came after two client flights, the
second after one, and ss reported `cwnd:10`. Adding `tc` to delay the link
would make the timings meaningful, but it is a new tool for the runner and
is left for the owner.

**Models and tests.** `model.ts` holds `fetchTiming` (setup round trips, the
request, the server and slow-start rounds that last a round trip or their
transmission time, capped by a receive window), `solve`,
`roundTripsToFirstByte`, `fibreMs`, `transmissionMs`, `bdpBytes`,
`windowLimitMbps` and the running request; `capture.ts` reads the recording.
Its 15 tests check:

- the recorded packets and the client flights against the model's round trips, and `cwnd:10` against `INITIAL_WINDOW`;
- HPBN's 64 KB fetch (152 ms first byte, 264 ms on a new connection in rounds of 10, 20 and 15, 96 ms on a reused one, with transmission negligible) and the 298.8 ms the model gives at the book's 5 Mbps;
- the book's 1.31 Mbps window limit, 122.1 KB window for 10 Mbps, 10 s and 0.1 s transmission example and Table 1-1's fibre round trips;
- the running request's times and phases;
- that more bandwidth or a shorter round trip never slows a request;
- each setup step's round trips, receive-window caps and bandwidth-bound rounds;
- the README's and card 01's answers;
- agreement with a segment-by-segment reference on 300 seeded requests;
- refusals.

`latencyExample()` is asserted with `toBe`. The attempt lab has 8 hidden
cases (one segment, 0-RTT resumption, a full TLS 1.2 handshake, one segment
past the initial window, a warm connection, a bandwidth-bound transfer, a
window-limited one, refusals); `pnpm lab
computer-networking/latency-and-bandwidth` fails all 8 against the starter.
An independent Python implementation written from the README agreed on 1,000
of 1,000 seeded random inputs (57 refused, 282 with a window, 173
bandwidth-bound from the first round). One model test first expected the
window-capped request without its handshake round trip; the expectation was
wrong, and was corrected.

**Figures.** `RoundTrips` (the recorded packets with client flights
numbered, and the cwnd from `rounds.txt`), `LatencyBudget` (the running
request's phases at 20 and 150 ms from `fetchTiming`, on one scale) and
`BandwidthGain` (completion time at seven bandwidths and both round trips).

**Sources.** Opened on 2026-12-25: HPBN chapter 1 (the four delays, 200,000
km/s in fibre, Table 1-1, the transmission example, latency near the
physical limit, reducing round trips), chapter 2 (the handshake's round trip
and sending the request with the final ACK, slow start from 10 segments per
RFC 6928, growth per ACK, the 64 KB timelines, the bandwidth-delay product,
the 16 KB and 122.1 KB examples, the 65,535-byte window field, window scaling
announced in the handshake, the causes of a low window) and chapter 4 (two
round trips for a full TLS handshake, TLS 1.3 at 1-RTT and 0-RTT resumed);
ss(8) (`cwnd`). No problems are linked; the proposal lists none.

**Command and results.** Same command and environment as the layers and
encapsulation entry: zero type errors or warnings, one hint (793 files);
formatting and lint passed; 1,491 tests in 184 files passed, none skipped,
including the networking native test with no drift; 94 pages built and
validated; 382 browser tests passed. `pnpm subject:report
computer-networking/latency-and-bandwidth`: 25 minutes, 3 objectives, 5
interview questions, 4 sources, 2 predictions both gated, 3 figures from labs,
1 verified output asserted, 8 lab cases, no problems, no flags.

**Visual review.** `pnpm shots computer-networking/latency-and-bandwidth`
and a Playwright capture with every disclosure open, at 1280 and 390 px in
light and dark themes, and the page without JavaScript; every image opened,
no overflow. Review stopped "1,000 Mbps" wrapping in the bandwidth table at
390 px. Rereading the page then changed two statements. The bandwidth
caption subtracted unrounded times (11.8 ms) that the rounded table shows as
11.7 apart, so it now gives the two totals. The pitfall said more bandwidth
changes neither number, but it raises the bandwidth-delay product, so it now
says only that the window's rate stays the same.

**Limits and owner review.** The conveyor-belt analogy is new in the
catalog. The round-trip times, bandwidth, server time and page size of the
running request are illustrative. DNS is charged one round trip of the
path's length, an assumption the page states. The model has no loss, queues
or delayed ACKs, so its times are lower bounds. The recording counts round
trips and the initial window but measures no times. The evidence differs
from the proposal's plan, as explained above. Card 02's answer follows
HPBN's text; the learner writes `initialWindow` and its test.

## Latency and bandwidth: lesson audit — 2026-12-25

Ran the audit-subject single-lesson review on
`computer-networking/latency-and-bandwidth` at 7edd6dc and wrote
`docs/reviews/computer-networking-audit-2026-12-25-latency-and-bandwidth.md`:
P0 0, P1 0, P2 1, P3 3. The P2 (C6, E9) is fixed here. The model sends
HPBN's 1,460-byte segments, while the layers lesson measured 1,448 once
timestamps are on, and the page did not say so. It now explains the
difference and links the layers lesson; the model's comment names its
figure; and a new test checks that 1,448-byte segments give the same segment
count for the page and the same three rounds for HPBN's file. One P3 is also
fixed: the 0-RTT step no longer says more than HPBN does. The others,
measuring times with a delayed link and the change of evidence from the
proposal, are left for the owner. After the fix, the full gate was rerun
with the same command and environment: zero type errors or warnings, one hint
(793 files); formatting and lint passed; 1,492 tests in 184 files passed,
none skipped; 94 pages built and validated; 382 browser tests passed.
`pnpm format:check` and `pnpm lint` were run again after this entry.

## Computer Networking Chapter 1: chapter audit — 2026-12-25

Ran the audit-subject chapter review on
`computer-networking#net-local-delivery` at 750777d and wrote
`docs/reviews/computer-networking-chapter-1-audit-2026-12-25.md`: P0 0,
P1 0, P2 1, P3 4. No lesson is changed. The P2 (C5) is a teaching-home
question: page 4 explains slow start's initial window and doubling, which
the proposal gives page 12, so the owner needs to decide the split before
page 12 is drafted. The P3s are three office-set analogies in a row, links
that run only backward, two mechanisms missing from the subject overview,
and four claims that are model-only for lack of tools. While writing the
audit, I checked the runner and found that it refuses only undeclared
`tcpdump` and `dig`, so other tools on the machine's PATH are reachable
from a script. That is recorded under F5. `pnpm subject:report
computer-networking#net-local-delivery` and its JSON form reported four
lessons and no flags. The full gate ran on the audit with the same command
and environment: zero type errors or warnings, one hint (793 files); formatting
and lint passed; 1,492 tests in 184 files passed, none skipped; 94 pages
built and validated; 382 browser tests passed. After the gate, three
sentences of the review were corrected (a pitfall's name, "figure" for
"layout", and the runner's refusal scope). `pnpm format:check` and
`pnpm lint` were run again after those corrections and this entry.

## Native runner: NAT, HTTP and link tools — 2026-12-25

**Scope.** The tooling for Networking Chapter 2, approved by the owner before
the chapter: `nft`, `curl`, `arping`, `tc` and a `netem` capability for
networking scripts, a PATH that holds only what a script declares, and the
end of every process a script leaves running. ADR 0010 has an amendment;
the native README, the verification playbook and both Ubuntu setup scripts
follow it. No lesson and no recording changes.

**Evidence.** `scripts/setup-network-tools-ubuntu.sh` was run from scratch and
installed all the tools. `tests/unit/native-runner.test.ts` has 43 tests, all
passing: with stand-in tools, the identity and absence of each tool, the
refusal by name of every known tool a script has not declared, an unknown
command not found, a kernel without netem or nf_tables, a leftover process
ended, and connection-tracking lines normalized; with the real tools, a page
fetched by `curl` through a masquerading router, and an `arping` announcement
on a link shaped by `tc`. The four Chapter 1 recordings still compare as
`same`. The networking registry took about 17 seconds; before, the latency
lesson's forgotten server held it until the runner's 120-second limit.

**Command and results.** Same command as the layers and encapsulation entry,
with `ANVAYA_NFT`, `ANVAYA_CURL` and `ANVAYA_ARPING` also set: zero type errors
or warnings and one hint, an unused parameter in the latency lesson's
`server.mjs` that is already on main (793 files); formatting and lint passed; 1,502 tests in 184 files
passed; 94 pages built and validated; 382 browser tests passed.
`pnpm format:check` and `pnpm lint` were run again after this entry.

**First-run failures, fixed.** The setup script asked for a superseded curl
package and got 404, so a failed download now refreshes the package list
once. Ubuntu 26.04's libedit needs a newer glibc than this machine has, so
nft uses the machine's own. The leftover-process test first took a process
that had ended but was not yet reaped for a running one.

**Limits and owner review.** The PATH limit prevents an accidental
dependency; it is not a sandbox, because a script can name an absolute path.
This machine's kernel has no netem, so `netem` was tested only as absent and
delayed-link recordings still need another machine. CI has none of these
tools and skips the real-tool tests.

## IP addressing and subnets: lesson — 2026-12-25

**Scope.** The first lesson of Computer Networking's IP networking chapter,
planned on main: `ip-addressing`, with its lab, five figures and one linked
problem, Validate IP Address. The path moves the topic from planned to
lessons. The chapter list in `tests/e2e/catalog.spec.ts` gains "IP
networking", and the counts in `tests/e2e/practice.spec.ts` one problem.

**Evidence.** The model parses and writes IPv4 and IPv6 blocks, finds a
subnet's parts, splits a block and decides between the link and a router. Its
tests reproduce examples from _A Systems Approach_, RFC 4291 and RFC 5952.
Python's `ipaddress` module gave the same result on 1,200 of 1,200 random
inputs, 545 of them IPv6 and 106 refused by both. The page has no native
evidence, as the proposal plans. `pnpm lab computer-networking/ip-addressing`
failed 8 of 8 against the starter, and 23 tests pass on the reference. Card
02's answer was run in a scratch test and is not in the repository. LeetCode
gave the problem as Medium and not paid-only on 2026-12-25; it is in none of
the registered lists.

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (805 files); formatting and lint passed; 1,525
tests in 186 files passed; 95 pages built and validated; 386 browser tests
passed. `pnpm subject:report computer-networking/ip-addressing`: 25 minutes, 3
objectives, 5 interview questions, 7 sources, 2 predictions both gated, 5
figures from labs, 1 verified output asserted, 8 lab cases, 1 problem, no
flags. `pnpm format:check` and `pnpm lint` were run again after this entry.

**First-run failures, fixed.** The first gate run failed one browser test on
desktop and mobile, the chapter list named above. While checking it, the mock
interview test failed about one run in 32 for a reason already on main: when
it drew "Course Schedule", its label also matched "Course Schedule II". It now
matches the label exactly and passed 50 of 50 repeats.

**Visual review.** `pnpm shots` and a capture with every disclosure open, at
1280 and 390 px in light and dark themes, and the page without JavaScript.
Review replaced "the host itself", which read like loopback, with "directly";
removed a broadcast column that a phone cut off; and replaced an IPv6 example
from a range the page does not explain.

**Limits and owner review.** The postal address analogy. The pitfall about two
prefix lengths is shown by the model, not recorded. That a cloud platform may
reserve more addresses is stated without a source.

## Earlier entries corrected — 2026-12-25

The latency lesson's entry, its audit's and the Chapter 1 audit's said the
type check gave zero hints. It gave one, an unused parameter in
`labs/computer-networking/latency-and-bandwidth/server.mjs`. The three entries
now say so, and the parameter is renamed, so the check reports none. The
lesson's recording is unchanged.

## IP addressing and subnets: lesson audit — 2026-12-25

Ran the audit-subject single-lesson review on
`computer-networking/ip-addressing` at 2fe9bf0 and wrote
`docs/reviews/computer-networking-audit-2026-12-25-ip-addressing.md`: P0 0, P1
0, P2 0, P3 4. One P3 is fixed here: two facts in the text, the concept check's
answer and the number of /64s in a /56, had no test and now have one. The
others are a pitfall that could be recorded, a remark on cloud platforms
without a source, and two mentions of later pages that become links when those
pages exist. The lesson's entry also counted 24 lab tests where there were 23;
it is corrected. After the fix, the full gate was rerun with the same command
and environment: zero type errors, warnings or hints (805 files); formatting
and lint passed; 1,526 tests in 186 files passed; 95 pages built and validated;
386 browser tests passed. `pnpm format:check` and `pnpm lint` were run again
after this entry.

## Routing tables: lesson — 2026-12-25

**Scope.** `longest-prefix-routing`, planned on main, with its lab, five
figures and one recording. The path moves the topic from planned to lessons,
and the addressing lesson now links to it.

**Evidence.** `routes.sh` builds a client, two routers and a server in network
namespaces and records the client's table, the kernel's next hop for five
destinations, a tie between two metrics, a missing route, and the ICMP report
each of four probes caused. The model is held against all of it. The trie and
the scan agree on 1,000 seeded lookups. A separate Python implementation on
`ipaddress` agreed on 1,500 of 1,500 random tables, 44 of them ties refused by
both. `pnpm lab computer-networking/longest-prefix-routing` failed 8 of 8
against the starter, and 27 tests pass on the reference. Card 02's answer was
run in a scratch test and is not in the repository. The recording compared as
`same` in two further runs.

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (820 files); formatting and lint passed; 1,553
tests in 188 files passed; 96 pages built and validated; 390 browser tests
passed. `pnpm subject:report computer-networking/longest-prefix-routing`: 25
minutes, 3 objectives, 5 interview questions, 5 sources, 2 predictions both
gated, 5 figures from labs, 1 verified output asserted, 8 lab cases, no
problem, no flags. `pnpm format:check` and `pnpm lint` were run again after
this entry.

**Visual review.** The same captures as for the addressing lesson. Review
merged columns that a phone cut off in two tables, replaced a Markdown table
that broke addresses in the middle with a figure read from the recording, and
corrected the language label of the script and the recording. Rereading
changed the first prediction, whose second question the hook had answered.

**Limits and owner review.** The road-sign analogy. The loop between two
default routes is recorded for one packet with a TTL of 64. The model leaves
out policy rules, load splitting and failing links. That a site can move with
one more specific route follows from the rule and RFC 4632's text on
multi-homing; no recording shows it.

## Routing tables: lesson audit — 2026-12-25

Ran the audit-subject single-lesson review on
`computer-networking/longest-prefix-routing` at 429c823 and wrote
`docs/reviews/computer-networking-audit-2026-12-25-longest-prefix-routing.md`:
P0 0, P1 0, P2 0, P3 3. The three are nested boxes where the proposal planned a
trie, no IPv6 route in the text, and no account of a next hop that does not
answer. The lesson is unchanged. The full gate was rerun with the same command
and environment: zero type errors, warnings or hints (820 files); formatting
and lint passed; 1,553 tests in 188 files passed; 96 pages built and validated;
390 browser tests passed. `pnpm format:check` and `pnpm lint` were run again
after this entry.

## NAT and stateful firewalls: lesson — 2026-12-25

**Scope.** `connection-tracking`, planned on main, with its lab, four figures
and one recording, the chapter's last lesson. The path moves the topic from
planned to lessons, and the addressing lesson now links to it.

**Evidence.** `nat.sh` runs two clients behind an nftables router and a server
outside it, in network namespaces. It records the same connection setups on
both sides of the router, the kernel's tracked connections, a refused
connection from outside with the counter of the rule that dropped it, Linux's
default idle times, and a connection whose entry expires: the server's update
leaves twice, the client never receives it and reports no error. For that
part the script cuts the established timeout from five days to two seconds.
The rules give the masquerade a port range so that the runner can label the
port Linux picks. The model is held against all of it and reproduces RFC
3022's example. A Python implementation that keeps no table and searches the
packet history agreed on 10,000 of 10,000 packets in 400 random runs. `pnpm
lab computer-networking/connection-tracking` failed 8 of 8 against the
starter, and 22 tests pass on the reference. Card 02's answer was run in a
scratch copy of the model and is not in the repository. The recording compared
as `same` in two further runs.

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (834 files); formatting and lint passed; 1,575
tests in 190 files passed; 97 pages built and validated; 394 browser tests
passed. `pnpm subject:report computer-networking/connection-tracking`: 30
minutes, 3 objectives, 5 interview questions, 5 sources, 2 predictions both
gated, 4 figures from labs, 1 verified output asserted, 8 lab cases, no
problem, no flags. `pnpm format:check` and `pnpm lint` were run again after
this entry.

**Visual review.** The same captures as for the addressing lesson. Review
replaced sequence ranges by the messages they carry in the idle connection's
table and corrected the language label of the rules, the script and the
recording. Rereading moved the six packets before the question about them,
explained why an unmatched packet meets the `input` chain, said that Linux's
time for an answered UDP flow equals the RFC's minimum, and defined the
port labels before the kernel's entry uses them.

**Limits and owner review.** The hotel switchboard analogy. The hook differs
from the proposal's in who speaks first: Linux by default picks up a flow again
when the client sends, so the recorded failure is a server's update. The
flow story is a static list instead of the proposed stepper. The model does not
follow TCP's states. That Linux may recover when the client speaks first rests
on the kernel's documentation of `nf_conntrack_tcp_loose`, not on a recording.

## NAT and stateful firewalls: lesson audit — 2026-12-25

Ran the audit-subject single-lesson review on
`computer-networking/connection-tracking` at 51206e4 and wrote
`docs/reviews/computer-networking-audit-2026-12-25-connection-tracking.md`: P0
0, P1 0, P2 0, P3 3. One P3 is fixed here: the page now says that it leaves out
the fixed mappings that make a service behind NAT reachable, after RFC 3022.
The others are a list where the proposal planned a stepper, and the recovery of
an expired connection when the client speaks first, which is not recorded.
After the fix, the full gate was rerun with the same command and environment:
zero type errors, warnings or hints (834 files); formatting and lint passed;
1,575 tests in 190 files passed; 97 pages built and validated; 394 browser
tests passed. `pnpm format:check` and `pnpm lint` were run again after this
entry.

## Networking Chapter 2 audit — 2026-12-25

Ran the audit-subject chapter review on `computer-networking#net-ip` at 6b42496
and wrote `docs/reviews/computer-networking-chapter-2-audit-2026-12-25.md`: P0
0, P1 0, P2 0, P3 5. They are a recorded home for TCP keepalive and idle
timeouts, two example networks in one chapter, an overview that omits parts of
the chapter, two postal analogies in the subject, and three claims without a
recording. No lesson is changed by this audit. `pnpm subject:report
computer-networking#net-ip` gives three lessons, 80 minutes, 24 hidden cases
and no flags. Full `pnpm verify` with every tool variable set: zero type
errors, warnings or hints (834 files); formatting and lint passed; 1,575 tests
in 190 files passed; 97 pages built and validated; 394 browser tests passed.
`pnpm format:check` and `pnpm lint` were run again after this entry.

## Native runner: a test that looked too early — 2026-12-25

CI failed on the Chapter 2 audit commit in "ends whatever a script left
running, and keeps its exit status", a test added with the runner change. It
read the state of a process once, right after the runner had signalled it, and
found it still running. A signalled process is runnable for a moment before it
dies: in a measurement of 300, 37 still were at the first look and all were
dead within 0.3 ms. The runner is unchanged. The test now allows up to five
seconds, for a process that would otherwise sleep for 60. It passed 40 of 40
repeats beside four busy loops, and with the cleanup removed it fails, both
when the process holds the script's output open and when it does not. Full
`pnpm verify` with every tool variable set: zero type errors, warnings or hints
(834 files); formatting and lint passed; 1,575 tests in 190 files passed; 97
pages built and validated; 394 browser tests passed. `pnpm format:check` and
`pnpm lint` were run again after this entry.

## Subject standard: record owner decision S5 on P5 — 2026-12-24

Scope: one sentence added to P5 in `docs/SUBJECT_STANDARD.md`, and a dated
note on the 2026-11-28 Computer Architecture & Execution audit. The owner
chose to keep P5 strict: a card that predicts a hidden case's input, or a
reveal that gives its value, does not count as the lesson's one worked case.
No lesson, lab or test changed; the 2026-11-28 A2 fixes already meet the
rule. Checked with `pnpm format:check` and `pnpm lint`.

For owner review: the new P5 wording.

## Page faults: model fault-around — 2026-12-24

The owner chose to settle Chapter 2 F3 of the promotion checklist by modelling
fault-around. `faults.ts` now maps, on every file fault, each cached page of
the faulting page's aligned window of `FAULT_AROUND` = 16 pages (64 KiB) that
the process does not map yet, before deciding between a minor and a major
fault. `faults.c` maps its 64-page file on a 64 KiB boundary inside a
reserved region, and adds a `child-file` step: after the uncached file read,
it forks and the child reads the same, now cached, pages through the
inherited mapping. The lab's README and contracts describe fault-around, with
two new hidden cases (12: four cached pages of one window cost a child one
fault; 13: pages 15, 16 and 17 across two windows). The `FaultCounts` table
gains the new row, and the lesson's prose explains fault-around, the new
step's 4 faults, and why a mapping that starts mid-window takes 5. The lesson
newly cites the kernel's Locking page (opened 2026-12-24), whose `map_pages`
section says the file system maps the pages it can reach without blocking and
skips the rest.

Evidence: re-recorded `faults.json` through the shared runner
(`--record-measurements --only page-faults/faults.json`) on 2026-12-24 at
17:58 UTC in the cloud container (Linux 6.18.44-fc-v5705, KVM, 4 vCPUs, ext4),
not on the owner's WSL2 machine. Every round: the eight earlier steps
unchanged (64, 64, 64, 0, 0, 64 and 64 minor; 64 major for the file), and 4
minor, 0 major for `child-file`, the model's count. A scratch program (not
committed) mapped the same file at 0, 1, 8 and 15 pages past a 64 KiB
boundary, twice each: the child took 4 faults when aligned and 5 otherwise,
as five windows predict. The 64 KiB default is `fault_around_pages` in
`mm/memory.c` at the v6.18 tag, read on GitHub; `do_fault_around` there
aligns the window down to its size and clamps it to the mapping and the page
table. That file is not a registered source and is not cited in the lesson.

Model and tests: two new model tests (one fault per window for a child over
20 cached pages, and `child-file` at 4 minor), and the recording test now
expects 9 steps × 3 rounds. A separate Python implementation, which tracks
each frame's holders and maps windows by integer division, agreed with all
thirteen hidden cases and with the 4 faults for `child-file`.
`pnpm lab operating-systems-runtime-internals/page-faults` fails all thirteen
against the starter. `pnpm subject:report
operating-systems-runtime-internals/page-faults`: no flags.

`pnpm verify` with the native toolchain variables and Docker, on Node
24.23.0: zero type errors and warnings; formatting and lint passed; 1,221
tests in 161 files passed, none skipped; 82 pages built and validated; 336
browser tests passed. The first run, before Docker was started, failed three
Java tests: this container's extraction of the JDK had saved its `/etc`
links as plain files, so the JVM could not read `jvm.cfg`. Relinking them in
`/tmp/anvaya-jdk` fixed it; no repository file changed.

Visual review: `pnpm shots` captured the copy-on-write figure at 1280 and 390
px in both themes and the page at 390 px without JavaScript, with no
overflow. A scratch script captured the fault-count table with its disclosure
open at 1280 and 390 px in both themes: the new row fits, and the table
scrolls in its labelled region on phones, as before.

For the owner: the 64 KiB window comes from the kernel source, not a
registered source; the recording backs it on this kernel only. The model
assumes the file is mapped from a window boundary and ignores large folios.

## Merge `main` into the page-faults branch — 2026-12-24

`main` was merged into this branch twice, after the networking planning pull
request and then the combined merge of five branches. Each time only this
file conflicted, and `main`'s records are kept first. After the second merge,
`pnpm verify` with the same variables plus the network ones (unshare, tcpdump,
iproute2, dig) passed: zero type errors; format and lint passed; 1,311 tests
in 167 files; 85 pages validated; 350 browser tests.

## Merge `main` into the page-faults branch again — 2026-12-27

`main` was merged after pull request 45. Only this file conflicted, and
`main`'s records are kept first. Each step of `pnpm verify` was run: zero type
errors in 834 files; formatting and lint passed; 97 pages built and validated;
394 browser tests passed. Of the unit and lab tests, 1,568 passed.

Three native checks failed on this machine, and fail in the same way on
`main` without this branch: the test that reads `/proc/net/nf_conntrack`,
which this kernel forbids inside an unprivileged namespace, and the drift
checks of the Operating Systems and Computer Networking labs. The first of
those stopped at `go build -race`, which needs a system C compiler; the second
reported `ethernet-switching/learning.txt` and `connection-tracking/nat.txt`.
No recording was changed.

## Networking teaching homes: planning change — 2026-12-25

**Scope.** `docs/proposals/computer-networking.md` records two decisions the
owner approved on 2026-12-25, which the audits of Chapters 1 and 2 had left
open. Slow start's home is the congestion control page, and the latency page
keeps the count of round trips it costs. TCP keepalive's home is the connection
tracking page. The duplication check has a row for each, and the entries of
pages 12 and 15 say what they link instead of teaching. No path, planned title,
subject or lesson changes.

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (834 files); formatting and lint passed; 1,575
tests in 190 files passed; 97 pages built and validated; 394 browser tests
passed. `pnpm subject:report computer-networking` gives no flags, so no planned
title is duplicated. `pnpm format:check` and `pnpm lint` were run again after
this entry.

## TCP connection lifecycle: lesson — 2026-12-25

**Scope.** `tcp-connections`, planned on main, the first lesson of Chapter 3,
with its lab, two figure components, one widget and one recording. The path
moves the topic from planned to lessons. The latency and connection tracking
lessons now link to it.

**Evidence.** `lifecycle.sh` runs one client and one server in network
namespaces. It records the seven packets of a connection that opens and closes,
both ends' states from `ss` at each step, a handshake whose SYN-ACK is dropped,
a refused and an aborted connection with the programs' errors, and three
connections in a row from a client with one local port, closed first by the
client and then by the server. The recording compared as `same` in five further
runs.

**Models and tests.** The model sends the recorded packets with the same
sequence and acknowledgement numbers and passes through the recorded states. A
search over every action in every situation of one connection finds exactly the
changes of RFC 9293's Figure 5, read by hand into the test, and three more that
its text and Figure 7 describe. Losing each segment in turn still ends in
TIME-WAIT and CLOSED. A Python implementation written from the lab's README
agreed on 4,000 of 4,000 random event orders. `pnpm lab
computer-networking/tcp-connections` failed 8 of 8 against the starter. Card
02's change was run in a scratch copy: only the comparison with Figure 5 failed,
as the answer says.

**Sources.** RFC 9293, RFC 4987, the kernel's IP sysctl page and ss(8) were
opened. No problem fits.

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (849 files); formatting and lint passed; 1,598
tests in 193 files passed; 98 pages built and validated; 400 browser tests
passed. `pnpm subject:report computer-networking/tcp-connections`: 30 minutes,
3 objectives, 6 interview questions, 4 sources, 2 predictions both gated, 3
figures from labs, 1 verified output asserted, 8 lab cases, no problem, no
flags.

**First-run failures.** The runner refused the script's `rm`, because this
machine puts its own first on the path; the script no longer needs it. The first
recording kept a random acknowledgement number of the refusal, so that part now
records only the flags. The search over states replayed every history and took
over 10 seconds; it now copies states and takes about one.

**Visual review.** Every figure at 1280 and 390 px in both themes with the
answers open, and the widget after four events. Review turned the segment labels
along their wires, which had run through them, separated two labels that fell on
one spot in the simultaneous close, and extended two arrows to their box.

**Limits and owner review.** The analogy is two radio operators instead of the
proposal's telephone call, which the connection tracking lesson uses. The
recorded connection carries no data, unlike the proposed echo. The state diagram
is static and the widget is an explorer. That a cleanly closed server could see
an error without TIME-WAIT is computed, not recorded. The kernel's timestamps
rule for reusing ports is cited, not tested.

## TCP connection lifecycle: lesson audit — 2026-12-25

**Scope.** `docs/reviews/computer-networking-audit-2026-12-25-tcp-connections.md`
scores the lesson against every ID: P0 0, P1 0, P2 1, P3 2. The P2 is fixed in
the same commit: the section on resets now draws an aborted connection, computed
from the lesson's model. The two P3s are left for the owner.

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (849 files); formatting and lint passed; 1,598
tests in 193 files passed; 98 pages built and validated; 400 browser tests
passed. `pnpm subject:report computer-networking/tcp-connections` gives no
flags. The new figure was reviewed at 1280 and 390 px in both themes.

## TCP reliability: lesson — 2026-12-25

**Scope.** `tcp-reliability`, planned on main, the second lesson of Chapter 3,
with its lab, three figure components and one recording. The path moves the
topic from planned to lessons, and the connection tracking lesson links to it.

**Evidence.** `loss.sh` runs one client and one server in network namespaces and
drops chosen packets with nftables at the server, after the capture has seen
them leave. It records the segments and ACK numbers of a transfer that loses
its third of ten segments and of one that loses its last, a connection whose
first SYN is lost, and the timeouts `ss` reported while nothing arrived. Times
are rounded to a tenth of a second. The recording compared as `same` in
five further runs.

**Models and tests.** The transfer model sends the same segments and ACK numbers
in the same order as the recording for both losses, and the timer gives the
kernel's four timeouts and its one second for a SYN. The transfer is checked for
every combination of lost first copies among six segments. A Python
implementation, written from RFC 6298 and the model's description, agreed on
2,000 of 2,000 random timer histories. For 1,500 random transfers it agreed on
1,498; in the other two, two segments reached the receiver in the same instant,
which the two programs order differently. `pnpm lab
computer-networking/tcp-reliability` failed 8 of 8 against the starter. Card 02's
change was run in a scratch copy, which gave the times in its answer.

**Sources.** RFC 6298, RFC 5681, RFC 9293, RFC 2018, RFC 8985 and the kernel's IP
sysctl page were opened. No problem fits.

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (862 files); formatting and lint passed; 1,619
tests in 195 files passed; 99 pages built and validated; 404 browser tests
passed. `pnpm subject:report computer-networking/tcp-reliability`: 28 minutes,
3 objectives, 5 interview questions, 6 sources, 2 predictions both gated, 3
figures from labs, 1 verified output asserted, 8 lab cases, no problem, no
flags.

**First-run failures.** The script stopped at its first empty search under
`set -e`, and its search for ACK numbers also matched the selective
acknowledgement option; both were fixed before recording.

**Visual review.** Every figure at 1280 and 390 px in both themes with the
answers open. Review moved the "lost" label along its line, where it had covered
other segments, fixed the size of the arrowheads, and brought the chart's text
to the size of the other figures.

**Limits and owner review.** The model has no windows, SACK, RACK or tail loss
probe, and repeats several losses one at a time. That a delayed-ACK allowance
explains why Linux waited 0.2 seconds for the lone last segment is an inference
from RFC 8985, worded as probable. The hook's 2, 202 and 1,002 ms are
illustrative; the recording shows the 0.2 and 1.0 seconds. The 924.6 seconds are
cited from the kernel's documentation, not waited for.

## TCP reliability: lesson audit — 2026-12-25

**Scope.** `docs/reviews/computer-networking-audit-2026-12-25-tcp-reliability.md`
scores the lesson at 84ea0c0 against the subject standard. P0 0, P1 0, P2 0, P3 3:
selective acknowledgements and reordering are not drawn, and the reason for the
0.2 seconds of a lone segment is inferred. No lesson changed.

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (862 files); formatting and lint passed; 1,619
tests in 195 files passed; 99 pages built and validated; 404 browser tests
passed.

## Flow control: lesson — 2026-12-25

**Scope.** New draft `computer-networking/tcp-flow-control`: the receive window,
the two rules by which it closes and opens, a sender that falls into step with a
slow reader, a window of zero and its probes, what Recv-Q and Send-Q say, and
window scaling. The bandwidth-delay product stays in the latency lesson, which
now links here for scaling.

**Evidence.** `window.sh` stalls a transfer of 80,000 bytes between two network
namespaces and lets it go on, while `ss` and tcpdump watch. `window.txt` holds
the queues at five moments, the announced windows and the probe that repairs a
window update dropped by nftables. Six prototype runs at the same time gave
identical output, and five registry comparisons gave `same`. Tests assert that
the right edge never moves back, that the queues and the bytes read add up to
80,000, that a read of 500 bytes opens nothing, and that a probe repairs the lost
update.

**Models and tests.** The receiver follows RFC 9293's rules for the window. A
second implementation in Python agreed on 4,000 of 4,000 random histories (10,701
events, of which 907 are refused). `pnpm lab
computer-networking/tcp-flow-control` failed 8 of 8 against the starter. Card 02's
change was run in a scratch copy: one window update with the rule and 1,000
without it, and seven tests fail.

**Sources.** RFC 9293, RFC 7323, the kernel's IP sysctl page, ss(8), netstat(8)
and send(2) were opened. No problem fits.

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (876 files); formatting and lint passed; 1,638
tests in 197 files passed; 100 pages built and validated; 408 browser tests
passed. `pnpm subject:report computer-networking/tcp-flow-control`: 25 minutes,
3 objectives, 5 interview questions, 6 sources, 1 prediction, gated, 3 figures
from labs, 1 verified output asserted, 8 lab cases, no problem, no flags.

**First-run failures.** A signal meant for the server reached only its wrapper
shell, so the script now asks the server to read over a second connection.
Segments of 1,000 bytes filled the kernel's memory for packets before the
window, so packets now carry up to 8,000 bytes. Delayed ACKs merged answers and
are switched off for the route. One run stopped waiting too early and now waits
for the closed window and the persist timer. The figure of the queues first had the
name of the condition variables lesson's `QueueSteps` and replaced it. This was
seen in the list of changed files before the gate finished; the original is
restored, and the new figure is called `SocketQueues`.

**Visual review.** Every figure at 1280 and 390 px in both themes with the
answers open. Review moved a clipped number into its row's label, and changed the
slow reader's round trip because the chart never showed the buffer full.

**Limits and owner review.** Both ends run on one machine. That the announced
shift of 7 follows from this machine's largest buffer of 4 MiB is inferred from
the setting and the RFC, not from the kernel's source. The proposal asked for the
bandwidth-delay product as an objective; it is linked instead, to keep one home.
There is no interactive window explorer.

## TCP reliability: a recording that does not depend on load — 2026-12-25

**Scope.** `loss.sh` now runs on one processor and gives the kernel's timeouts to
a tenth of a second. The recorded segments, ACK numbers and waits are the same
as before, and only the last four lines of `loss.txt` have a new form. The lesson
says so beside the script. The runner's list of utilities gains `taskset`, from
the same package as `unshare`.

**Why.** The full gate for the next change failed once, because `loss.txt` came
out differently. This corrects the lesson's entry above: its five comparisons
gave `same` on a machine with little else to do, which did not show that the
recording holds under load. Repeated 40 times beside four busy loops, the old
script differed 4 times. The captures showed two causes: segments sent within
microseconds were received by two processors at once, so ACKs merged or changed
places, and the timeout includes the measured round trip, which grew to 4 ms.
Reading later, acknowledging at once and switching off the merging of selective
ACKs did not help and were taken out again.

**Evidence.** The new script gave identical output in 83 of 83 runs beside four
busy loops and other recordings. With ten copies on one processor, the ACKs never
changed, but Node saw 41 connections a tenth of a second late, in 34 of 140 runs. That load is artificial, but a machine
as busy could still make this check differ. The chapter's other two recordings were tested
in the same way: `window.txt` was identical in 34 of 34 runs, and
`lifecycle.txt` had the same packets and states in 20 of 20.

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (876 files); formatting and lint passed; 1,638
tests in 197 files passed; 100 pages built and validated; 408 browser tests
passed.

## Flow control: lesson audit — 2026-12-25

**Scope.** `docs/reviews/computer-networking-audit-2026-12-25-tcp-flow-control.md` scores the lesson against every ID: P0 0, P1 0, P2 0, P3 3. Window scaling has a table and no figure, the reason for the shift of 7 is inferred, and the blocked `write` is cited and not recorded. No lesson changed.

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (876 files); formatting and lint passed; 1,638
tests in 197 files passed; 100 pages built and validated; 408 browser tests
passed.

## Congestion control: lesson — 2026-12-25

**Scope.** New draft `computer-networking/tcp-congestion-control`: slow start,
congestion avoidance, a loss and a timeout, why a new or idle connection is
slower, CUBIC on long paths, the queue as the price of loss-based control, and
BBR. It is now the home of slow start: the latency lesson keeps its count of
rounds and links here, and so does the flow control lesson.

**Evidence.** `bottleneck.json` is a measurement with provenance (date, kernel,
CPU, tools, command). A client sends through a router whose second link takes 10
Mbit/s behind a queue of 60 or 600 kB (`tc` token bucket filter). Reno, CUBIC and
BBR take turns, twice, for six seconds each, and `ss` reads the window, the round
trip and the repeated segments every 50 ms. Nothing else ran on the machine
during the recording. Tests assert the window before and after each loss, the
time between losses within 15 percent of the model, equal throughput within 2
percent, BBR's median round trip below a third of Reno's, more than 250 ms in the
long queue without a loss, and the different starts of Reno and CUBIC.

**Models and tests.** Reno follows RFC 5681 in whole segments per round trip, and
CUBIC RFC 9438. A Python implementation that counts ACK by ACK agreed with Reno
on 3,000 of 3,000 random histories. CUBIC's window after 5 seconds was
computed separately from the RFC's formula. `pnpm lab
computer-networking/tcp-congestion-control` failed 8 of 8 against the starter.
Card 02's experiment is a test, compared with the RFC's formula.

**Sources.** RFC 5681, RFC 9438, RFC 9406, A Systems Approach 6.3 and 6.4, High
Performance Browser Networking chapter 1 and the kernel's IP sysctl page were
opened. No problem fits.

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (889 files); formatting and lint passed; 1,659
tests in 199 files passed; 101 pages built and validated; 412 browser tests
passed. `pnpm subject:report computer-networking/tcp-congestion-control`: 30
minutes, 3 objectives, 5 interview questions, 7 sources, 2 predictions both
gated, 3 figures from labs, 1 verified output asserted, 8 lab cases, no
problem, no flags.

**First-run failures.** The kernel does not let a network namespace choose the
algorithm by the global setting, so it is set on the client's route. In the first
recordings, a transfer went on after its program had ended and shared the link
with the next one for up to a second. Two tests failed on it, and
the samples showed acknowledged bytes going backwards. The client now resets its connection, the script
waits until no connection is left, and the parser refuses such samples. Those
recordings were discarded.

**Visual review.** Every figure at 1280 and 390 px in both themes with the
answers open. Review shortened a panel's name that wrapped at 390 px. The new
recording also corrected the text: CUBIC leaves slow start before a loss.

**Limits and owner review.** One machine, one transfer at a time, and almost no
distance, so nearly the whole round trip is queueing. The recording does not test
fairness, random losses or a long path; fairness and retransmissions of BBR are
cited from A Systems Approach. Linux's CUBIC left slow start early in the
recording; that its reason is the growing round trip is taken from what RFC 9438
recommends, not from the kernel's source. The recovery on a long path is
computed. The hook's 2 MB over 100 ms are illustrative, and the rounds come from
the model.

## Congestion control: lesson audit — 2026-12-25

**Scope.** `docs/reviews/computer-networking-audit-2026-12-25-tcp-congestion-control.md` scores the lesson against every ID: P0 0, P1 0, P2 0, P3 3. How BBR finds its rate is not drawn, its fairness is cited and not measured, and random loss is only computed. No lesson changed.

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (889 files); formatting and lint passed; 1,659
tests in 199 files passed; 101 pages built and validated; 412 browser tests
passed.

## Networking Chapter 3: audit — 2026-12-25

**Scope.** `docs/reviews/computer-networking-chapter-3-audit-2026-12-25.md` scores the chapter `net-transport` against every ID: P0 0, P1 0, P2 0, P3 5. No page puts the three limits of a transfer side by side, the planned `relay` program does not appear, the overview has no experiment from this chapter, two mechanisms are described and not drawn, and four statements about Linux are inferred, computed or cited. No lesson changed.

**Command and results.** `pnpm subject:report
computer-networking#net-transport`: four lessons, no planned topics, no flags.
Full `pnpm verify` with every tool variable set: zero type errors, warnings or
hints (889 files); formatting and lint passed; 1,659 tests in 199 files passed;
101 pages built and validated; 412 browser tests passed.

## Networking planning change: the three limits and `relay` — 2026-12-25

**Scope.** `docs/proposals/computer-networking.md` records two points the owner
approved after the Chapter 3 audit (F1 and F2). Page 28 will compare the
retransmission timer, the receiver's window and the congestion window in one
table, and the duplication check has a row for it. The `relay` service starts on
page 13 instead of page 9, and pages 9 and 11 are described as they were drafted.
No planned title changed, so the path is untouched, and no lesson changed.

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (889 files); formatting and lint passed; 1,659
tests in 199 files passed; 101 pages built and validated; 412 browser tests
passed.

## Socket framing: lesson — 2026-12-25

**Scope.** New draft `computer-networking/socket-framing`, the first page of the
Sockets chapter: a stream has no message boundaries, framing with a delimiter or
a length, a limit on the length, writes that are only partly taken, and a message
written in two parts. It introduces `relay.ts`, the small service that the next
pages use.

**Evidence.** `cuts.txt` is recorded in two network namespaces and compared on
every native check: four messages of 25, 38, 22 and 46 bytes leave as segments
of 25 and 106 bytes and are read as 64, 64 and 3; the same messages arrive whole
as datagrams; and a socket with buffers of 64 KiB takes 85,312 of 1,000,000 bytes.
Repeated 60 times beside four busy loops, its output was identical 60 times.
`exchange.json` is a measurement with provenance: requests to `relay` with the
length and the message in two writes (median 44.0 ms), in two writes with
`TCP_NODELAY` (0.1 ms) and in one write (0.1 ms), 3 connections of 21 requests
each, in turns. It was repeated once because other tests ran beside the first
recording, which was discarded. Tests also run `relay` on loopback sockets with
the stream cut in three ways.

**Models and tests.** 26 lab tests. The reader is tried on every way to cut the
lesson's stream into three, and a second reader in Python agreed on 3,000 of 3,000
random streams, 356 of them refused. `pnpm lab computer-networking/socket-framing`
failed 8 of 8 against the starter. Card 02's change was made in a copy of the lab:
five tests failed, as its answer describes.

**Sources.** tcp(7), socket(2), recv(2), send(2), write(2), udp(7), RFC 9293 sections
3.7.4 and 3.8.6.3 and the Node.js `net` page were opened. No problem fits: the one
that encodes a list of strings is for paying members only.

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (906 files); formatting and lint passed; 1,685
tests in 201 files passed; 102 pages built and validated; 416 browser tests
passed. `pnpm subject:report computer-networking/socket-framing`: 26 minutes, 3
objectives, 5 interview questions, 6 sources, 2 predictions both gated, 4
figures from labs, 1 verified output asserted, 8 lab cases, no problem, no
flags.

**First-run failures.** The build refused the Node.js link, which now has the
registered form, and the catalog test needed the new section. A comment in the
lesson said that a test cuts every length; it did not, so the test was changed.
One test of `relay` failed once when other tests ran beside it: it expected an answer
before a refused length arrived, but both came in one read. The first full gate was
stopped for this. The client now waits for the answer, and the lab's tests passed
eight times in a row beside six busy loops.

**Visual review.** Every figure at 1280 and 390 px in both themes with the answers
open. Review fixed a clipped label in the two-write figure, lined up the three
rows of the first figure, and added the figure of the misread length, because its
section had none.

**Limits and owner review.** The analogy is a strip of paper instead of the
proposal's cups of water, because the flow control lesson already uses water. The
times come from one virtual machine. That Linux acknowledges the first request of a
connection without delay is what the recording shows, not a cited rule. The answer
about 40 ms in the interview questions rests on this recording and RFC 9293, which
only sets a maximum of 500 ms.

## Socket framing: lesson audit — 2026-12-25

**Scope.** `docs/reviews/computer-networking-audit-2026-12-25-socket-framing.md` scores the lesson against every ID: P0 0, P1 0, P2 0, P3 3. No lesson or lab changed.

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (906 files); formatting and lint passed; 1,685
tests in 201 files passed; 102 pages built and validated; 416 browser tests
passed.

## Backlog and port reuse: lesson — 2026-12-25

**Scope.** New draft `computer-networking/socket-backlog`: the kernel completes
handshakes and queues them for `accept`, what a full queue does to clients, how to
read and size it, and what keeps a port in use after a restart. `relay.ts` takes a
backlog as an optional argument now.

**Evidence.** `backlog.txt` is recorded in network namespaces and compared on every
native check: with a backlog of 2 and a stopped program, three clients are connected
and two are not, two SYNs are counted as dropped, and those two clients connect 1
second later; clients of a killed server get `ECONNRESET`; and a refused client's SYNs
come after 0, 1, 2 and 3 seconds. Repeated 40 times beside four busy loops, its output was identical 40
times. `bind.txt` is the output of a C program that tries 12
combinations of what the old server left and which option is set. That Node and Go set
`SO_REUSEADDR` by themselves was seen with strace, and that Python's plain socket does
not with `getsockopt`.

**Models and tests.** 19 lab tests. They compare the model with the recorded queue and
check both practice answers. A second implementation in Python agreed on 2,000 of 2,000
random cases. `pnpm lab computer-networking/socket-backlog` failed 8 of 8 against the
starter.

**Sources.** listen(2), accept(2), bind(2), socket(7), tcp(7) and the kernel's IP sysctl
page were opened. No problem fits.

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (918 files); formatting and lint passed; 1,704
tests in 203 files passed; 103 pages built and validated; 420 browser tests
passed. `pnpm subject:report computer-networking/socket-backlog`: 24 minutes, 3
objectives, 5 interview questions, 4 sources, 2 predictions both gated, 3
figures from labs, 1 verified output asserted, 8 lab cases, no problem, no
flags.

**First-run failures.** The first recording did not end, because the runner's closing
signal does not reach a stopped program. The script now kills it itself.

**Visual review.** Every figure at 1280 and 390 px in both themes with the answers
open. Review rebuilt the port table, whose columns were cut off and then collided at
390 px, made the timeline smaller on wide screens, and restored the dashed border of
clients whose SYN was dropped.

**Limits and owner review.** The analogy is a waiting room with a few chairs. The model
repeats SYNs every second without end and leaves out unfinished handshakes. That the
kernel spreads connections over `SO_REUSEPORT` sockets without regard to how busy they
are is inferred from socket(7), not measured. SYN cookies and `tcp_migrate_req` are
cited, not recorded.

## Backlog and port reuse: lesson audit — 2026-12-25

**Scope.** `docs/reviews/computer-networking-audit-2026-12-25-socket-backlog.md` scores the lesson against every ID: P0 0, P1 0, P2 0, P3 3. No lesson or lab changed.

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (918 files); formatting and lint passed; 1,704
tests in 203 files passed; 103 pages built and validated; 420 browser tests
passed.

## Closing and timing out: lesson — 2026-12-25

**Scope.** New draft `computer-networking/socket-timeouts`, the last page of the Sockets
chapter: `shutdown` and `close`, what a write to a closed connection returns, resets
after unread data and how to close in stages, and who ends a wait. It says why a FIN
does not prove that a message is complete, which the framing lesson's audit had asked
for (its F3). The connection and reliability lessons link here where they mention resets and
deadlines.

**Evidence.** Two recordings, compared on every native check. `calls.txt` is the output
of a C program that plays three scripts of calls on loopback sockets and prints what
each returned, and then uploads 1,000 and 8,000,000 bytes to a server that answers
early: only the large upload to a server that closes at once fails, with `ECONNRESET`,
and its answer can still be read on Linux. `closing.txt` holds the captured packets of
the same scripts, the socket of a client whose server hangs and then loses its cable
(open, nothing to send, no timer), and a slow answer under an idle timeout and a
deadline of 1,000 ms. Beside four busy loops, both were identical in 40 of 40 repeats.

**Models and tests.** 25 lab tests compare the model with every recorded call and packet
and check both practice answers. The model was also compared with the kernel: the
results of 15,000 random scripts of up to ten calls, and the captured packets of 1,500
more, all agreed. The hidden cases' results came from the kernel too.
`pnpm lab computer-networking/socket-timeouts` failed 8 of 8 against the starter.

**Sources.** shutdown(2), close(2), send(2), socket(7), the kernel's IP sysctl page, RFC 9293
sections 3.6 and 3.6.1 and RFC 9112 section 9.6 were opened. No problem fits.

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (932 files); formatting and lint passed; 1,729
tests in 205 files passed; 104 pages built and validated; 424 browser tests
passed. `pnpm subject:report computer-networking/socket-timeouts`: 27 minutes,
3 objectives, 5 interview questions, 6 sources, 2 predictions both gated, 2
figure components from labs, used four times, 1 verified output asserted, 8 lab
cases, no problem, no flags.

**First-run failures.** In the first comparison 25 of 5,000 scripts differed, because
the test program let Nagle's algorithm hold back small writes and did not wait for
their arrival. With `TCP_NODELAY` and a short wait after each call all agreed. The first
capture was empty, because tcpdump was stopped before it had written its buffer. A
paused Node.js socket had read ahead, so nothing was unread when it closed; the
recorded script does not read any more.

**Visual review.** Every figure at 1280 and 390 px in both themes with the answers
open. Review narrowed the middle column of the ladders, so that calls no longer wrap at
390 px, and enlarged the chart of the two limits.

**Limits and owner review.** The analogy is two pen friends instead of the proposal's
telephone call, because three other lessons use telephones. The model describes Linux and
delivers at once. That many client libraries stop at a failed write, and that many
"timeouts" mean silence only, is general experience and not cited. The 131 seconds of a
connection attempt come from the kernel's documentation and were not timed. Passing on the
time that is left is taught in prose only.

## Closing and timing out: correction — 2026-12-25

**Scope.** Corrects the entry above. It said that both recordings were identical in 40 of 40
repeats under load. That was measured, but it was too weak a test: the next full gate
failed, because `calls.txt` said `EPIPE` instead of `ECONNRESET` for the large upload to a
server that closes.

**Cause.** If everything that has arrived is read when the server closes, a FIN goes out
first and the RST only when more data arrives. The client then gets `EPIPE`, as the lab's model
says. With eight copies beside eight busy loops this happened in 85 of 1,200 runs. The
lesson had named only `ECONNRESET`, which was incomplete.

**Change.** The program waits until more of the request has arrived before it closes, so
that it always closes with unread data. The lesson names both outcomes, and a new test
derives both from the model. The recorded output did not change.

**Evidence.** The corrected program gave the same output in 1,200 of 1,200 runs under the
same load. `closing.txt` and `backlog.txt` were each identical in 32 of 32 repeats with twice
the earlier load, and `bind.txt` in 400 of 400.

**Unexplained.** After the machine had restarted, the first run of the networking registry
reported one of its 14 recordings as changed, and the command did not keep its name. Seven later
runs, six of them with an empty disk cache and three of those beside four busy loops,
reported all 14 as the same. Which recording it was is not known.

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (932 files); formatting and lint passed; 1,730
tests in 205 files passed; 104 pages built and validated; 424 browser tests
passed.

## Closing and timing out: lesson audit — 2026-12-25

**Scope.** `docs/reviews/computer-networking-audit-2026-12-25-socket-timeouts.md` scores the lesson against every ID: P0 0, P1 0, P2 0, P3 3. No lesson or lab changed.

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (932 files); formatting and lint passed; 1,730
tests in 205 files passed; 104 pages built and validated; 424 browser tests
passed.

## Computer Networking: Chapter 4 audit — 2026-12-25

**Scope.** `docs/reviews/computer-networking-chapter-4-audit-2026-12-25.md` scores the Sockets chapter against every ID: P0 0, P1 0, P2 0, P3 4. No lesson or lab changed. The findings: the overview does not name sockets among its mechanisms, no task asks for code on real sockets, three ideas are described and not drawn, and four statements are cited or general experience.

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (932 files); formatting and lint passed; 1,730
tests in 205 files passed; 104 pages built and validated; 424 browser tests
passed.

## Computer Networking overview: mechanisms and experiments of Chapters 1 to 4 — 2026-12-27

**Scope.** A subject change that settles four P3 findings on C7 in
`src/content/subjects/computer-networking.yaml`: F4 of the Chapter 1 audit, F3 of the
Chapter 2 audit, F3 of the Chapter 3 audit and F1 of the Chapter 4 audit. No lesson, path or
source changed.

**Change.** `overview.mechanisms` now names learning switches and broadcast domains, the
bandwidth-delay product, prefixes and subnets, the TTL, stateful filtering, message framing,
the accept queue and closing. `overview.experiments` gains a capture on both sides of a NAT
router and a dropped last segment.

**Evidence.** Each mechanism was matched with the lesson that teaches it, and both experiments
with a recording: `connection-tracking/nat.txt` (its inside and outside captures and tracked
connections) and `tcp-reliability/loss.txt` (the repeat of the last segment after 0.2 s).

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (932 files); formatting and lint passed; 1,730
tests in 205 files passed; 104 pages built and validated; 424 browser tests
passed.

## Native runner: openssl for TLS recordings — 2026-12-27

**Scope.** The platform change that the owner approved with the Computer Networking
proposal, to be made before Chapter 5. `scripts/native.ts` knows `openssl` (`ANVAYA_OPENSSL`),
the setup script extracts 3.5.5 from Ubuntu 26.04 with a wrapper that reads its own
configuration, and ADR 0010, the native lab's README and `docs/playbooks/verify-change.md`
describe it. No lesson or recording changed.

**Models and tests.** With stand-in tools: `openssl` is reported absent when its variable is
unset, is identified by its version line, runs when declared, refuses by name when not, and a
script that needs it is skipped with the reason when its library does not load. With the
real tool: a script issues a certificate that is valid for one fixed day, serves it, and
records `TLSv1.3` and the error for a self-signed certificate; a second run compares as `same`.

**Command and results.** Full `pnpm verify` with every tool variable set, now
with `ANVAYA_OPENSSL`: zero type errors, warnings or hints (932 files);
formatting and lint passed; 1,732 tests in 205 files passed; 104 pages built
and validated; 424 browser tests passed. The setup script was run in full to a
new folder.

**Limits and owner review.** The recording was made only in the agent's container. The owner's
machine needs the setup script again before the TLS recordings run there.

## Merge the page-faults branch into Networking Chapters 3 and 4 — 2026-12-27

This brings in `main` and pull request 46, so that the open pull requests
merge in order without conflicts. Only this file conflicted, and both sides'
records are kept. Each step of `pnpm verify` was run: zero type errors in 932
files; formatting and lint passed; 104 pages built and validated; 424 browser
tests passed; 1,719 unit and lab tests passed and 17 were skipped. The network
tools were left unset for that test run. The native runner's own tests were
then run with them: 44 of 45 passed, openssl's included.

The failures come from this machine. The remaining runner test reads
`/proc/net/nf_conntrack`, which this kernel forbids in an unprivileged
namespace; it fails on `main` too. So does the Operating Systems drift check:
strace pads three traces differently for longer process ids. The network
recordings, run on their own, differ in the same four files on this branch
before the merge (`learning.txt`, `nat.txt`, `window.txt` and `cuts.txt`). No
recording was changed.

## TLS 1.3 handshake and resumption: lesson — 2026-12-27

**Scope.** New draft `computer-networking/tls-handshake`, the first page of the Secure
connections chapter: what each message proves, what a listener can read, the retry after a
wrong key share, tickets, and early data with its replay. In the same change the latency
lesson was corrected: it said that a resumed TLS 1.3 session needs no round trip, which
is true only for early data.

**Evidence.** One recording, compared on every native check. `handshakes.txt` holds
connections of OpenSSL 3.5.5 with itself, as the client sees them and as a relay without
keys sees them: a first visit, a server that accepts only P-256, TLS 1.2, a resumed
session and early data. The relay also changes one bit of a ClientHello, which ends the
handshake with "decryption failed or bad record mac", and sends a client's first records a second
time: a server that accepts tickets again received two orders, and one that accepts
each ticket once received one. The recording was identical in 192 of 192 repeats, twelve at a time
beside ten busy loops, and in 72 of 72 after the relay's way of closing was changed, and the
final script in 96 of 96.

**Models and tests.** 21 lab tests: the model accepts the recorded order of all TLS 1.3
handshakes, and each hidden case and practice answer is checked. A second program in Python, written
from the figures of the RFC as a list of valid handshakes, agreed on about 20,000 random transcripts.
`pnpm lab computer-networking/tls-handshake` failed 8 of 8 against the starter.

**Sources.** RFC 9846, RFC 8470, RFC 9849 and High Performance Browser Networking, chapter 4,
were opened. The proposal names RFC 8446, which RFC 9846 replaced in July 2026, so the lesson
cites the new one. No problem fits.

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (945 files); formatting and lint passed; 1,758
tests in 207 files passed; 105 pages built and validated; 428 browser tests
passed. `pnpm subject:report computer-networking/tls-handshake`: 30 minutes, 3
objectives, 5 interview questions, 6 sources, 3 predictions all gated, 4 figure
components from labs, used six times, 1 verified output asserted, 8 lab cases,
no problem, no flags.

**First-run failures.** The relay first took the second ClientHello for encrypted. Tickets
were refused as long as the client was killed instead of ending its connection. 30 of 19,844 transcripts
differed between the two programs, all with a second ClientHello that offered other
extensions than the first; the task now says that it offers the same. Waiting for a line in the
server's output never ended, because the server does not always print it, so the script now waits for its sockets. In the first full
gate one browser test failed in both projects, because its list of the sidebar's chapters lacked the new one.

**Visual review.** Every figure at 1280 and 390 px in both themes with the answers
open. Review found that some encrypted messages had the border of readable ones and that the server's
records stood on the client's side, both from a style rule that was too weak. It also led to
a break inside "EncryptedExtensions" and a key that stays together at 390 px, and to more
space above the second server of the replay.

**Limits and owner review.** The model checks the order of messages, not keys or signatures.
How key shares give a common secret is left to the planned cryptography lesson. The round trips of
TLS 1.2 are counted in the recording; that resuming saves one there is cited. The replay needed
`-no_anti_replay`, because OpenSSL accepts each ticket once by default; that several servers
often do not share their tickets is general experience. The sentences on Encrypted Client Hello and on
quantum computers are one line each and not demonstrated.

## TLS 1.3 handshake and resumption: lesson audit — 2026-12-27

**Scope.** `docs/reviews/computer-networking-audit-2026-12-27-tls-handshake.md` scores the lesson against every ID: P0 0, P1 0, one P2 fixed, P3 3. The section on the retry had no figure; it now shows the retried handshake with the lesson's own ladder, captured at 1280 and 390 px in both themes.

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (945 files); formatting and lint passed; 1,758
tests in 207 files passed; 105 pages built and validated; 428 browser tests
passed.

## Certificates: chains and validation: lesson — 2026-12-27

**Scope.** New draft `computer-networking/certificate-validation`, the last page of the Secure
connections chapter: the path from a server's certificate to a trusted one, the checks on it,
names, revocation, pinning and client certificates. The handshake lesson links to it.

**Evidence.** One recording, compared on every native check. `chains.txt` holds 13 connections of
OpenSSL 3.5.5 with itself: a complete chain, a missing intermediate, an unrelated certificate, a
different root of the same name, three names, a date after the end, a certificate signed by one that
may not sign, a certificate without a name list, a revoked one with and without the list, and a
server that asks for a client certificate. Each names what the client said, at which certificate, and the
alert that the server read. It was identical in 144 of 144 repeats, twelve at a time beside ten busy loops.

**Models and tests.** 21 lab tests compare the model with eight of the recorded connections, name what the
model leaves out, and check the cross-signed certificate of the second card. The model was also
compared with `openssl verify` on real certificates: the path, or the error and its position, agreed for
3,000 of 3,000 random sets of certificates. `pnpm lab computer-networking/certificate-validation` failed 8 of 8
against the starter.

**Sources.** RFC 5280 sections 3.2, 3.3, 4.2.1.9, 4.2.2.1 and 6.1, RFC 9525 sections 6 and 7, and
RFC 9846 section 4.5 were opened. No problem fits.

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (955 files); formatting and lint passed; 1,779
tests in 209 files passed; 106 pages built and validated; 432 browser tests
passed. `pnpm subject:report computer-networking/certificate-validation`: 25
minutes, 3 objectives, 5 interview questions, 5 sources, 2 predictions both
gated, 2 figure components from labs, used four times, 1 verified output
asserted, 8 lab cases, no problem, no flags.

**First-run failures.** Two servers sent their own certificate twice, and messages that a server had printed for one
client were counted for the next. The script wrote to a file that the repeat test also uses, so
all repeats differed until it was renamed.

**Visual review.** Every figure at 1280 and 390 px in both themes with the answers
open. Review turned the "signed by" arrows, which had pointed at the wrong certificate, and
made the table of connections fit at 390 px, where its last column was cut off.

**Limits and owner review.** The keys of the model are names; it leaves out revocation, path length and
name constraints. It checks the root's dates as OpenSSL does. These statements are general
experience: that some clients fetch or remember intermediates while many background programs do
not, that minimal images often come without roots, that roots are kept offline, and the
advice on pinning. The Java message in the opening story is quoted from memory and was not recorded.

## Certificates: chains and validation: lesson audit — 2026-12-27

**Scope.** `docs/reviews/computer-networking-audit-2026-12-27-certificate-validation.md` scores the lesson against every ID: P0 0, P1 0, P2 0, P3 3. No lesson or lab changed.

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (955 files); formatting and lint passed; 1,779
tests in 209 files passed; 106 pages built and validated; 432 browser tests
passed.

## Computer Networking: Chapter 5 audit — 2026-12-27

**Scope.** `docs/reviews/computer-networking-chapter-5-audit-2026-12-27.md` scores the Secure connections chapter against every ID: P0 0, P1 0, P2 0, P3 4. No lesson or lab changed. The findings: revocation and client certificates have no figure, only OpenSSL was recorded, no server refuses early data, and the overview has no experiment on certificates.

**Command and results.** Full `pnpm verify` with every tool variable set: zero
type errors, warnings or hints (955 files); formatting and lint passed; 1,779
tests in 209 files passed; 106 pages built and validated; 432 browser tests
passed.

## Prototype a step player on the condition variables lesson — 2026-12-24

The owner asked for a prototype of a shared step-through player on one
existing lesson. The queue stepper in
`operating-systems-runtime-internals/condition-variables` now plays 22 steps
instead of six events. An original isometric scene moves threads between the
lock, the two condition variables and outside, beside the line of `buffer.c`
the thread is on and one sentence. `StepPlayer.tsx` holds the reusable part:
back, play, next, a scrubber and event buttons. Playback starts only on
request, pauses before the event the learner predicts, and stops on any manual
move. The other steppers are unchanged.

`trace.ts` is the new model. It assumes a signalled thread takes the lock
next, which the widget and the lesson say real condition variables do not
promise. Its tests compare it with the existing `run` model after every event
of the lesson's example and of 300 generated event orders (queue, blocked
threads and completions), and check that at most one thread holds the lock.
Component tests check that the picture, code line and text move together, that
every step has a line in `buffer.c`, the prediction, and playback. The browser
test drives the buttons and scrubber by keyboard. `pnpm lab` still fails all
nine cases before an attempt. The list for readers without JavaScript now
gives the same steps.

The steps of `pnpm verify` were run separately, on Node 24.23.0 with the GCC,
binutils, aarch64 GCC, strace and Go variables set: zero type errors, warnings
or hints (669 files); formatting and lint passed; 1,219 tests in 162 files
passed and 4 were skipped; 82 pages built and validated; 338 browser tests
passed. No JDK 21 (the setup script could not install one here) or Docker
daemon was available, so their checks were skipped. `pnpm subject:report` has
no flags for the lesson. After this entry was written, `pnpm format:check` and
`pnpm lint` were run again.

The first type check failed on importing `buffer.c?raw` in the component; the
lesson now passes the source in. The widget was captured at 1280 and 390 px in
both themes at several steps. Review moved the lock and `not_empty` labels out
from behind pieces, put the code beside the scene and removed list spacing
from the code. With reduced motion, pieces change place without a transition.

For owner review: whether this look should spread to other steppers, the
2.6-second playback step, and the widget's height on phones (about 1,280 px).
No screen reader was used.

## Merge of main into the step-player branch — 2026-12-24

`docs/VERIFICATION.md` was the only conflict; both sides' entries are kept.
On the merged tree: type check passed (0 errors), lint and format passed,
1,305 unit and lab tests passed with 8 skipped for tools missing here, the
build validated 85 pages, and all browser tests passed.

## Animated scenes: the shared framework — 2026-12-24

Lessons can now show a mechanism as an animated scene. A scene is plain data
that a lab computes from its tested model at build time; one island draws and
plays it, and the static page lists every step for readers without
JavaScript. ADR 0011 records the decision (Proposed) and
`docs/playbooks/add-scene.md` the way to add one. There is no new dependency.

`sceneProblems` checks each scene in its lab's test: unique ids, cells that
exist, links to things on screen, short text that changes with every step, and
questions with one listed answer. Component tests cover the controls,
playback, predictions and the reduced-motion path. A new browser test drives
every scene of every lesson by keyboard, on desktop and mobile. The existing
widget tests waited for "the" island on a page; they now wait for the island
that holds the widget under test, because a page can hold several.

The steps of `pnpm verify` were run separately on the tree that also held the
22 Computer Architecture & Execution lessons and the five of the first
Operating Systems chapter recorded below, with the GCC, binutils, aarch64 GCC,
strace and Go variables set: zero type errors, warnings or hints; lint and
formatting passed; 1,369 unit and lab tests in 202 files passed and 8 were
skipped for tools missing here (JDK 21, Docker); 85 pages built and
validated; 398 browser tests passed. The lessons were then committed one by
one; the single commits were not verified on their own.

The first browser run had 38 failures. Most were the island waits above; two
scenes repeated a step's text, which a screen reader would not announce, and
`sceneProblems` now rejects that.

For owner review: ADR 0011, the 2.8-second playback step, and the look. No
screen reader was used.

## Program execution: Follow the changing state: animated scene — 2026-12-24

Three instructions pass the datapath stage by stage. It replaces the datapath stepper.
The scene is computed from the lesson’s tested model, and a lab test checks the result against it. Captured at 1,280 and 390 px, in light and dark, and reviewed. The checks are in the “Animated scenes: the shared framework” entry above.

## Architecture and performance: Explain where the time goes: animated scene — 2026-12-24

The serial part of a job stays while the parallel part shrinks with more cores.
The scene is computed from the lesson’s tested model, and a lab test checks the result against it. Captured at 1,280 and 390 px, in light and dark, and reviewed. The checks are in the “Animated scenes: the shared framework” entry above.

## Binary representation: Give bits a meaning: animated scene — 2026-12-24

One addition is worked out column by column and read as unsigned and signed.
The scene is computed from the lesson’s tested model, and a lab test checks the result against it. Captured at 1,280 and 390 px, in light and dark, and reviewed. The checks are in the “Animated scenes: the shared framework” entry above.

## Floating point: Trade exactness for range: animated scene — 2026-12-24

The same five values are added in two orders. It replaces the summation figure.
The scene is computed from the lesson’s tested model, and a lab test checks the result against it. Captured at 1,280 and 390 px, in light and dark, and reviewed. The checks are in the “Animated scenes: the shared framework” entry above.

## Text encodings and layout: Put multi-byte data in bytes: animated scene — 2026-12-24

Four bytes are stored and read in both byte orders. It replaces the byte-order figure.
The scene is computed from the lesson’s tested model, and a lab test checks the result against it. Captured at 1,280 and 390 px, in light and dark, and reviewed. The checks are in the “Animated scenes: the shared framework” entry above.

## CPU instructions: Connect bits, operands, and registers: animated scene — 2026-12-24

Shifts and masks pack fields into a word and take them out.
The scene is computed from the lesson’s tested model, and a lab test checks the result against it. Captured at 1,280 and 390 px, in light and dark, and reviewed. The checks are in the “Animated scenes: the shared framework” entry above.

## Reading assembly: Follow branches, loops and calls: animated scene — 2026-12-24

The committed `-O2` loop runs beside its listing. The assembly explorer stays.
The scene is computed from the lesson’s tested model, and a lab test checks the result against it. Captured at 1,280 and 390 px, in light and dark, and reviewed. The checks are in the “Animated scenes: the shared framework” entry above.

## Call frames: Follow the stack pointer through a call: animated scene — 2026-12-24

Frames are pushed and popped at the committed stack offsets. It replaces the depth figure.
The scene is computed from the lesson’s tested model, and a lab test checks the result against it. Captured at 1,280 and 390 px, in light and dark, and reviewed. The checks are in the “Animated scenes: the shared framework” entry above.

## Compilation: Connect source code to a running program: animated scene — 2026-12-24

The linker fills in one call address from the committed listings. It replaces the relocation figure.
The scene is computed from the lesson’s tested model, and a lab test checks the result against it. Captured at 1,280 and 390 px, in light and dark, and reviewed. The checks are in the “Animated scenes: the shared framework” entry above.

## Stack and heap: Separate calls from lifetimes: animated scene — 2026-12-24

A buffer outlives the call that made it, and a stack address does not. It replaces the call-stack stepper.
The scene is computed from the lesson’s tested model, and a lab test checks the result against it. Captured at 1,280 and 390 px, in light and dark, and reviewed. The checks are in the “Animated scenes: the shared framework” entry above.

## Memory hierarchy: Follow the missing cache line: animated scenes — 2026-12-24

Two scenes: reads through a small cache, and one matrix walked by row and by column. They replace two figures.
The scenes are computed from the lesson’s tested model, and a lab test checks the result against it. Captured at 1,280 and 390 px, in light and dark, and reviewed. The checks are in the “Animated scenes: the shared framework” entry above.

## Cache organization: Decide where each line can live: animated scenes — 2026-12-24

Two scenes: the same reads in three organizations, and where a store goes under write-through and write-back.
The scenes are computed from the lesson’s tested model, and a lab test checks the result against it. Captured at 1,280 and 390 px, in light and dark, and reviewed. The checks are in the “Animated scenes: the shared framework” entry above.

## Access time: Price a load through caches and translation: animated scene — 2026-12-24

Page numbers enter and leave a small TLB. It replaces the passes figure; `accessTime.ts` gained `traceTlbSlots`, which its tests compare with the existing count.
The scene is computed from the lesson’s tested model, and a lab test checks the result against it. Captured at 1,280 and 390 px, in light and dark, and reviewed. The checks are in the “Animated scenes: the shared framework” entry above.

## DRAM, SSDs and disks: Price an access at every level: animated scenes — 2026-12-24

Two scenes: one bank and its open row, and a flash block that must be copied before it is erased. They replace two figures. One sentence was added on the path from controller to bank.
The scenes are computed from the lesson’s tested model, and a lab test checks the result against it. Captured at 1,280 and 390 px, in light and dark, and reviewed. The checks are in the “Animated scenes: the shared framework” entry above.

## Pipelining: Overlap instructions until a hazard stops you: animated scene — 2026-12-24

Instructions share the five stages, with a bubble and a flush. The pipeline stepper stays.
The scene is computed from the lesson’s tested model, and a lab test checks the result against it. Captured at 1,280 and 390 px, in light and dark, and reviewed. The checks are in the “Animated scenes: the shared framework” entry above.

## Branch prediction and speculation: Guess, run ahead, roll back: animated scenes — 2026-12-24

Three scenes: a two-bit counter learns a loop, work continues past a cache miss, and a discarded read leaves a line in the cache. The last is conceptual and says so; it replaces the Spectre figure.
The scenes are computed from the lesson’s tested model, and a lab test checks the result against it. Captured at 1,280 and 390 px, in light and dark, and reviewed. The checks are in the “Animated scenes: the shared framework” entry above.

## SIMD: Do the same operation on many values at once: animated scenes — 2026-12-24

Two scenes: four additions in one instruction, and a sum that changes when its order does. They replace two figures.
The scenes are computed from the lesson’s tested model, and a lab test checks the result against it. Captured at 1,280 and 390 px, in light and dark, and reviewed. The checks are in the “Animated scenes: the shared framework” entry above.

## Multicore: Coherence, memory ordering and atomics: animated scenes — 2026-12-24

Three scenes: a lost increment, a line that moves between two cores, and a flag seen before its data. They replace the lost-update figure; the MESI stepper stays.
The scenes are computed from the lesson’s tested model, and a lab test checks the result against it. Captured at 1,280 and 390 px, in light and dark, and reviewed. The checks are in the “Animated scenes: the shared framework” entry above.

## Hardware and software: Cross the boundary deliberately: animated scene — 2026-12-24

A system call, a fault and an interrupt enter the kernel and return.
The scene is computed from the lesson’s tested model, and a lab test checks the result against it. Captured at 1,280 and 390 px, in light and dark, and reviewed. The checks are in the “Animated scenes: the shared framework” entry above.

## I/O mechanisms: Follow a request to completion: animated scene — 2026-12-24

Ownership of a buffer passes between CPU and device. The DMA stepper stays.
The scene is computed from the lesson’s tested model, and a lab test checks the result against it. Captured at 1,280 and 390 px, in light and dark, and reviewed. The checks are in the “Animated scenes: the shared framework” entry above.

## Polling, interrupts and DMA: Separate moving the bytes from noticing them: animated scenes — 2026-12-24

Two scenes: who carries the bytes under each scheme, and one interrupt for many completions. They replace the timeline.
The scenes are computed from the lesson’s tested model, and a lab test checks the result against it. Captured at 1,280 and 390 px, in light and dark, and reviewed. The checks are in the “Animated scenes: the shared framework” entry above.

## Measuring performance: Benchmarks and hardware counters: animated scene — 2026-12-24

Recorded timings are sorted into median and tail.
The scene is computed from the lesson’s tested model, and a lab test checks the result against it. Captured at 1,280 and 390 px, in light and dark, and reviewed. The checks are in the “Animated scenes: the shared framework” entry above.

## System calls: The kernel's front door: animated scene — 2026-12-24

`getpid` goes through the kernel’s table and `clock_gettime` does not. The call numbers come from the committed header listing. It replaces the path figure.
The scene is computed from the lesson’s tested model, and a lab test checks the result against it. Captured at 1,280 and 390 px, in light and dark, and reviewed. The checks are in the “Animated scenes: the shared framework” entry above.

## Processes: fork, exec and wait: animated scene — 2026-12-24

The launcher forks, execs, waits and leaves an orphan. It replaces the fork stepper.
The scene is computed from the lesson’s tested model, and a lab test checks the result against it. Captured at 1,280 and 390 px, in light and dark, and reviewed. The checks are in the “Animated scenes: the shared framework” entry above.

## Threads: What they share and what they don't: animated scene — 2026-12-24

A thread shares memory and open files; a forked child gets copies. The values are those `share.c` recorded.
The scene is computed from the lesson’s tested model, and a lab test checks the result against it. Captured at 1,280 and 390 px, in light and dark, and reviewed. The checks are in the “Animated scenes: the shared framework” entry above.

## Scheduling: Sharing a CPU fairly: animated scene — 2026-12-24

Virtual runtime is shown as a race in which the last task runs next. The scheduler stepper stays.
The scene is computed from the lesson’s tested model, and a lab test checks the result against it. Captured at 1,280 and 390 px, in light and dark, and reviewed. The checks are in the “Animated scenes: the shared framework” entry above.

## Context switches: What switching costs: animated scene — 2026-12-24

Two tasks on one CPU pass a byte back and forth, with two switches. It replaces the round-trip figure.
The scene is computed from the lesson’s tested model, and a lab test checks the result against it. Captured at 1,280 and 390 px, in light and dark, and reviewed. The checks are in the “Animated scenes: the shared framework” entry above.

## Animated scenes: memory and concurrency chapters — 2026-12-24

The checks for the nine lessons below, run once on all of them together before they were committed one by one:

- `pnpm check`: 0 errors, 0 warnings. `pnpm lint` and `pnpm format:check`: pass.
- `pnpm vitest run`: 208 files, 1,378 passed, 8 skipped.
- `pnpm build`: 85 static pages validated.
- `pnpm exec playwright test`: 410 passed in 3.0 minutes, desktop and mobile. The keyboard test steps through every scene.

Not checked: a screen reader, and each commit on its own.

## Page tables: Translating an address: animated scene — 2026-12-24

An address is walked through four tables. It replaces the page-walk stepper.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: memory and concurrency chapters” entry above.

## Page faults, copy-on-write and overcommit: animated scene — 2026-12-24

First use, fork, copy-on-write and a mapped file, fault by fault. It replaces the copy-on-write figure.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: memory and concurrency chapters” entry above.

## Resident memory and the page cache: animated scene — 2026-12-24

Shared and private pages under RSS and PSS. It replaces the shared-pages figure.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: memory and concurrency chapters” entry above.

## Allocators: Why freed memory stays: animated scene — 2026-12-24

A heap is split, freed and merged. It replaces the allocator stepper. The text said ten calls where the model makes eleven; corrected.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: memory and concurrency chapters” entry above.

## Race conditions and critical sections: animated scene — 2026-12-24

One bad schedule of the booking program, and the same with a lock. The interleaving explorer stays.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: memory and concurrency chapters” entry above.

## Mutexes, futexes and contention: animated scene — 2026-12-24

Three threads take, wait for and hand over a lock.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: memory and concurrency chapters” entry above.

## Condition variables and bounded queues: animated scenes — 2026-12-24

Two scenes: a bounded queue beside its code, and a wakeup that finds the queue empty. They replace the queue player, the queue stepper and the wakeup figure.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: memory and concurrency chapters” entry above.

## Semaphores and reader–writer locks: animated scenes — 2026-12-24

Two scenes: a pool of permits, and readers beside a writer. They replace the pool figure.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: memory and concurrency chapters” entry above.

## Deadlock and lock ordering: animated scene — 2026-12-24

Two transfers block each other, then take their locks in one order. The figure of the wait-for graph now shows only the four workers.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: memory and concurrency chapters” entry above.

## Animated scenes: I/O, event loop, container and diagnosis chapters — 2026-12-24

The checks for the fourteen lessons below, run once on all of them together before they were committed one by one:

- `pnpm check`: 0 errors, 0 warnings. `pnpm lint` and `pnpm format:check`: pass.
- `pnpm vitest run`: 222 files, 1,394 passed, 8 skipped.
- `pnpm build`: 85 static pages validated.
- `pnpm exec playwright test`: 438 passed in 2.9 minutes, desktop and mobile. The keyboard test steps through every scene.

Not checked: a screen reader, and each commit on its own.

## File descriptors and the open-file table: animated scene — 2026-12-24

Two processes, their descriptor tables and one shared open file. It replaces the table figure.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: I/O, event loop, container and diagnosis chapters” entry above.

## Blocking, non-blocking and readiness with epoll: animated scene — 2026-12-24

A ready list under level and edge triggering. The tick figure now always shows both.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: I/O, event loop, container and diagnosis chapters” entry above.

## Completion-based I/O with io_uring: animated scene — 2026-12-24

Requests and results travel through two rings.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: I/O, event loop, container and diagnosis chapters” entry above.

## Durability: What fsync promises: animated scene — 2026-12-24

A save that survives a crash, step by step, with what a crash leaves behind.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: I/O, event loop, container and diagnosis chapters” entry above.

## The libuv event loop and its thread pool: animated scene — 2026-12-24

Callbacks move through the phases of the loop.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: I/O, event loop, container and diagnosis chapters” entry above.

## Microtasks, promises and nextTick: animated scene — 2026-12-24

The two queues drain beside the example program. It replaces the queue snapshots.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: I/O, event loop, container and diagnosis chapters” entry above.

## Blocking the loop and V8's garbage collector: animated scene — 2026-12-24

A delay monitor on an idle loop, a blocked loop, and beside a worker. The text said a timer was due at 110 ms; it is 100. Corrected.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: I/O, event loop, container and diagnosis chapters” entry above.

## Signals, pipes and graceful shutdown: animated scene — 2026-12-24

A signal is sent, blocked, delivered and handled.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: I/O, event loop, container and diagnosis chapters” entry above.

## Namespaces: What a container sees: animated scene — 2026-12-24

One process seen from two PID namespaces. The figure now always shows the numbers.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: I/O, event loop, container and diagnosis chapters” entry above.

## cgroups: CPU quotas and throttling: animated scene — 2026-12-24

A quota is spent and refilled, for one thread and for four. Text corrected: the group averages one CPU over the first period, not over the run.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: I/O, event loop, container and diagnosis chapters” entry above.

## Memory limits and OOM kills: animated scene — 2026-12-24

Page cache is dropped, the group is slowed, then killed. The figure shows the whole run.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: I/O, event loop, container and diagnosis chapters” entry above.

## The USE method on one host: animated scene — 2026-12-24

Averages are opened into intervals, then errors. Bars have one cube for each full 20%.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: I/O, event loop, container and diagnosis chapters” entry above.

## Diagnosing a stuck process: animated scene — 2026-12-24

Five silent threads are sorted by what they wait for.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: I/O, event loop, container and diagnosis chapters” entry above.

## CPU profiles and flame graphs: animated scene — 2026-12-24

Ten invented samples are merged into a graph by the tested model.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: I/O, event loop, container and diagnosis chapters” entry above.

## Animated scenes: runtimes, JVM and Go chapters — 2026-12-24

The checks for the ten lessons below, run once on all of them together before they were committed one by one:

- `pnpm check`: 0 errors, 0 warnings. `pnpm lint` and `pnpm format:check`: pass.
- `pnpm vitest run`: 232 files, 1,411 passed, 8 skipped.
- `pnpm build`: 85 static pages validated.
- `pnpm exec playwright test`: 454 passed in 2.9 minutes, desktop and mobile. The keyboard test steps through every scene.

Not checked: a screen reader, and each commit on its own.

## Concurrency models: Event loop, threads, M:N: animated scene — 2026-12-24

Three requests on an event loop, a blocked loop, two threads and goroutines. The lesson’s own eight requests stay as the prediction afterwards.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: runtimes, JVM and Go chapters” entry above.

## Garbage collection designs: animated scene — 2026-12-24

Objects move from white to grey to black while the program moves a pointer, with and without the write barrier. It replaces the marking stepper.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: runtimes, JVM and Go chapters” entry above.

## Bytecode, interpretation and JIT tiers: animated scenes — 2026-12-24

Two scenes. One runs a turn of the loop in the recorded `javap` listing on an operand stack; its small interpreter is tested against `Hot.java`’s arithmetic. The other warms a method up through the tiers, with invented thresholds.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: runtimes, JVM and Go chapters” entry above.

## Heap generations and the G1 collector: animated scene — 2026-12-24

The example log replayed on a heap of regions. The log gives the totals and pauses; the split into eden, survivor and old regions is invented, and the scene says so.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: runtimes, JVM and Go chapters” entry above.

## Low-latency collection with ZGC: animated scene — 2026-12-24

Two collections of the example log on a time line, with their pauses.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: runtimes, JVM and Go chapters” entry above.

## Platform threads, virtual threads and thread dumps: animated scene — 2026-12-24

Four virtual threads on two carriers, unmounting and pinned. The scene replays the steps itself; its test compares finish and pinned times with the tested model.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: runtimes, JVM and Go chapters” entry above.

## Goroutines and the G-M-P scheduler: animated scenes — 2026-12-24

Two scenes: work stealing, which replaces the G-M-P stepper, and a P handed on during a system call. The second is a drawing of the rule, not a model or a measurement.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: runtimes, JVM and Go chapters” entry above.

## Go's garbage collector, GOGC and GOMEMLIMIT: animated scene — 2026-12-24

The heap grows to its target and is swept, for two GOGC values and a memory limit.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: runtimes, JVM and Go chapters” entry above.

## Channels, the memory model and data races: animated scene — 2026-12-24

Happens-before arrows for the memory model’s example and its swapped version.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: runtimes, JVM and Go chapters” entry above.

## Choosing a runtime and sizing pools: animated scene — 2026-12-24

One load, and the threads or processes each runtime needs, with a fast and a slow database.
Computed from the lesson’s tested model, with a lab test that checks the scene against it. Every step was captured at 1,280 px in light, two at 390 px in dark, and reviewed. The checks are in the “Animated scenes: runtimes, JVM and Go chapters” entry above.

## Subject report: scenes — 2026-12-24

`pnpm subject:report` now treats an animated scene after a prediction as its gate, and no longer lists the shared player as a figure without a tested model when the lesson passes it one. Its unit tests cover the first; the checks are in the entry “Animated scenes: runtimes, JVM and Go chapters”.

- Computer Architecture & Execution: 22 lessons, all with a scene (31 in all). Three prediction warnings remain; read by hand, none gives an answer away.
- Operating Systems & Runtime Internals: 38 lessons, all with a scene (42 in all). No warnings.

`pnpm shots` was not run; every scene was captured and reviewed with a separate script instead.

## Animated scenes: Data Structures & Algorithms — 2026-12-25

The checks for the six lessons below, run on all of them together before they were committed one by one:

- `pnpm check`: 0 errors, 0 warnings. `pnpm lint` and `pnpm format:check`: pass.
- `pnpm vitest run`: 238 files, 1,424 passed, 8 skipped.
- `pnpm build`: 85 static pages validated.
- `pnpm exec playwright test`: 466 passed in 3.1 minutes, desktop and mobile. A first run failed three tests on the arrays page, in both sizes: two expected a single island there, and the no-JavaScript test looked for the replaced step list. They now find the explorer’s own island and the scene’s step list.
- `pnpm subject:report dsa`: no warnings.

Not checked: a screen reader, and each commit on its own. `pnpm shots` was not run; every scene was captured with a separate script.

## Arrays: Think in indices: animated scenes — 2026-12-25

Two scenes: the insertion with growth and the removal, and doubling beside growing by one cell. The first replaces the written step list; the explorer and both figures stay.
Computed from the lesson’s tested model, with a lab test that checks the scenes against it. Every step was captured at 1,280 px in light, two per scene at 390 px in dark, and reviewed. The checks are in the “Animated scenes: Data Structures & Algorithms” entry above.

## Hash Maps: Find by meaning: animated scenes — 2026-12-25

Two scenes: adding four words and looking two up, and doubling the table. They replace the bucket figures. Later the buckets were drawn apart, because long words on neighbours overlapped; both scenes were captured again.
Computed from the lesson’s tested model, with a lab test that checks the scenes against it. Every step was captured at 1,280 px in light, two per scene at 390 px in dark, and reviewed. The checks are in the “Animated scenes: Data Structures & Algorithms” entry above.

## Linked lists: Relink instead of shift: animated scenes — 2026-12-25

Two scenes: inserting and removing by relinking, and unlinking a held node from a singly linked list and a ring. They replace the node and ring figures; the cost comparison stays.
Computed from the lesson’s tested model, with a lab test that checks the scenes against it. Every step was captured at 1,280 px in light, two per scene at 390 px in dark, and reviewed. The checks are in the “Animated scenes: Data Structures & Algorithms” entry above.

## Queues: Serve in arrival order: animated scenes — 2026-12-25

Two scenes: once around the ring, and growing a wrapped ring the wrong way and the right way. They replace the ring figures; the shifting table stays.
Computed from the lesson’s tested model, with a lab test that checks the scenes against it. Every step was captured at 1,280 px in light, two per scene at 390 px in dark, and reviewed. The checks are in the “Animated scenes: Data Structures & Algorithms” entry above.

## Stacks: Work from the top: animated scenes — 2026-12-25

Three scenes: pushes, a pop and growth; two shrink rules side by side; and the bracket checker on both strings. They replace the buffer and bracket figures; the table of copies stays.
Computed from the lesson’s tested model, with a lab test that checks the scenes against it. Every step was captured at 1,280 px in light, two per scene at 390 px in dark, and reviewed. The checks are in the “Animated scenes: Data Structures & Algorithms” entry above.

## Two pointers: Walk in from both ends: animated scenes — 2026-12-25

Two scenes: the scan, also on unsorted values, and the pairs each move rules out. They replace the trace and the pair grid.
Computed from the lesson’s tested model, with a lab test that checks the scenes against it. Every step was captured at 1,280 px in light, two per scene at 390 px in dark, and reviewed. The checks are in the “Animated scenes: Data Structures & Algorithms” entry above.

## Animated scenes: trees and graphs in the player — 2026-12-25

Scenes can now draw lines on a platform’s floor (`edges`, optionally with arrowheads) and place blocks in screen directions (`place`). Link arrowheads keep their size.

The checks below ran on this change and the eight lessons after it together, before they were committed one by one:

- `pnpm check`: 0 errors, 0 warnings, 1 hint (in `latency-and-bandwidth/server.mjs`). `pnpm lint` and `pnpm format:check`: pass.
- `pnpm vitest run`: 263 files, 1,663 passed, 4 skipped. A type annotation and an unused import were then fixed; the DSA labs and the player’s tests were run again (300 passed), and the built site was byte-identical.
- `pnpm build`: 94 static pages validated.
- `pnpm exec playwright test`: 514 passed in 3.6 minutes, desktop and mobile.
- `pnpm subject:report` for both subjects: no warnings.

The merge of `main` before them (`b9bcc0b`) passed the same checks: 1,613 unit and lab tests with 4 skipped, 498 browser tests, 94 pages.

Not checked: a screen reader, and each commit on its own. `pnpm shots` was not run; every scene was captured with a separate script.

## Layers and encapsulation: animated scenes — 2026-12-25

Two scenes: a request wrapped, carried across a router and unwrapped, and path MTU discovery through a tunnel. The second replaces the prose that described it; all figures stay. New recording `router.json` (`router.sh`, network namespaces in the cloud container): the same SYN on both sides of a router, 74 bytes each, differing only in the Ethernet addresses, TTL (64, then 63) and IP checksum. The 100-byte request and the 80-byte tunnel are stated assumptions.
Computed from the lesson’s tested model and recordings, with a lab test that checks the scenes against it. Every step was captured at 1,280 px in light, two per scene at 390 px in dark, and reviewed. The checks are in the “Animated scenes: trees and graphs in the player” entry above.

## Ethernet and switches: animated scenes — 2026-12-25

Three scenes: a switch learning, a host that moves, and a broadcast storm. They replace both `SwitchTrace` tables; the other figures stay.
Computed from the lesson’s tested model, with a lab test that checks the scenes against it. Every step was captured at 1,280 px in light, two per scene at 390 px in light, and reviewed. The checks are in the “Animated scenes: trees and graphs in the player” entry above.

## Address resolution: animated scenes — 2026-12-25

Two scenes: ARP with its cache, and broadcast beside a solicited-node group. The first replaces `CacheTrace`; the other figures stay. The four IPv6 hosts are made up, and the group scene assumes network cards that filter exactly.
Computed from the lesson’s tested model, with a lab test that checks the scenes against it. Every step was captured at 1,280 px in light, two per scene at 390 px in dark, and reviewed. The checks are in the “Animated scenes: trees and graphs in the player” entry above.

## Latency and bandwidth: animated scenes — 2026-12-25

Two scenes: where a request’s 921.2 ms go, and a window filling a path. They replace the prose that listed the same steps; all figures stay.
Computed from the lesson’s tested model, with a lab test that checks the scenes against it. Every step was captured at 1,280 px in light, two per scene at 390 px in light, and reviewed. The checks are in the “Animated scenes: trees and graphs in the player” entry above.

## Binary trees: animated scenes — 2026-12-25

Two scenes: one walk that records all three depth-first orders, and level order with a queue. They replace `TraversalOrders` and `LevelQueue`; the other figures stay.
Computed from the lesson’s tested model, with a lab test that checks the scenes against it. Every step was captured at 1,280 px in light, two per scene at 390 px in dark, and reviewed. The checks are in the “Animated scenes: trees and graphs in the player” entry above.

## Binary search trees: animated scenes — 2026-12-25

Two scenes: a hit, a miss and an insertion on one path, and the same keys in two orders. They replace `BstSearch` and `BstShapes`; the other figures stay.
Computed from the lesson’s tested model, with a lab test that checks the scenes against it. Every step was captured at 1,280 px in light, two per scene at 390 px in light, and reviewed. The checks are in the “Animated scenes: trees and graphs in the player” entry above.

## Breadth-first search: animated scenes — 2026-12-25

Three scenes: the search and the path back, two starting points, and marking too late. They replace `BfsTrace`; the other figures stay.
Computed from the lesson’s tested model, with a lab test that checks the scenes against it. Every step was captured at 1,280 px in light, two per scene at 390 px in dark, and reviewed. The checks are in the “Animated scenes: trees and graphs in the player” entry above.

## Depth-first search: animated scenes — 2026-12-25

Two scenes: the full search with its stack and finish order, then reversed, and the edge that closes a cycle. They replace `DfsTrace`; the other figures stay.
Computed from the lesson’s tested model, with a lab test that checks the scenes against it. Every step was captured at 1,280 px in light, two per scene at 390 px in light, and reviewed. The checks are in the “Animated scenes: trees and graphs in the player” entry above.

## Merge of Networking Chapter 2 into the animated scenes branch — 2026-12-25

`docs/VERIFICATION.md` was the only conflict; both sides' entries are kept.
On the merged tree: `pnpm check` 0 errors, warnings or hints; `pnpm lint` and
`pnpm format:check` pass; `pnpm vitest run` 269 files, 1,746 passed and 4
skipped; `pnpm build` 97 pages validated; `pnpm exec playwright test` 526
passed, desktop and mobile. Chapter 2's lessons have no scenes yet.

## IP addressing: animated scenes — 2026-12-25

Three scenes: the mask applied bit by bit, two hosts with different prefix lengths, and a /24 halved until 50 hosts no longer fit. They replace `LinkOrRouter`, two answers and part of the pitfall’s prose. The component file stays, unused, until the owner decides.
Computed from the lesson’s tested model, with a lab test that checks the scenes. Every step was captured at 1,280 px and two per scene at 390 px, and reviewed.

On the tree with all three Chapter 2 lessons: `pnpm check` 0 errors, warnings or hints; `pnpm lint` and `pnpm format:check` pass; `pnpm build` 97 pages validated; `pnpm exec playwright test` 532 passed, desktop and mobile; `pnpm vitest run` 272 files, 1,767 passed and 4 skipped; `pnpm subject:report computer-networking` no flags. Not run: `pnpm shots`, a screen reader.

## Longest-prefix routing: animated scenes — 2026-12-25

Four scenes: the longest match before and after the VPN, metric against prefix length, one packet hop by hop, and short TTLs with a loop. The tests hold the choices and the reports against the recording. They replace `RouteChoices`, `HopByHop` and `ProbeReports`, whose files stay, unused, until the owner decides.
Computed from the lesson’s tested model, with a lab test that checks the scenes. Every step was captured at 1,280 px and two per scene at 390 px, and reviewed.

The checks are in the “IP addressing: animated scenes” entry above.

## Connection tracking: animated scenes — 2026-12-25

Three scenes: six packets at the router, the recorded idle connection, and keepalives against the router’s timer. The tests check the idle scene against the recording. They replace `FlowStory` and `IdleUpdate`, whose files stay, unused, until the owner decides.
Computed from the lesson’s tested model, with a lab test that checks the scenes. Every step was captured at 1,280 px and two per scene at 390 px, and reviewed.

The checks are in the “IP addressing: animated scenes” entry above.

## Merge Networking Chapters 3 and 4 into the animated scenes — 2026-12-27

This brings in `main` and pull requests 46 and 51, so that the open pull
requests merge in order without conflicts. Besides this file, four conflicted.
The network registry keeps both sides' recordings. `explorer.css` keeps the TCP
connection explorer's styles, without the steppers that scenes replaced.
"Latency and bandwidth" and "NAT and stateful firewalls" keep their scenes and
gain the links to the TCP lessons. The lessons of Chapters 3 and 4 have no
scenes yet.

Each step of `pnpm verify` was run: zero type errors in 1,091 files; formatting
and lint passed; 104 pages built and validated; 562 browser tests passed; 1,915
unit and lab tests passed and 17 were skipped, with the network tools unset.
With them set, 44 of the native runner's 45 tests passed. The failures are the
ones in the previous merge's entry, in the same files, and come from this
machine. No recording was changed and no screenshots were reviewed.

## Merge the secure connections chapter into the animated scenes — 2026-12-28

This brings in `main` after pull requests 46 and 51, with the TLS handshake and
certificate validation lessons. Only this file conflicted, and both sides'
records are kept. Those two lessons have no scenes yet. The latency lesson's
corrected sentence on resumed TLS sessions agrees with its scenes.

Each step of `pnpm verify` was run: zero type errors in 1,114 files; formatting
and lint passed; 106 pages built and validated; 570 browser tests passed; 1,957
unit and lab tests passed and 18 were skipped, with the network tools unset.
With them set, 44 of the native runner's 45 tests passed. The failures are the
same as in the previous merge, in the same files, and come from this machine.
No recording was changed and no screenshots were reviewed.

## share.c: wait for the joined thread to leave the count — 2026-12-27

**Scope:** `threads/share.c` read `Threads` once, right after `pthread_join`,
and a gate run on 2026-12-25 found `share-output.txt` changed. The program now
reads the count until it is 1, every millisecond for up to 5,000 tries, and
exits with status 2 and a message if it never is. The printed text and the
recorded artifact are unchanged; the lesson shows the new source.

**Evidence:** `pthread_join` can return before the exiting thread leaves the
count. In a separate probe on an idle machine, 294 of 50,000 joins still
counted the thread, 38 of them with its `/proc/self/task` entry still present,
and the longest wait was 0.17 ms. Built with GCC 15.2 and run beside two busy
loops on four CPUs, the old program differed in 4 of 5,242 runs and the new one
in 0 of 11,813. Built with the machine's own GCC, the old program differed in 5
of 5,424 runs under the same load (the captured output differs only in its last
line, `after T exits: Threads 2`) and in 4 of 3,000 idle runs, so load is not
required; beside four and 16 busy loops no run differed. A copy that waits for a
count never reached exits with status 2 after 5.6 seconds.

**Command and results:** the steps of `pnpm verify`, run separately with every
tool variable set, the machine's own OpenJDK 21.0.13.1 and a local Docker
daemon: zero type errors, warnings or hints (834 files); formatting and lint
passed; 1,575 tests in 190 files passed; 97 pages built and validated; 394
browser tests passed. `pnpm format:check` and `pnpm lint` were run again after
this entry.

**First-run failures:** the first `pnpm test` failed in the operating-systems
registry, in code this change does not touch: a `go-gc/alloc.go` trace line
ended after `gc `, which its parser rejects. The registry alone and a full
rerun of `pnpm test` passed. The likely cause, not confirmed, is the program
exiting while the Go runtime prints its last cycle; 70 direct runs did not
repeat it. It is left for a separate change.

**Limits:** the kernel here has no netem, so scripts that need it were skipped.

## Merge `main` into the share.c fix — 2026-12-28

`main` was merged after pull requests 46, 51 and 48. Only this file conflicted,
and both sides' records are kept. Each step of `pnpm verify` was run: zero type
errors in 1,114 files; formatting and lint passed; 106 pages built and
validated; 570 browser tests passed; 1,957 unit and lab tests passed and 18
were skipped, with the network tools unset. With them set, 44 of the native
runner's 45 tests passed. `threads/share-output.txt` matched its recording. The
failures are the same as in the previous merge's entry and come from this
machine. No recording was changed.

## go-gc: the last trace line is no longer cut short — 2026-12-28

`pnpm test` failed once on 2026-12-27 with `unexpected gctrace line: gc `.
`alloc.go` read its cycle count while a last cycle was still marking. That
cycle ended afterwards, and main returned while the runtime was writing its
trace line, which takes many small writes. The program now lets a running
cycle finish, by changing `GOMAXPROCS`, which waits for it and starts none,
and then turns the collector off before reading the count. The parser still
rejects malformed lines, and now also a count that differs from the number of
lines.

Evidence, with go1.26.8 in the cloud container (4 vCPUs): the old program did
not fail in 190 plain runs, 87 idle and 103 beside six busy loops. It did when
its stopping point varied across a cycle and strace held each write to standard
output for 0.1 to 1 ms, as a busy machine might: 9 of 681 runs ended in a cut
line, one of them exactly `gc `, each numbered one above the program's count
with exit status 0. One more run had a whole line that the count missed. The
new program had neither in 344 such runs, nor in 257 plain runs under the three
settings, 93 idle and 164 beside six busy loops. The runtime's source
(`mgc.go`, `mgcpacer.go`, `debug.go`) agrees. A first fix that only turned the
collector off was dropped: it made the running cycle print a goal of
8532210231536 MB.

No recording was changed. The allocation loop is the same, the committed files
hold as many lines as counted cycles (24, 12 and 30), and the new program's
idle runs gave 23–24, 12 and 30–31 cycles against the old one's 23–24, 12 and
29–32. The recordings came from the earlier version of the program, before
this wait was added.

Each step of `pnpm verify` was run with the toolchain environment, including
Docker and the network tools: zero type errors in 1,114 files; formatting and
lint passed; 1,975 tests passed in 291 files with none skipped; 106 pages built
and validated; 570 browser tests passed. No screenshots were reviewed; the
lesson's only visible change is the longer `alloc.go` listing.

For the owner: waiting through `GOMAXPROCS` relies on the runtime's
implementation, not on documented behavior. If a later Go version changes it,
the parser fails with an error instead of recording a wrong count.

## Merge `main` into the go-gc trace fix — 2026-12-28

`main` was merged after pull request 52. Only this file conflicted, and both
sides' records are kept. Each step of `pnpm verify` was run on the merged tree
with the toolchain environment, including Docker and the network tools: zero
type errors in 1,114 files; formatting and lint passed; 1,975 tests passed in
291 files with none skipped; 106 pages built and validated; 570 browser tests
passed. No recording was changed.

## Scene labels: room for capitals — 2026-12-28

`textWidth` in `src/components/scene/layout.ts` now counts capitals as wider
than small letters. Labels such as `SYN-ACK` had run over the edge of their
pill. It only sets the size of pills and of the picture around them.

Each step of `pnpm verify` was run with the toolchain environment, including
Docker and the network tools, on a snapshot with only this change: zero type
errors in 1,114 files; formatting and lint passed; 1,975 tests passed in 291
files with none skipped; 106 pages built and validated; 570 browser tests
passed. An earlier run on the same day had three failures in the Java lessons:
the JDK that had been unpacked for it was incomplete (`lib/jvm.cfg`). From then
on, `ANVAYA_JAVA_HOME` points at this machine's own OpenJDK 21.0.13.1.

## Scene for TCP connections — 2026-12-28

`tcp-connections` got an animated scene. It replaces two static ladders, the
life of a connection and the lost final acknowledgement, and the prose that
only described them.

The scene takes its segments and states from the lesson's tested model, and
`scene.test.ts` checks that. The scene is now the first interactive element on the page.
The keyboard test of the lesson's explorer waited for the first one, so two of
572 browser tests failed in the first run. The test now waits for the element that holds
the explorer; what it checks is unchanged.

Each step of `pnpm verify` was run with the toolchain environment, including
Docker and the network tools, on a snapshot with only this change: zero type
errors in 1,116 files; formatting and lint passed; 1,979 tests passed in 292
files with none skipped; 106 pages built and validated; 572 browser tests
passed.

The scene was captured at 390 and 1280 px in both themes: every step at 390 px in
the light theme, and at least one in each other combination. Labels that ran over their
pills led to the change in the entry above. These captures came from a small
Playwright script instead of `pnpm shots`, because a scene has many states.

## Scene for TCP reliability — 2026-12-28

`tcp-reliability` got an animated scene of two lost segments, one with later
segments behind it and one without. It replaces the static ladder
(`LossLadder.astro`, removed; no other page used it) and the prose around it.

The scene's segments, acknowledgements and times come from the lesson's tested
model, and `scene.test.ts` checks them.

Each step of `pnpm verify` was run with the toolchain environment, including
Docker and the network tools, on a snapshot that adds only this change to the entry
above: zero type errors in 1,117 files; formatting and lint passed; 1,982 tests
passed in 293 files with none skipped; 106 pages built and validated; 574
browser tests passed.

The scene was captured at 390 and 1280 px in both themes: every step at 390 px in
the light theme, and at least one in each other combination.

## Scene for TCP flow control — 2026-12-28

`tcp-flow-control` got an animated scene of a receive buffer that fills, of small
reads that do not open the window again, and of a large read that does. It replaces the static
buffer figure (`ReceiveBuffer.astro`, removed; no other page used it) and the
prose around it.

The scene's windows and buffer contents come from the lesson's tested model, and
`scene.test.ts` checks them.

Same command as the previous entry, on a snapshot that adds only this change to
it: zero type errors in 1,118 files; formatting and lint passed; 1,984 tests
passed in 294 files with none skipped; 106 pages built and validated; 576
browser tests passed.

The scene was captured at 390 and 1280 px in both themes: every step at 390 px in
the light theme, and at least one in each other combination.

## Scene for TCP congestion control — 2026-12-28

`tcp-congestion-control` got an animated scene of a window that doubles in slow start, grows
by one segment per round trip after that, and is cut after a loss. It replaces the prose
that told the same steps. An unused constant left the lab's model.

The scene's windows come from the lesson's tested model, and `scene.test.ts`
checks them.

Same command as the previous entry, on a snapshot that adds only this change to
it: zero type errors in 1,120 files; formatting and lint passed; 1,986 tests
passed in 295 files with none skipped; 106 pages built and validated; 578
browser tests passed.

The scene was captured at 390 and 1280 px in both themes: every step at 390 px in
the light theme, and at least one in each other combination.

## More time for the browser tests in CI — 2026-12-28

The CI job on this branch was cancelled when it reached its limit of 15 minutes. No test had
failed: the browser tests visit every lesson, and on main the job already needed 13.5
minutes. The limit in `quality.yml` is now 30 minutes. Splitting the browser tests
over several jobs would be an alternative.

Same command as the previous entry, on a snapshot that adds only this change to
it: zero type errors in 1,120 files; formatting and lint passed; 1,986 tests
passed in 295 files with none skipped; 106 pages built and validated; 578
browser tests passed.

## Scene for message framing — 2026-12-28

`socket-framing` got an animated scene of three messages that arrive in three reads with other borders. It replaces the figure `FrameSteps`, which showed the same reads and was used only here.

`scene.test.ts` checks the scene's values, which come from the lesson's tested model.

Same command as the previous entry, on a snapshot that adds only this change to it: zero type errors in 1,121 files; formatting and lint passed; 1,988 tests passed in 296 files with none skipped; 106 pages built and validated; 580 browser tests passed.

The scene was captured at 390 and 1280 px in both themes: every step at 390 px in the light theme, and at least one in each other combination.

## Scene for the accept queue — 2026-12-28

`socket-backlog` got an animated scene of five clients, a program that pauses and a queue with three places. It replaces the figure `PauseTimeline`, which showed the same pause and was used only here.

`scene.test.ts` checks the scene's values, which come from the lesson's tested model.

Same command as the previous entry, on a snapshot that adds only this change to it: zero type errors in 1,122 files; formatting and lint passed; 1,992 tests passed in 297 files with none skipped; 106 pages built and validated; 582 browser tests passed.

The scene was captured at 390 and 1280 px in both themes: every step at 390 px in the light theme, and at least one in each other combination.

## Scene for refusing an upload — 2026-12-28

`socket-timeouts` got an animated scene of a server that refuses an upload, first by closing at once and then in stages. It replaces the ladder of calls for the first case.

`scene.test.ts` checks the scene's values, which come from the lesson's tested model.

Same command as the previous entry, on a snapshot that adds only this change to it: zero type errors in 1,124 files; formatting and lint passed; 1,996 tests passed in 298 files with none skipped; 106 pages built and validated; 584 browser tests passed.

The scene was captured at 390 and 1280 px in both themes: every step at 390 px in the light theme, and at least one in each other combination.

## Scene for the TLS handshake — 2026-12-28

`tls-handshake` got an animated scene of a first visit: what is readable on the wire, and what the client knows after each message. It replaces the ladder of the full handshake.

`scene.test.ts` checks the scene's values, which come from the lesson's tested model.

Same command as the previous entry, on a snapshot that adds only this change to it: zero type errors in 1,126 files; formatting and lint passed; 2,000 tests passed in 299 files with none skipped; 106 pages built and validated; 586 browser tests passed.

The scene was captured at 390 and 1280 px in both themes: every step at 390 px in the light theme, and at least one in each other combination.

## Scene for certificate validation — 2026-12-28

`certificate-validation` got an animated scene of a client that builds a path from the shop's certificate to a root, and of the same client without the intermediate. It replaces the figure of the complete chain.

`scene.test.ts` checks the scene's values, which come from the lesson's tested model.

Same command as the previous entry, on a snapshot that adds only this change to it: zero type errors in 1,128 files; formatting and lint passed; 2,003 tests passed in 300 files with none skipped; 106 pages built and validated; 588 browser tests passed.

The scene was captured at 390 and 1280 px in both themes: every step at 390 px in the light theme, and at least one in each other combination.

## Lesson draft: dns-resolution — 2026-12-28

The first lesson of Chapter 6: referrals from the root to the zone, caching by TTL, negative answers, and UDP's essentials. The chapter's title was added to the list in `catalog.spec.ts`.

`dns.txt` records `dig` against three authoritative servers and a resolver of our own in network namespaces. It is compared on every native check, and was the same in 24 of 24 repeats beside busy loops.

The lab's 21 tests cover the model, the messages and the recording. The model agrees with a second implementation in Python on 20,000 random sets of zones and queries. `pnpm lab` fails 8 of 8 cases before an attempt.

RFC 768, 1034, 1035, 2308, 6891, 7766 and 8767, the textbook section and the Java page were opened. For the owner: the sentence on resolvers that keep answers longer than allowed rests on RFC 8767 and general experience.

Same command as the previous entry, on a snapshot that adds only this change to it: zero type errors in 1,143 files; formatting and lint passed; 2,025 tests passed in 303 files with none skipped; 107 pages built and validated; 594 browser tests passed. The checked tree also held the lesson's review, committed on its own after it with only the commit's hash filled in.

Every figure and every scene step was captured at 390 px in the light theme, and figures and several steps at 1280 px and in the dark theme, with Playwright scripts of our own instead of `pnpm shots`. A keyboard and screen-reader pass on a real device was not done.

## Lesson draft: http1 — 2026-12-28

Message borders, methods and their promises, keep-alive, and the order of answers. The page also records a server that answers `425 Too Early` and the client's second request, finding F3 of the Chapter 5 audit.

`http.txt` is compared on every native check. After two races in the lab's own programs were fixed, it was the same in 120 of 120 repeats beside busy loops. The waterfalls are computed, and say so.

The lab's 22 tests cover the parser, the timing and the recording. The parser was compared with Node's own on 40,000 random byte streams. They differ only where the comparison expects it: the lesson's parser refuses a second Host and an empty line before a request, has no fixed list of methods, and reads a whole head before it refuses one. `pnpm lab` fails 8 of 8 cases before an attempt.

RFC 8470, 9110 and 9112, the MDN page and the chapter of _High Performance Browser Networking_ were opened. For the owner: the advice to wait longer before each retry has no source here.

Same command as the previous entry, on a snapshot that adds only this change to it: zero type errors in 1,158 files; formatting and lint passed; 2,048 tests passed in 306 files with none skipped; 108 pages built and validated; 600 browser tests passed. The checked tree also held the lesson's review, committed on its own after it with only the commit's hash filled in.

Every figure and every scene step was captured at 390 px in the light theme, and figures and several steps at 1280 px and in the dark theme, with Playwright scripts of our own instead of `pnpm shots`. A keyboard and screen-reader pass on a real device was not done.

## Lesson draft: http2 — 2026-12-28

Frames and streams, header compression by tables, and head-of-line blocking that moves from HTTP into TCP.

`http2.txt` is compared on every native check. A `date` field that changed it was removed, and it was then the same in 90 of 90 repeats beside busy loops.

The lab's 19 tests send the recorded frames through the model. It agrees with Node's own HTTP/2 client on 12,000 random sequences, about 4,300 of them distinct. Node drops some late frames silently, which the comparison allows for. `pnpm lab` fails 8 of 8 cases before an attempt.

RFC 9113 and 7541, the chapter of _High Performance Browser Networking_ and the MDN page were opened. The effect of loss is computed and not measured, because the kernel here has no netem.

Same command as the previous entry, on a snapshot that adds only this change to it: zero type errors in 1,172 files; formatting and lint passed; 2,067 tests passed in 309 files with none skipped; 109 pages built and validated; 606 browser tests passed. The checked tree also held the lesson's review, committed on its own after it with only the commit's hash filled in.

Every figure and every scene step was captured at 390 px in the light theme, and figures and several steps at 1280 px and in the dark theme, with Playwright scripts of our own instead of `pnpm shots`. A keyboard and screen-reader pass on a real device was not done.

## Lesson draft: quic-http3 — 2026-12-28

Streams without a common order, setup in one round trip, and connection IDs. As the owner had decided, nothing was recorded: the tools here do not speak QUIC, and the page says so.

The lab's 16 tests cover the receiver, the comparison with TCP and the change of address. The receiver agrees with a second implementation in Python on 38,544 distinct random cases. `pnpm lab` fails 8 of 8 cases before an attempt.

RFC 9000, 9001, 9002, 9114, 9204 and 9308 and the MDN page were opened; none has been replaced.

Same command as the previous entry, on a snapshot that adds only this change to it: zero type errors in 1,185 files; formatting and lint passed; 2,083 tests passed in 312 files with none skipped; 110 pages built and validated; 612 browser tests passed. The checked tree also held the lesson's review and the audit of Chapter 6, committed on their own after it with only the commit's hash filled in.

Every figure and every scene step was captured at 390 px in the light theme, and figures and several steps at 1280 px and in the dark theme, with Playwright scripts of our own instead of `pnpm shots`. A keyboard and screen-reader pass on a real device was not done.

## Lesson draft: load-balancing — 2026-12-28

The first lesson of Chapter 7: layers 4 and 7, three ways to choose, and what the backend still learns about the client. The chapter's title was added to the list in `catalog.spec.ts`.

The balancer is a small Node.js program in the lab. `balancer.txt` is compared on every native check, and was the same in 75 of 75 repeats beside busy loops.

The lab's 17 tests compare every recorded choice with the model. The model agrees with a second implementation in Python on 38,721 distinct random cases. One hidden case had a wrong expected value at first; working it by hand showed that the model was right. `pnpm lab` fails 8 of 8 cases before an attempt.

RFC 9110 and 7239, the System Design Primer and the chapter of _A Systems Approach_ were opened. For the owner: what products add to requests rests on experience.

Same command as the previous entry, on a snapshot that adds only this change to it: zero type errors in 1,198 files; formatting and lint passed; 2,100 tests passed in 315 files with none skipped; 111 pages built and validated; 618 browser tests passed. The checked tree also held the lesson's review, committed on its own after it with only the commit's hash filled in.

Every figure and every scene step was captured at 390 px in the light theme, and figures and several steps at 1280 px and in the dark theme, with Playwright scripts of our own instead of `pnpm shots`. A keyboard and screen-reader pass on a real device was not done.

## Lesson draft: health-and-draining — 2026-12-28

Checks with an interval and a threshold, their cost in failed requests, and the order of a clean shutdown.

`deploy.txt` records a deploy that stops at once and one that drains. It is compared on every native check, and was the same in 36 of 36 repeats beside busy loops. The script asks for each check itself, so it has no clock.

The lab's 17 tests check what each deploy lost and kept. The model agrees with a second implementation in Python on 39,460 distinct random cases. `pnpm lab` fails 8 of 8 cases before an attempt.

RFC 9110, 9112 and 9113 and the Node.js page were opened. The behaviour of products is described from experience, for the owner to judge.

Same command as the previous entry, on a snapshot that adds only this change to it: zero type errors in 1,212 files; formatting and lint passed; 2,117 tests passed in 318 files with none skipped; 112 pages built and validated; 624 browser tests passed. The checked tree also held the lesson's review, committed on its own after it with only the commit's hash filled in.

Every figure and every scene step was captured at 390 px in the light theme, and figures and several steps at 1280 px and in the dark theme, with Playwright scripts of our own instead of `pnpm shots`. A keyboard and screen-reader pass on a real device was not done.

## Lesson draft: connection-pools — 2026-12-28

Reuse, the size of a pool, and two idle limits that do not fit together. `relay` from the page on framing returns here, as the outline planned.

`pools.txt` records the race with a capture of the reset. A firewall rule drops the FIN, so that the race happens every time. It is compared on every native check, and was the same in 36 of 36 repeats beside busy loops.

The lab's 19 tests compare every recorded result with the model. The model agrees with a second implementation in Python, which moves packets step by step, on 39,921 distinct random cases. `pnpm lab` fails 8 of 8 cases before an attempt.

RFC 9110 and 9112, the MDN guide and the Node.js page were opened. For the owner: usual limits of products are not cited.

Same command as the previous entry, on a snapshot that adds only this change to it: zero type errors in 1,226 files; formatting and lint passed; 2,136 tests passed in 321 files with none skipped; 113 pages built and validated; 630 browser tests passed. The checked tree also held the lesson's review, committed on its own after it with only the commit's hash filled in.

Every figure and every scene step was captured at 390 px in the light theme, and figures and several steps at 1280 px and in the dark theme, with Playwright scripts of our own instead of `pnpm shots`. A keyboard and screen-reader pass on a real device was not done.

## Lesson draft: http-caching — 2026-12-28

Freshness, validation, keys and `Vary`, and caches in a row.

The cache is a small Node.js program in the lab. `caching.txt` is compared on every native check, and was the same in 30 of 30 repeats beside busy loops. A first recording showed that the cache answered a POST from its store, which was fixed.

The lab's 17 tests compare the recorded hits, 304s and new versions with the model. The model agrees with a second implementation in Python on 39,811 distinct random cases. `pnpm lab` fails 8 of 8 cases before an attempt.

RFC 9111 and 9211, the MDN guide and the page on CDNs were opened. No real browser or CDN was tried.

Same command as the previous entry, on a snapshot that adds only this change to it: zero type errors in 1,240 files; formatting and lint passed; 2,153 tests passed in 324 files with none skipped; 114 pages built and validated; 636 browser tests passed. The checked tree also held the lesson's review and the audit of Chapter 7, committed on their own after it with only the commit's hash filled in.

Every figure and every scene step was captured at 390 px in the light theme, and figures and several steps at 1280 px and in the dark theme, with Playwright scripts of our own instead of `pnpm shots`. A keyboard and screen-reader pass on a real device was not done.

## Lesson draft: packet-captures — 2026-12-28

The first lesson of Chapter 8: filters, one connection line by line, two captures of one moment, and the phases of an HTTPS request. The chapter's title was added to the list in `catalog.spec.ts`.

`capture.txt` is compared on every native check. In a first version it differed in 8 of 30 repeats, because the reset at the end of the HTTPS request does not always come. The filter now leaves that request out, and 36 of 36 repeats were the same. `request.json` is a timed measurement on a machine with other work; the tests assert only wide limits.

The lab's 21 tests read the recorded text. The model agrees with a second implementation in Python on 36,424 random captures from two runs. `pnpm lab` fails 8 of 8 cases before an attempt.

pcap-filter(7), tcpdump(1) and two sections of the Wireshark guide were opened.

Same command as the previous entry, on a snapshot that adds only this change to it: zero type errors in 1,256 files; formatting and lint passed; 2,174 tests passed in 327 files with none skipped; 115 pages built and validated; 642 browser tests passed. The checked tree also held the lesson's review, committed on its own after it with only the commit's hash filled in.

Every figure and every scene step was captured at 390 px in the light theme, and figures and several steps at 1280 px and in the dark theme, with Playwright scripts of our own instead of `pnpm shots`. A keyboard and screen-reader pass on a real device was not done.

## Lesson draft: network-diagnosis — 2026-12-28

The capstone of the subject: a wrong name, dropped packets, a wrong certificate, an idle limit on a firewall, and a receiver that does not read. It also puts a sender's three limits side by side, as the outline planned.

`failures.txt` is compared on every native check, and was the same in 24 of 24 repeats beside busy loops, and again in 9 of 9. The network's script now waits for as many listeners as a recording needs; the recording of the page before was checked again and is unchanged. In a first try the idle limit did not fail, because Node's keep-alive probe met the firewall first; the probe is now later than the pause.

The lab's 20 tests give the recorded failures to the model. The model agrees with a second implementation in Python, which reads the README's table as data, on 17,143 and 17,061 distinct random cases from two runs. `pnpm lab` fails 8 of 8 cases before an attempt. The report raises L3, because the approved outline gives this page no analogy.

pcap-filter(7), ss(8), RFC 9293 and RFC 9499, which replaces RFC 8499, were opened. For the owner: how long firewalls usually remember a silent connection rests on experience.

Same command as the previous entry, on a snapshot that adds only this change to it: zero type errors in 1,270 files; formatting and lint passed; 2,194 tests passed in 330 files with none skipped; 116 pages built and validated; 648 browser tests passed. The checked tree also held the lesson's review and the audit of Chapter 8, committed on their own after it with only the commit's hash filled in.

Every figure and every scene step was captured at 390 px in the light theme, and figures and several steps at 1280 px and in the dark theme, with Playwright scripts of our own instead of `pnpm shots`. Review changed the marks and the table of the page: a long table cell broke words on phones, and long capture lines were cut off. A keyboard and screen-reader pass on a real device was not done.

## New hidden cases for TCP connections — 2026-12-28

The audit of the subject compared the inputs of all hidden cases with every exported value of each lab. In `tcp-connections`, cases 1 and 4 were the page's own handshake and refusal (P5). They were replaced. The prompt before the scene now stands directly before it (L6), which removes the report's flag.

The model gave the expected states, and each step was then checked by hand against the README's rules. The lab's 25 tests pass, and `pnpm lab` fails 8 of 8 cases before an attempt.

Same command as the previous entry, on a snapshot that adds only this change to it: zero type errors in 1,270 files; formatting and lint passed; 2,194 tests passed in 330 files with none skipped; 116 pages built and validated; 648 browser tests passed.

## Current RFC for MAC address bits — 2026-12-28

The 54 RFCs that the subject's pages and the source register link were looked up in the RFC Editor's index. One had been replaced: RFC 7042, by RFC 9542. Section 2.1.1 of the new one was opened, and the switching page cites it. The meaning of the bit is the same.

The answer on VLANs had two sentences where the standard asks for three to five (L2). It now also says how a packet gets from one to another.

Same command as the previous entry, on a snapshot that adds only this change to it: zero type errors in 1,270 files; formatting and lint passed; 2,194 tests passed in 330 files with none skipped; 116 pages built and validated; 648 browser tests passed.

## Times in the ARP practice card — 2026-12-28

Practice card 01 of `address-resolution` used a cache entry 15 seconds before it was updated. The packets now leave at 20, 25 and 40 seconds. The answer in the disclosure is unchanged, and the test that checks it uses the new times. The lab's 22 tests pass.

The answer on why a host adds the asker had two long sentences and now has three (L2).

Same command as the previous entry, on a snapshot that adds only this change to it: zero type errors in 1,270 files; formatting and lint passed; 2,194 tests passed in 330 files with none skipped; 116 pages built and validated; 648 browser tests passed.

## Networking overview — 2026-12-28

The overview names what Chapter 7 teaches, and has an experiment on certificates (F4 of the Chapter 5 audit). Two promises that no lesson keeps, security groups and service meshes, were reworded.

Every experiment was compared with a recording in the labs.

Same command as the previous entry, on a snapshot that adds only this change to it: zero type errors in 1,270 files; formatting and lint passed; 2,194 tests passed in 330 files with none skipped; 116 pages built and validated; 648 browser tests passed.

## Links to the new networking pages — 2026-12-28

No page of Chapters 1 to 5 linked a page of Chapters 6 to 8 (L13, W9). Six pages now do so where they already mention the subject: names and caches at the edge, pools, draining and safe methods. The page on layers also links the one on address resolution, as F3 of the Chapter 1 audit asked for. The build's link check covers all of them.

Same command as the previous entry, on a snapshot that adds only this change to it: zero type errors in 1,270 files; formatting and lint passed; 2,194 tests passed in 330 files with none skipped; 116 pages built and validated; 648 browser tests passed.

## Audit of Computer Networking — 2026-12-28

All 26 pages, their labs, the overview and the open points of the eight chapter audits were scored together. Chapters 1 to 5 were read again in full. `pnpm lab` failed 8 of 8 cases on each of the 26 starters. The inputs of all 208 hidden cases were compared with every exported value of their labs, and the 54 linked RFCs with the RFC Editor's index.

The audit found four P2s, which the entries before this one fix, and lists seven P3s. The subject's own tests, with all native tools, were 628 in 79 files, none skipped.

Same command as the previous entry, on a snapshot that adds only this change to it, apart from the hash of the audited commit in its header: zero type errors in 1,270 files; formatting and lint passed; 2,194 tests passed in 330 files with none skipped; 116 pages built and validated; 648 browser tests passed.

Not checked: a keyboard and screen-reader pass on a real device, and the recordings on another machine.

## Dependency refresh and pnpm 12 — 2026-12-29

The owner asked for every package at its latest stable release. pnpm moves from
9.15.9 to 12.31.0 ([ADR 0001](adr/0001-static-learning-platform.md)); the README
and lab READMEs name the new version. The lockfile stays at version 9.0 and gains
pnpm's own entries. The pinned `pnpm/action-setup` 6.1.1 states support for
pnpm 12, so the workflow is unchanged.

Upgrades: Astro 7.5.3, `@astrojs/mdx` 8.2.1, `@astrojs/react` 7.1.11,
`@lucide/astro` 1.96.0, Playwright 1.66.1, ESLint 10.17.0, `typescript-eslint`
8.77.0, Prettier 3.10.3, jsdom 31.3.0, globals 17.15.1, `@emnapi/runtime` 1.11.3,
`@testing-library/user-event` 14.6.15, `@types/react` 19.3.4, `@types/node`
24.19.5, and one major: both Fontsource fonts 6.0.1. No source change was needed.

Held back:

- TypeScript stays on 6.0.3. With 7.1.2 in a separate copy, `astro check` and
  `typescript-eslint` both stopped, saying they do not support it.
- `@types/node` stays on 24 to match the runtime.
- Astro 7.5.4 and `typescript-eslint` 8.79.0 were less than a day old. pnpm 12
  does not pick releases that new by default.

Checks on Node 24.23.0, each step of `pnpm verify` run separately: zero type
errors in 1,114 files; formatting and lint passed; 106 pages built and validated;
570 browser tests passed. `pnpm test` with the toolchain environment did not
pass: 1,962 tests passed, 2 failed and 11 were skipped, and 3 of 291 files
failed. One failure was strace missing a shared library; with the library it
passed. The other three remain and fail the same way on unchanged `main` on this
machine: the computer-networking native lab, the operating-systems native lab
(which stops at `go build -race`), and the runner's masquerading-router test
(`/proc/net/nf_conntrack: Permission denied`). The recordings those two labs
check were therefore not verified.

Four pages were compared with `main` at 1280 px in both themes, first screen
only: same heights, fonts and icon counts. Three were identical or differed by
one color level; the practice page differed in a few hundred color values. The
workflow has not run on GitHub.

## Merge of the dependency refresh into the networking branch — 2026-12-29

`main` had moved to pnpm 12.31.0 and newer packages. Only this file conflicted, and both sides' entries were kept. The ten new networking lab READMEs now name pnpm 12.31.0 as well. No lesson, model or recording changed.

Checks on the merged tree, with the toolchain environment, Docker and the network tools, each step of `pnpm verify` run separately: zero type errors in 1,270 files; formatting and lint passed; 116 pages built and validated; 648 browser tests passed. The first test run had one failure in 2,194, because the machine had restarted and Docker was not running. With Docker running, the whole suite was run again: 2,194 tests passed in 330 files with none skipped. That includes the computer-networking and operating-systems recordings, which the entry above could not verify.

The browser tests used the Chromium that was already installed here (build 1243) and not the build that Playwright 1.66.1 pins; CI installs the pinned one.
