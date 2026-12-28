# 0011: Animated lesson scenes

**Status.** Proposed, 2026-12-24.

**Context.** The owner wants lessons that explain mechanisms with animation
instead of long text, built and kept in this repository rather than linked
from sites that may disappear. Earlier steppers each had their own drawing,
controls and styles, so a new one cost several hundred lines.

**Decision.**

- A scene is plain data: chapters, code listings and frames of decks, blocks,
  tags and links (`src/lib/scene.ts`). Each lesson's lab computes it from its
  tested model, and a shared check rejects malformed scenes.
- One Astro component builds the scene at build time and passes it to one
  React island. The island has the isometric SVG drawing, step controls,
  chapters, playback, code highlighting and prediction questions. No lab code
  and no animation or 3D library is sent to the browser.
- Movement is computed between two frames from the pieces' ids. It runs only
  when the reader changes step or presses Play, and pieces jump instead when
  reduced motion is set.
- Every scene also renders its steps as a text list, which works without
  JavaScript.

**Consequences.** A lesson's animation is about a hundred lines of data and a
test, and a fix to the player reaches every lesson. Scenes share one look and
its limits: they show discrete pieces, so curves and comparisons stay static
figures, and widgets where the learner chooses the inputs stay their own
components.
