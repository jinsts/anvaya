// Draws a graph for a scene: vertices at hand-picked places on one platform,
// edges on its floor. Used by both graph-search lessons.
import {
  place,
  type Block,
  type Deck,
  type Edge as Line,
} from '../../../src/lib/scene';

export type Places = readonly (readonly [x: number, y: number])[];

export const graphDeck: Deck = {
  id: 'graph',
  x: 0,
  y: 0,
  cols: 7,
  rows: 7,
  open: true,
  label: 'Graph',
  tone: 'blue',
};

export const vertexId = (v: number) => `vertex ${v}`;

export function drawGraph(
  places: Places,
  edges: readonly (readonly [number, number])[],
  look: (v: number) => Pick<Block, 'tone' | 'state'>,
  { directed = false, edge = (() => undefined) as EdgeLook } = {},
): { blocks: Block[]; edges: Line[] } {
  return {
    blocks: places.map(([x, y], v) => ({
      id: vertexId(v),
      deck: 'graph',
      ...place(x, y),
      label: String(v),
      ...look(v),
    })),
    edges: edges.map(([a, b]) => ({
      id: `edge ${a} ${b}`,
      from: vertexId(a),
      to: vertexId(b),
      directed,
      state: edge(a, b),
    })),
  };
}
type EdgeLook = (a: number, b: number) => Line['state'];
