// Isometric geometry for a scene frame: where each piece is, in drawing units,
// and the positions between two frames.
import type { Deck, Frame, Scene, Tag } from '../../lib/scene';

export const CELL = 46;
export const CUBE = 32;
export const CUBE_HEIGHT = 27;
export const DECK_HEIGHT = 18;
const COS = Math.cos(Math.PI / 6);
export const SKEW = COS;

/** Floor coordinates in units and a height, projected to the drawing. */
export const iso = (x: number, y: number, z = 0): [number, number] => [
  (x - y) * COS,
  (x + y) / 2 - z,
];
export const points = (...corners: readonly (readonly [number, number])[]) =>
  corners.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

export interface Spot {
  x: number;
  y: number;
  z: number;
  opacity: number;
}

/** Floor position in units of every deck's back corner and block's centre. */
export function spots(frame: Frame): Map<string, Spot> {
  const result = new Map<string, Spot>();
  const decks = new Map<string, Deck>();
  for (const d of frame.decks) {
    decks.set(d.id, d);
    result.set(d.id, { x: d.x * CELL, y: d.y * CELL, z: 0, opacity: 1 });
  }
  const cell = (deck: string, col: number, row: number) => {
    const d = decks.get(deck)!;
    return { x: (d.x + col + 0.5) * CELL, y: (d.y + row + 0.5) * CELL };
  };
  for (const b of frame.blocks)
    result.set(b.id, {
      ...cell(b.deck, b.col, b.row ?? 0),
      z: (b.z ?? 0) * CUBE_HEIGHT,
      opacity: 1,
    });
  const stacked = new Map<string, number>();
  for (const t of frame.tags ?? []) {
    const d = decks.get(t.deck)!;
    const key = `${t.deck} ${t.col}`;
    const level = stacked.get(key) ?? 0;
    stacked.set(key, level + 1);
    result.set(t.id, {
      x: (d.x + t.col + 0.5) * CELL,
      y: (d.y + (d.rows ?? 1)) * CELL,
      z: -level * 24,
      opacity: 1,
    });
  }
  return result;
}

/** Width of a line of label text, near enough to place things beside it. */
export const textWidth = (text: string) =>
  text.length * 8.6 + (text.match(/[A-Z]/g)?.length ?? 0) * 1.8;
/** How far below a deck's front edge a tag sits, to clear the deck's label. */
export function tagDrop(deck: Deck, tag: Tag): number {
  if (!deck.label) return 19;
  const half = textWidth(tag.label) / 2 + 7;
  const labelEnds = textWidth(deck.label) * COS - (tag.col + 0.5) * CELL * COS;
  if (labelEnds < -half) return 19;
  return Math.max(19, 26 + Math.min(half, labelEnds) * 0.577);
}

const LIFT = 30;
/** Positions a share `t` of the way between two frames; blocks hop. */
export function between(
  from: Map<string, Spot>,
  to: Map<string, Spot>,
  t: number,
  hops: ReadonlySet<string>,
): Map<string, Spot> {
  if (t >= 1) return to;
  const ease = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
  const result = new Map<string, Spot>();
  for (const [id, b] of to) {
    const a = from.get(id);
    if (!a) {
      const lift = hops.has(id) ? LIFT * (1 - ease) : 0;
      result.set(id, { ...b, z: b.z + lift, opacity: ease });
      continue;
    }
    const mix = (p: number, q: number) => p + (q - p) * ease;
    const far = Math.hypot(b.x - a.x, b.y - a.y);
    const hop = hops.has(id)
      ? Math.sin(Math.PI * ease) * Math.min(2 * LIFT, far * 0.35)
      : 0;
    result.set(id, {
      x: mix(a.x, b.x),
      y: mix(a.y, b.y),
      z: mix(a.z, b.z) + hop,
      opacity: mix(a.opacity, 1),
    });
  }
  return result;
}

/** A view box that holds every frame, so the drawing never rescales. */
export function viewBox(scene: Scene): string {
  let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
  const include = (x: number, y: number, w: number, h: number) => {
    left = Math.min(left, x - w);
    right = Math.max(right, x + w);
    top = Math.min(top, y - h);
    bottom = Math.max(bottom, y + h);
  };
  for (const frame of scene.frames) {
    const at = spots(frame);
    for (const d of frame.decks) {
      const [x0, y0] = [d.x * CELL, d.y * CELL];
      const [x1, y1] = [x0 + d.cols * CELL, y0 + (d.rows ?? 1) * CELL];
      for (const [x, y] of [iso(x0, y0), iso(x1, y0), iso(x0, y1), iso(x1, y1)])
        include(x, y + DECK_HEIGHT / 2, 4, DECK_HEIGHT / 2 + 4);
      if (d.label) {
        const [x, y] = iso(x0, y1);
        const run = textWidth(d.label) * COS;
        include(
          x + run / 2,
          y + DECK_HEIGHT + 14 + run / 4,
          run / 2,
          run / 4 + 8,
        );
      }
    }
    for (const b of frame.blocks) {
      const s = at.get(b.id)!;
      const [x, y] = iso(s.x, s.y, s.z);
      const long = b.label.length > 3;
      const wide = Math.max(CUBE, textWidth(b.label) / 2 + 8);
      include(x, y - 24, wide, !long ? 34 : b.shape === 'pawn' ? 58 : 50);
    }
    for (const t of frame.tags ?? []) {
      const s = at.get(t.id)!;
      const [x, y] = iso(s.x, s.y, s.z);
      const drop = tagDrop(
        frame.decks.find((d) => d.id === t.deck)!,
        t,
      );
      include(x, y + DECK_HEIGHT + drop + 11, textWidth(t.label) / 2 + 9, 14);
    }
  }
  const pad = 6;
  return [left - pad, top - pad, right - left + 2 * pad, bottom - top + 2 * pad]
    .map((n) => n.toFixed(1))
    .join(' ');
}
