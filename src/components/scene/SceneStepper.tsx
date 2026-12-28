import { useEffect, useMemo, useRef, useState } from 'react';
import { describeFrame, type Scene } from '../../lib/scene';
import SceneCanvas from './SceneCanvas';
import { between, spots, viewBox, type Spot } from './layout';

/** Time on each step while playing; long enough to read a short sentence. */
export const STEP_MS = 2800;
const MOVE_MS = 650;

const still = () =>
  typeof matchMedia !== 'function' ||
  typeof requestAnimationFrame !== 'function' ||
  matchMedia('(prefers-reduced-motion: reduce)').matches;

const ICONS = {
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  play: 'M8 5v14l11-7z',
  pause: 'M8 5v14M16 5v14',
  replay: 'M4 12a8 8 0 1 0 2.5-5.8M4 4v4.5h4.5',
};
const Icon = ({ name }: { name: keyof typeof ICONS }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path d={ICONS[name]} />
  </svg>
);

export default function SceneStepper({ scene }: { scene: Scene }) {
  const { frames, chapters, listings = [] } = scene;
  const last = frames.length - 1;
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const box = useMemo(() => viewBox(scene), [scene]);
  const targets = useMemo(() => frames.map(spots), [frames]);
  const frame = frames[position]!;
  const answered = answers[position];

  // Movement: `shown` is where every piece is now, on its way to the frame.
  const [shown, setShown] = useState<{
    at: Map<string, Spot>;
    from: number;
    t: number;
  }>(() => ({ at: targets[0]!, from: 0, t: 1 }));
  const current = useRef(shown.at);
  const raf = useRef(0);

  function go(next: number) {
    const target = Math.max(0, Math.min(next, last));
    if (target === position) return;
    cancelAnimationFrame?.(raf.current);
    setPosition(target);
    const start = current.current;
    const goal = targets[target]!;
    if (still()) {
      current.current = goal;
      setShown({ at: goal, from: target, t: 1 });
      return;
    }
    const hops = new Set(frames[target]!.blocks.map((b) => b.id));
    let began: number | undefined;
    const place = (t: number) => {
      current.current = between(start, goal, t, hops);
      setShown({ at: current.current, from: position, t });
    };
    const tick = (now: number) => {
      began ??= now;
      const t = Math.min(1, (now - began) / MOVE_MS);
      place(t);
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    place(0);
    raf.current = requestAnimationFrame(tick);
  }
  function move(next: number) {
    setPlaying(false);
    go(next);
  }
  const advance = useRef(() => {});
  useEffect(() => {
    advance.current = () => {
      go(position + 1);
      if (position + 1 >= last || frames[position + 1]!.ask) setPlaying(false);
    };
  });
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => advance.current(), STEP_MS);
    return () => clearTimeout(timer);
  }, [playing, position]);
  useEffect(() => () => cancelAnimationFrame?.(raf.current), []);

  function toggle() {
    if (!playing && position === last) go(0);
    setPlaying(!playing);
  }

  // Blocks the last frame had and this one does not fade out as they leave.
  const leaving =
    shown.t < 1
      ? frames[shown.from]!.blocks.flatMap((block) => {
          const spot = targets[shown.from]!.get(block.id)!;
          return shown.at.has(block.id)
            ? []
            : [{ block, spot: { ...spot, opacity: 1 - shown.t } }];
        })
      : [];
  const lines = new Set(frame.at ?? []);
  const listing = Math.max(
    0,
    listings.findIndex((l) => l.lines.some(([id]) => id && lines.has(id))),
  );
  const starts = chapters.map((_, i) =>
    frames.findIndex((f) => f.chapter === i),
  );
  const ended = position === last;
  const heading = chapters[frame.chapter]!;

  return (
    <section className="scene" aria-label={`Animated steps: ${scene.title}`}>
      <header className="scene-head">
        <h3>{scene.title}</h3>
        <p>{scene.note}</p>
      </header>
      <div className="scene-stage">
        {frame.stats && (
          <dl className="scene-stats">
            {Object.entries(frame.stats).map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
        <SceneCanvas
          frame={frame}
          leaving={leaving}
          at={shown.t < 1 ? shown.at : targets[position]!}
          box={box}
          label={describeFrame(frame)}
        />
      </div>
      <div className="scene-controls" role="group" aria-label="Step controls">
        <ol className="scene-chapters">
          {chapters.map((name, i) => (
            <li key={name}>
              <button
                type="button"
                className={i < frame.chapter ? 'done' : undefined}
                aria-current={i === frame.chapter ? 'step' : undefined}
                onClick={() => move(starts[i]!)}
              >
                <span aria-hidden="true">
                  {i < frame.chapter ? '✓' : i + 1}
                </span>
                {name}
              </button>
            </li>
          ))}
        </ol>
        <input
          type="range"
          min={0}
          max={last}
          value={position}
          aria-label="Step"
          aria-valuetext={`${position + 1} of ${frames.length}: ${frame.text}`}
          onChange={(e) => move(Number(e.target.value))}
        />
        <div className="scene-buttons">
          {/* aria-disabled keeps focus on a button that reaches the end. */}
          <button
            type="button"
            aria-disabled={position === 0}
            onClick={() => move(position - 1)}
          >
            <Icon name="back" /> Back
          </button>
          <button type="button" onClick={toggle}>
            <Icon name={playing ? 'pause' : ended ? 'replay' : 'play'} />
            {playing ? 'Pause' : ended ? 'Replay' : 'Play'}
          </button>
          <button
            type="button"
            className="primary-control"
            aria-disabled={ended}
            onClick={() => move(position + 1)}
          >
            Next <Icon name="next" />
          </button>
          <span className="scene-count">
            {position + 1} / {frames.length}
          </span>
        </div>
      </div>
      <div className={`scene-body${listings.length ? ' has-code' : ''}`}>
        <div className="scene-story">
          {/* Playback would interrupt itself, so only its last step speaks. */}
          <div
            role="status"
            aria-live={playing ? 'off' : 'polite'}
            aria-atomic="true"
          >
            <strong>{heading}</strong>
            <p>{frame.text}</p>
          </div>
          {frame.ask && (
            <fieldset className="scene-ask">
              <legend>{frame.ask.question}</legend>
              {frame.ask.options.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={answered === option}
                  onClick={() => setAnswers({ ...answers, [position]: option })}
                >
                  {option}
                </button>
              ))}
              <p role="status">
                {answered &&
                  `${answered === frame.ask.answer ? 'Correct.' : `Not quite: ${frame.ask.answer}.`} ${frame.ask.why}`}
              </p>
            </fieldset>
          )}
        </div>
        {listings.length > 0 && (
          <div className="scene-code">
            {listings.map((l, i) => (
              <div
                key={l.title}
                className={i === listing ? 'shown' : undefined}
              >
                <p>{l.title}</p>
                <ol aria-label={l.title}>
                  {l.lines.map(([id, text], k) => (
                    <li
                      key={k}
                      aria-current={(id !== '' && lines.has(id)) || undefined}
                    >
                      <code>{text || ' '}</code>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
