// An isometric drawing of one frame of the queue trace: a platform for each
// place a thread can be, a pawn per thread and a cube per item. Positions are
// computed from the frame, so moving to another frame moves the pieces.
import type {
  Frame,
  Place,
} from '../../../labs/operating-systems-runtime-internals/condition-variables/trace';

const SIDE = 94;
const STRIDE = 108;
const DEPTH = 19;
const COS = Math.cos(Math.PI / 6);
/** Projects floor coordinates and height to the drawing. */
const iso = (x: number, y: number, z = 0): [number, number] => [
  (x - y) * COS,
  (x + y) / 2 - z,
];
const points = (...corners: [number, number][]) =>
  corners.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

const ORIGIN: Record<Place, [number, number]> = {
  lock: [0, 0],
  not_empty: [STRIDE, 0],
  not_full: [0, STRIDE],
  outside: [STRIDE, STRIDE],
};
const NAME = {
  not_empty: 'not_empty',
  not_full: 'not_full',
  outside: 'outside',
} as const;
/** Back to front, so a pawn drawn later stands in front. */
const STANDS: [number, number][] = [
  [22, 22],
  [74, 22],
  [22, 74],
  [74, 74],
];
const HOLDER: [number, number] = [26, 68];
const slotAt = (slot: number): [number, number] => [66, 28 + slot * 30];

/** A box whose back corner stands at the floor point (0, 0). */
function Box({ side, height }: { side: number; height: number }) {
  const top = [
    iso(0, 0, height),
    iso(side, 0, height),
    iso(side, side, height),
    iso(0, side, height),
  ] as const;
  return (
    <>
      <polygon className="face-top" points={points(...top)} />
      <polygon
        className="face-left"
        points={points(top[3], top[2], iso(side, side), iso(0, side))}
      />
      <polygon
        className="face-right"
        points={points(top[2], top[1], iso(side, 0), iso(side, side))}
      />
    </>
  );
}

function Platform({ place, label }: { place: Place; label?: string }) {
  const [x, y] = iso(...ORIGIN[place]);
  // Text on the outer front face, sheared to lie along it, so that pawns on
  // the platform in front do not cover it.
  const right = place === 'not_empty';
  const [tx, ty] = right ? iso(SIDE, SIDE) : iso(0, SIDE);
  return (
    <g className={`platform p-${place}`} transform={`translate(${x} ${y})`}>
      <g transform={`translate(0 ${DEPTH})`}>
        <Box side={SIDE} height={DEPTH} />
      </g>
      <text
        transform={`matrix(${COS} ${right ? -0.5 : 0.5} 0 1 ${tx + 5} ${ty + (right ? 11 : 16)})`}
      >
        {label}
      </text>
    </g>
  );
}

const at = ([x, y]: [number, number]) => ({
  transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`,
});

export default function QueueScene({
  frame,
  threads,
  items,
  capacity,
}: {
  frame: Frame;
  threads: string[];
  items: string[];
  capacity: number;
}) {
  const stand = (thread: string): [number, number] => {
    const place = frame.places[thread]!;
    const [ox, oy] = ORIGIN[place];
    const [x, y] = place === 'lock' ? HOLDER : STANDS[threads.indexOf(thread)]!;
    return [ox + x, oy + y];
  };
  const holder = threads.find((t) => frame.places[t] === 'lock');
  const inPlace = (place: Place) =>
    threads.filter((t) => frame.places[t] === place).join(', ') || 'nobody';
  return (
    <svg
      className="queue-scene"
      viewBox="-180 -54 360 288"
      role="img"
      aria-label={`Lock held by ${holder ?? 'nobody'}. Queue: ${frame.queue.join(', ') || 'empty'}. Asleep on not_full: ${inPlace('not_full')}. Asleep on not_empty: ${inPlace('not_empty')}. Outside: ${inPlace('outside')}.`}
    >
      <Platform place="lock" />
      <text className="lock-name" y="-36">
        {holder ? `lock: held by ${holder}` : 'lock: free'}
      </text>
      <Platform place="not_empty" label={NAME.not_empty} />
      <Platform place="not_full" label={NAME.not_full} />
      <Platform place="outside" label={NAME.outside} />
      {Array.from({ length: capacity }, (_, slot) => {
        const [x, y] = slotAt(slot);
        return (
          <polygon
            key={slot}
            className="slot"
            points={points(
              iso(x - 14, y - 14),
              iso(x + 14, y - 14),
              iso(x + 14, y + 14),
              iso(x - 14, y + 14),
            )}
          />
        );
      })}
      <text className="slot-name" x={iso(66, 28)[0]} y={iso(66, 28)[1] - 26}>
        {frame.queue.length ? '' : 'empty'}
      </text>
      {threads.map((thread) => {
        const asleep = frame.places[thread]!.startsWith('not_');
        return (
          <g
            key={thread}
            className={`pawn ${thread.startsWith('P') ? 'producer' : 'consumer'}${asleep ? ' asleep' : ''}`}
            style={at(iso(...stand(thread)))}
          >
            <ellipse className="shadow" rx="15" ry="7.5" />
            <path d="M-12 -2V-22A12 8 0 0 1 12 -22V-2A12 6 0 0 1 -12 -2Z" />
            <circle cy="-33" r="8" />
            <text y="-9">{thread}</text>
            {asleep && (
              <text className="zzz" x="24" y="-24">
                zz
              </text>
            )}
          </g>
        );
      })}
      {items.map((item) => {
        const where = frame.items[item];
        if (!where) return null;
        let spot: [number, number];
        if ('slot' in where) spot = iso(...slotAt(where.slot));
        else {
          const [x, y] = iso(...stand(where.thread));
          spot = [x, y - 44];
        }
        return (
          <g key={item} className="item" style={at(spot)}>
            <g transform="translate(0 -12)">
              <Box side={24} height={18} />
            </g>
            <text y="-14">{item}</text>
          </g>
        );
      })}
    </svg>
  );
}
