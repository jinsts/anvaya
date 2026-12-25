// The data behind an animated step-through lesson scene. A lesson's lab builds
// a `Scene` from its tested model; `ScenePlayer.astro` draws and plays it.
// Nothing here knows about any one lesson. See docs/playbooks/add-scene.md.

export type Tone = 'blue' | 'violet' | 'teal' | 'amber' | 'rose' | 'green';

/** A platform divided into cells. Coordinates and sizes are in cells. */
export interface Deck {
  id: string;
  x: number;
  y: number;
  cols: number;
  rows?: number;
  label?: string;
  tone?: Tone;
  /** Names under the columns, such as addresses or stage names. */
  names?: readonly string[];
  /** Draw no cell outlines: an open platform. */
  open?: boolean;
}

/** A thing that sits on a deck. The same id in the next frame means it moves. */
export interface Block {
  id: string;
  deck: string;
  col: number;
  row?: number;
  /** Height above the deck, in blocks. */
  z?: number;
  label: string;
  /** A pawn is an actor, such as a thread or a core. */
  shape?: 'cube' | 'pawn';
  tone?: Tone;
  state?: 'active' | 'muted';
}

/** A named pointer to a deck column, such as `head` or `rsp`. */
export interface Tag {
  id: string;
  deck: string;
  col: number;
  label: string;
}

/** An arrow from one block or deck to another. */
export interface Link {
  id: string;
  from: string;
  to: string;
  label?: string;
}

/** A line on the floor between two blocks, as in a tree or a graph. */
export interface Edge {
  id: string;
  from: string;
  to: string;
  /** Draw an arrowhead at `to`. */
  directed?: boolean;
  state?: 'active' | 'muted';
}

/** A question shown on a frame whose answer the next frame reveals. */
export interface Ask {
  question: string;
  options: readonly string[];
  answer: string;
  /** Why, shown with the verdict. */
  why: string;
}

export interface Frame {
  /** Index into the scene's chapters. */
  chapter: number;
  /** One or two short sentences. */
  text: string;
  /** Ids of the code lines this step runs. */
  at?: readonly string[];
  decks: readonly Deck[];
  blocks: readonly Block[];
  tags?: readonly Tag[];
  links?: readonly Link[];
  edges?: readonly Edge[];
  /** Counters shown above the scene. */
  stats?: Readonly<Record<string, string | number>>;
  ask?: Ask;
}

export interface Listing {
  title: string;
  /** `[id, text]`; an empty id is a line no step highlights. */
  lines: readonly (readonly [id: string, text: string])[];
}

export interface Scene {
  title: string;
  /** What the model assumes, or that its values are illustrative. */
  note: string;
  chapters: readonly string[];
  listings?: readonly Listing[];
  frames: readonly Frame[];
}

/** Blocks filling a deck from its first column; null leaves a cell empty. */
export function fill(
  deck: string,
  labels: readonly (string | number | null)[],
  look: {
    tone?: Tone;
    row?: number;
    /** Ids are `<prefix> <column>`; the deck's id by default. */
    prefix?: string;
    active?: readonly number[];
    muted?: readonly number[];
  } = {},
): Block[] {
  const { tone, row, prefix = deck, active = [], muted = [] } = look;
  return labels.flatMap((label, col) =>
    label === null
      ? []
      : [
          {
            id: `${prefix} ${col}`,
            deck,
            col,
            row,
            label: String(label),
            tone,
            state: active.includes(col)
              ? ('active' as const)
              : muted.includes(col)
                ? ('muted' as const)
                : undefined,
          },
        ],
  );
}

/**
 * A place on an open deck in screen directions, for trees and graphs: `x`
 * cells right of the deck's top corner and `y` cells below it.
 */
export function place(x: number, y: number): { col: number; row: number } {
  return { col: y + x / 2 - 0.5, row: y - x / 2 - 0.5 };
}

