// Folded stacks into a flame graph's rectangles.
//
// Assumptions, from Brendan Gregg's Flame Graphs page: each sample is a
// stack, root first; stacks with the same frames are merged and counted. The
// x-axis is the sample population sorted alphabetically, not the passage of
// time; the y-axis is stack depth from zero at the bottom. A frame's width is
// how many samples it was present in, and a frame's top edge, the part no
// child covers, is time it was on-CPU itself ("self"). Left out: colours,
// labels that do not fit, and zooming.

export interface Folded {
  /** Frames root first, joined by ";". */
  stack: string;
  count: number;
}

export interface Rect {
  name: string;
  depth: number;
  /** Samples before this frame on the x-axis. */
  start: number;
  /** Samples this frame was present in. */
  width: number;
  /** Samples in which this frame was the leaf. */
  self: number;
}

interface Node {
  name: string;
  count: number;
  self: number;
  children: Map<string, Node>;
}

export function flame(folded: Folded[]): { total: number; rects: Rect[] } {
  const root: Node = { name: '', count: 0, self: 0, children: new Map() };
  for (const { stack, count } of folded) {
    if (!(Number.isInteger(count) && count > 0))
      throw new RangeError('count must be a positive whole number');
    const frames = stack.split(';');
    if (frames.some((f) => f === ''))
      throw new RangeError(`Empty frame in stack "${stack}"`);
    root.count += count;
    let at = root;
    for (const name of frames) {
      let next = at.children.get(name);
      if (!next) {
        next = { name, count: 0, self: 0, children: new Map() };
        at.children.set(name, next);
      }
      next.count += count;
      at = next;
    }
    at.self += count;
  }
  const rects: Rect[] = [];
  const place = (node: Node, depth: number, start: number) => {
    let x = start;
    for (const name of [...node.children.keys()].sort()) {
      const child = node.children.get(name)!;
      rects.push({
        name,
        depth,
        start: x,
        width: child.count,
        self: child.self,
      });
      place(child, depth + 1, x);
      x += child.count;
    }
  };
  place(root, 0, 0);
  rects.sort((a, b) => a.depth - b.depth || a.start - b.start);
  return { total: root.count, rects };
}

/** Widest self time first: where the CPU actually was. */
export function hottest(
  folded: Folded[],
  n = 3,
): { name: string; self: number }[] {
  const self = new Map<string, number>();
  for (const r of flame(folded).rects)
    if (r.self > 0) self.set(r.name, (self.get(r.name) ?? 0) + r.self);
  return [...self]
    .map(([name, s]) => ({ name, self: s }))
    .sort((a, b) => b.self - a.self || a.name.localeCompare(b.name))
    .slice(0, n);
}

/** serve's handler, sampled 100 times (illustrative). */
export const EXAMPLE: Folded[] = [
  { stack: 'main;handle;render;escape', count: 35 },
  { stack: 'main;handle;render', count: 15 },
  { stack: 'main;handle;parse', count: 20 },
  { stack: 'main;handle;log', count: 10 },
  { stack: 'main;gc', count: 12 },
  { stack: 'main', count: 8 },
];

export function flameExample(): string {
  const { total, rects } = flame(EXAMPLE);
  return [
    `${total} samples`,
    ...rects.map(
      (r) =>
        `${'  '.repeat(r.depth)}${r.name} at ${r.start}, width ${r.width}, self ${r.self}`,
    ),
  ].join('\n');
}
