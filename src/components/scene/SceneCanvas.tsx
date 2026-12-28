// Draws one moment of a scene. Every piece is placed from the spots it is
// given, so the same code draws a frame and the movement between two frames.
import { useId } from 'react';
import type { Block, Deck, Frame, Tag } from '../../lib/scene';
import {
  CELL,
  CUBE,
  CUBE_HEIGHT,
  DECK_HEIGHT,
  SKEW,
  iso,
  points,
  tagDrop,
  textWidth,
  type Spot,
} from './layout';

/** A box whose back corner is the floor point (0, 0). */
function Box({ w, d, h }: { w: number; d: number; h: number }) {
  const [a, b, c, e] = [iso(0, 0, h), iso(w, 0, h), iso(w, d, h), iso(0, d, h)];
  return (
    <>
      <polygon className="face-top" points={points(a, b, c, e)} />
      <polygon
        className="face-left"
        points={points(e, c, iso(w, d), iso(0, d))}
      />
      <polygon
        className="face-right"
        points={points(c, b, iso(w, 0), iso(w, d))}
      />
    </>
  );
}

function DeckShape({
  deck,
  spot,
  tags,
}: {
  deck: Deck;
  spot: Spot;
  tags: readonly { tag: Tag; spot: Spot }[];
}) {
  const [x, y] = iso(spot.x, spot.y);
  const [w, d] = [deck.cols * CELL, (deck.rows ?? 1) * CELL];
  const inset = 5;
  const [lx, ly] = iso(0, d);
  return (
    <g
      className={`deck tone-${deck.tone ?? 'plain'}`}
      transform={`translate(${x} ${y})`}
      opacity={spot.opacity}
    >
      <g transform={`translate(0 ${DECK_HEIGHT})`}>
        <Box w={w} d={d} h={DECK_HEIGHT} />
      </g>
      {!deck.open &&
        Array.from({ length: deck.cols * (deck.rows ?? 1) }, (_, i) => {
          const cx = (i % deck.cols) * CELL;
          const cy = Math.floor(i / deck.cols) * CELL;
          return (
            <polygon
              key={i}
              className="cell"
              points={points(
                iso(cx + inset, cy + inset),
                iso(cx + CELL - inset, cy + inset),
                iso(cx + CELL - inset, cy + CELL - inset),
                iso(cx + inset, cy + CELL - inset),
              )}
            />
          );
        })}
      {deck.names?.map((name, i) => {
        const [tx, ty] = iso((i + 0.5) * CELL, d);
        return (
          <text
            key={i}
            className="cell-name"
            transform={`matrix(${SKEW} 0.5 0 1 ${tx} ${ty + 13})`}
          >
            {name}
          </text>
        );
      })}
      {/* Under the label, so a stem never strikes through it. */}
      {tags.map(({ tag, spot: end }) => {
        const [tx, ty] = iso(end.x, end.y, end.z);
        return (
          end.z > -12 && (
            <path
              key={tag.id}
              className="stem"
              opacity={end.opacity}
              d={`M${tx - x} ${ty - y + DECK_HEIGHT}v${tagDrop(deck, tag) + 1}`}
            />
          )
        );
      })}
      {deck.label && (
        <text
          className="deck-label"
          transform={`matrix(${SKEW} 0.5 0 1 ${lx + 2} ${ly + DECK_HEIGHT + 16})`}
        >
          {deck.label}
        </text>
      )}
    </g>
  );
}

/** A long label, floating above its piece. */
function Pill({ label }: { label: string }) {
  const width = textWidth(label) + 12;
  return (
    <>
      <rect
        className="pill"
        x={-width / 2}
        y="-11"
        width={width}
        height="22"
        rx="6"
      />
      <text y="5">{label}</text>
    </>
  );
}

function BlockShape({ block, spot }: { block: Block; spot: Spot }) {
  const [x, y] = iso(spot.x, spot.y, spot.z);
  const className = `block ${block.shape ?? 'cube'} tone-${block.tone ?? 'blue'}${block.state ? ` is-${block.state}` : ''}`;
  const long = block.label.length > 3;
  if (block.shape === 'pawn')
    return (
      <g
        className={className}
        transform={`translate(${x} ${y})`}
        opacity={spot.opacity}
      >
        <ellipse className="shadow" rx="15" ry="7.5" />
        <path d="M-13 -2V-23A13 9 0 0 1 13 -23V-2A13 7 0 0 1 -13 -2Z" />
        <circle cy="-35" r="8.5" />
        {long ? (
          <g transform="translate(0 -58)">
            <Pill label={block.label} />
          </g>
        ) : (
          <text y="-9">{block.label}</text>
        )}
      </g>
    );
  const [fx, fy] = iso(CUBE / 2, CUBE);
  return (
    <g
      className={className}
      transform={`translate(${x} ${y - CUBE / 2})`}
      opacity={spot.opacity}
    >
      <Box w={CUBE} d={CUBE} h={CUBE_HEIGHT} />
      {long ? (
        <g transform={`translate(0 ${-CUBE_HEIGHT - 4})`}>
          <Pill label={block.label} />
        </g>
      ) : (
        <text transform={`matrix(${SKEW} 0.5 0 1 ${fx} ${fy - 8})`}>
          {block.label}
        </text>
      )}
    </g>
  );
}