/** Everything wrong with a scene; each lab's test expects an empty list. */
export function sceneProblems(scene: Scene): string[] {
  const problems: string[] = [];
  const lines = new Set(
    (scene.listings ?? []).flatMap((l) => l.lines.map(([id]) => id)),
  );
  const seenChapters = new Set<number>();
  let previous = 0;
  scene.frames.forEach((frame, i) => {
    const bad = (text: string) => problems.push(`frame ${i}: ${text}`);
    if (frame.chapter < previous || !scene.chapters[frame.chapter])
      bad(`chapter ${frame.chapter} is out of order or unnamed`);
    previous = frame.chapter;
    seenChapters.add(frame.chapter);
    if (Boolean(frame.stats) !== Boolean(scene.frames[0]!.stats))
      bad('counters must be on every frame or on none');
    // The text is announced when it changes, so a repeat would be silent.
    const before = scene.frames[i - 1];
    if (before?.text === frame.text && before.chapter === frame.chapter)
      bad('text repeats the step before');
    if (!/[.?!]$/.test(frame.text)) bad('text is not a sentence');
    if (frame.text.length > 230)
      bad(`text has ${frame.text.length} characters`);
    for (const id of frame.at ?? [])
      if (!id || !lines.has(id)) bad(`no code line "${id}"`);
    const decks = new Map(frame.decks.map((d) => [d.id, d]));
    const ids = [
      ...frame.decks,
      ...frame.blocks,
      ...(frame.tags ?? []),
      ...(frame.links ?? []),
      ...(frame.edges ?? []),
    ].map((x) => x.id);
    ids.forEach((id, k) => {
      if (ids.indexOf(id) !== k) bad(`id "${id}" is used twice`);
    });
    const spots = new Set<string>();
    for (const b of frame.blocks) {
      const deck = decks.get(b.deck);
      const row = b.row ?? 0;
      if (!deck) bad(`block "${b.id}" is on no deck "${b.deck}"`);
      else if (
        b.col < 0 ||
        b.col > deck.cols - 1 ||
        row < 0 ||
        row > (deck.rows ?? 1) - 1
      )
        bad(`block "${b.id}" is off deck "${b.deck}"`);
      const spot = `${b.deck} ${b.col} ${row} ${b.z ?? 0}`;
      if (spots.has(spot)) bad(`block "${b.id}" overlaps another`);
      spots.add(spot);
    }
    for (const t of frame.tags ?? []) {
      const deck = decks.get(t.deck);
      if (!deck || t.col < 0 || t.col > deck.cols - 1)
        bad(`tag "${t.id}" points off its deck`);
    }
    for (const l of frame.links ?? [])
      for (const end of [l.from, l.to])
        if (!ids.includes(end)) bad(`link "${l.id}" has no end "${end}"`);
    for (const e of frame.edges ?? [])
      for (const end of [e.from, e.to])
        if (!frame.blocks.some((b) => b.id === end))
          bad(`edge "${e.id}" has no block "${end}"`);
    if (frame.ask) {
      if (!frame.ask.options.includes(frame.ask.answer))
        bad('the answer is not an option');
      if (i === scene.frames.length - 1)
        bad('nothing after it reveals the answer');
    }
  });
  scene.chapters.forEach((name, i) => {
    if (!seenChapters.has(i)) problems.push(`chapter "${name}" has no frames`);
  });
  return problems;
}

/** What a frame shows, in words, for the drawing's accessible name. */
export function describeFrame(frame: Frame): string {
  const parts = frame.decks.map((deck) => {
    const on = frame.blocks
      .filter((b) => b.deck === deck.id)
      .sort(
        (a, b) =>
          (a.row ?? 0) - (b.row ?? 0) ||
          a.col - b.col ||
          (a.z ?? 0) - (b.z ?? 0),
      )
      .map((b) => {
        const name = deck.names?.[b.col];
        return name && !deck.rows ? `${name} ${b.label}` : b.label;
      });
    const tags = (frame.tags ?? [])
      .filter((t) => t.deck === deck.id)
      .map((t) => `${t.label} at ${deck.names?.[t.col] ?? t.col}`);
    return `${deck.label ?? deck.id}: ${[on.join(', ') || 'empty', ...tags].join('; ')}`;
  });
  const label = (id: string) => frame.blocks.find((b) => b.id === id)!.label;
  if (frame.edges?.length)
    parts.push(
      `Edges: ${frame.edges.map((e) => `${label(e.from)} to ${label(e.to)}`).join(', ')}`,
    );
  return `${parts.join('. ')}.`;
}
