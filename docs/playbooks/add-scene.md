# Animate a mechanism as a scene

A scene is a short, stepped animation: pieces on isometric platforms, one or
two sentences per step, the code line that runs, and a player. All scenes share
one drawing and one player, so a lesson adds data, not components
([ADR 0011](../adr/0011-animated-scenes.md)).

## Decide

Use a scene where the mechanism moves: values travel, pointers advance, stages
fill. Keep a table for comparison, an explorer where the learner should choose
inputs, and a static figure for a shape. One scene per lesson is the norm;
add another, as `<name>Scene.ts`, only for a second mechanism. A scene
replaces the prose or figure that described the same steps; delete those.

## Build

1. **Model.** Use the lab's tested model. If it returns only a result, add a
   trace function to the lab and test it against the model.
2. **Scene.** Write `labs/<subject>/<lesson>/scene.ts`, exporting
   `scene: Scene` ([types](../../src/lib/scene.ts)). Compute every value,
   position and highlighted line from the model. Do not copy the lab's
   solution into `listings`; use the lesson's program or pseudocode.
3. **Test.** `scene.test.ts` expects `sceneProblems(scene)` to be empty and
   compares the frames with the model.
4. **Lesson.** Import the scene and add `<ScenePlayer scene={scene} />` with a
   sentence that says what to predict. The island and the step list for
   readers without JavaScript come with it.
5. **Look.** Capture several steps at 390 and 1280 px in both themes. Every
   scene in `lessons.spec.ts` is stepped by keyboard automatically.

## Compose

- Decks are platforms measured in cells; keep rows 2.7 cells apart or more, so
  that cubes in front do not hide the label behind them. Keep the total to about ten cells across for phones.
- Keep a piece's `id` when it moves, and it hops to its new place. A new id
  drops in; a missing id fades out. Use a pawn for an actor.
- Labels of up to three characters sit on a cube's face; longer ones float
  above it. Mark what this step changed `active` and what is over `muted`.
- For a tree or a graph, use an `open` deck, `place(x, y)` for screen positions
  and `edges` for the lines, which run under the cubes. Keep `links` for
  arrows between platforms.
- Aim for 6 to 14 frames in two to five chapters. Each frame shows one change.
- Put an `ask` on the frame before a surprising change; playback stops there.
- State what the model leaves out in `note`.

Draw original scenes. Other sites can suggest an idea, but never copy their
artwork, wording or code.