export default function SceneCanvas({
  frame,
  leaving,
  at,
  box,
  label,
}: {
  frame: Frame;
  /** Blocks of the previous frame that this one no longer has. */
  leaving: readonly { block: Block; spot: Spot }[];
  at: Map<string, Spot>;
  box: string;
  label: string;
}) {
  const arrow = `arrow${useId()}`;
  const depth = (s: Spot) => s.x + s.y + s.z / 100;
  const decks = [...frame.decks].sort(
    (a, b) => depth(at.get(a.id)!) - depth(at.get(b.id)!),
  );
  const blocks = [
    ...frame.blocks.map((block) => ({ block, spot: at.get(block.id)! })),
    ...leaving,
  ].sort((a, b) => depth(a.spot) - depth(b.spot));
  const anchor = (id: string): [number, number] => {
    const spot = at.get(id)!;
    const deck = frame.decks.find((d) => d.id === id);
    if (deck)
      return iso(
        spot.x + (deck.cols * CELL) / 2,
        spot.y + ((deck.rows ?? 1) * CELL) / 2,
      );
    const block = frame.blocks.find((b) => b.id === id);
    const top = block?.shape === 'pawn' ? 40 : CUBE_HEIGHT + 2;
    // Clear of a long label, which floats above its piece.
    const pill = block && block.label.length > 3 ? 32 : 0;
    return iso(spot.x, spot.y, spot.z + top + pill);
  };
  return (
    <svg className="scene-canvas" viewBox={box} role="img" aria-label={label}>
      <defs>
        <marker
          id={arrow}
          viewBox="0 0 8 8"
          refX="6.5"
          refY="4"
          markerUnits="userSpaceOnUse"
          markerWidth="14"
          markerHeight="14"
          orient="auto-start-reverse"
        >
          <path d="M0 0.5L7.5 4L0 7.5Z" />
        </marker>
      </defs>
      {decks.map((deck) => (
        <DeckShape
          key={deck.id}
          deck={deck}
          spot={at.get(deck.id)!}
          tags={(frame.tags ?? [])
            .filter((tag) => tag.deck === deck.id)
            .map((tag) => ({ tag, spot: at.get(tag.id)! }))}
        />
      ))}
      {frame.edges?.map((edge) => {
        const [a, b] = [at.get(edge.from)!, at.get(edge.to)!];
        const [x1, y1] = iso(a.x, a.y);
        const [xb, yb] = iso(b.x, b.y);
        const [dx, dy] = [xb - x1, yb - y1];
        // An arrowhead stops at the outline of the cube it points at, which
        // stands higher above its floor point than it reaches below it.
        const side = CUBE * SKEW + 2;
        const end = dy > 0 ? CUBE_HEIGHT + CUBE / 2 : CUBE / 2 + 2;
        const cut = edge.directed
          ? Math.min(0.6, side / Math.abs(dx), end / Math.abs(dy))
          : 0;
        const [x2, y2] = [xb - dx * cut, yb - dy * cut];
        return (
          <path
            key={edge.id}
            className={`edge${edge.state ? ` is-${edge.state}` : ''}`}
            d={`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`}
            opacity={Math.min(a.opacity, b.opacity)}
            markerEnd={edge.directed ? `url(#${arrow})` : undefined}
          />
        );
      })}
      {blocks.map(({ block, spot }) => (
        <BlockShape key={block.id} block={block} spot={spot} />
      ))}
      {frame.links?.map((link) => {
        const [x1, y1] = anchor(link.from);
        const [x2, y2] = anchor(link.to);
        const rise = 22 + Math.hypot(x2 - x1, y2 - y1) * 0.22;
        const [cx, cy] = [(x1 + x2) / 2, (y1 + y2) / 2 - rise];
        return (
          <g key={link.id} className="link">
            <path
              d={`M${x1.toFixed(1)} ${y1.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`}
              markerEnd={`url(#${arrow})`}
            />
            {link.label && (
              <text x={cx} y={(y1 + y2) / 2 - rise / 2 - 6}>
                {link.label}
              </text>
            )}
          </g>
        );
      })}
      {frame.tags?.map((tag) => {
        const spot = at.get(tag.id)!;
        const [x, y] = iso(spot.x, spot.y, spot.z);
        const width = textWidth(tag.label) + 14;
        const drop = tagDrop(
          frame.decks.find((d) => d.id === tag.deck)!,
          tag,
        );
        return (
          <g
            key={tag.id}
            className="tag"
            transform={`translate(${x} ${y + DECK_HEIGHT})`}
            opacity={spot.opacity}
          >
            <rect x={-width / 2} y={drop} width={width} height="22" rx="6" />
            <text y={drop + 16}>{tag.label}</text>
          </g>
        );
      })}
    </svg>
  );
}
