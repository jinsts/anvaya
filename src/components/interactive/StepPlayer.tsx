import { useEffect, useState } from 'react';

/** Time on each step while playing; long enough to read one sentence. */
export const STEP_MS = 2600;

export interface Player {
  position: number;
  last: number;
  playing: boolean;
  go: (position: number) => void;
  toggle: () => void;
}

/**
 * Position in a trace of `last` steps, with optional playback. Playback only
 * starts on request and stops at the end and at `pauseAt`, where the learner
 * has a prediction to make. Any manual move stops it.
 */
export function useStepPlayer(last: number, pauseAt?: number): Player {
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      const next = Math.min(position + 1, last);
      setPosition(next);
      if (next === last || next === pauseAt) setPlaying(false);
    }, STEP_MS);
    return () => clearTimeout(timer);
  }, [playing, position, last, pauseAt]);
  return {
    position,
    last,
    playing,
    go(next) {
      setPlaying(false);
      setPosition(Math.max(0, Math.min(next, last)));
    },
    toggle() {
      if (!playing && position === last) setPosition(0);
      setPlaying(!playing);
    },
  };
}

interface Props {
  player: Player;
  /** What the current step is, read out by the scrubber. */
  label: string;
  /** Named places to jump to, in order. */
  chapters: { at: number; label: string }[];
}

/** Back, play, next, a scrubber and chapter buttons for a `Player`. */
export default function StepPlayer({ player, label, chapters }: Props) {
  const { position, last, playing, go, toggle } = player;
  const ended = position === last;
  const current = chapters.findLastIndex((c) => c.at <= position);
  return (
    <div className="step-player" role="group" aria-label="Step controls">
      <ol className="step-chapters">
        {chapters.map((c, i) => (
          <li key={c.at}>
            <button
              type="button"
              className={i < current ? 'done' : undefined}
              aria-current={i === current ? 'step' : undefined}
              onClick={() => go(c.at)}
            >
              <span aria-hidden="true">{i < current ? '✓' : i + 1}</span>{' '}
              {c.label}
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
        aria-valuetext={`${position} of ${last}: ${label}`}
        onChange={(e) => go(Number(e.target.value))}
      />
      <div className="step-buttons">
        {/* aria-disabled keeps focus on a button that reaches the end. */}
        <button
          type="button"
          aria-disabled={position === 0}
          onClick={() => go(position - 1)}
        >
          Back
        </button>
        <button type="button" onClick={toggle}>
          {playing ? 'Pause' : ended ? 'Replay' : 'Play'}
        </button>
        <button
          type="button"
          className="primary-control"
          aria-disabled={ended}
          onClick={() => go(position + 1)}
        >
          Next
        </button>
        <span className="step-count">
          {position} / {last}
        </span>
      </div>
    </div>
  );
}
