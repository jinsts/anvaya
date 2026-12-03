import { useEffect, useRef, useState } from 'react';
// Steps the tested bounded-queue model through the lesson's example.
import {
  EXAMPLE,
  EXAMPLE_CAPACITY,
  describeEvent,
  steps,
} from '../../../labs/operating-systems-runtime-internals/condition-variables/queue';

const STEPS = steps(EXAMPLE, EXAMPLE_CAPACITY);
const THREADS = [...new Set(EXAMPLE.map((e) => e.thread))];

export default function QueueStepper() {
  const [position, setPosition] = useState(0);
  const [prediction, setPrediction] = useState('');
  const nextButton = useRef<HTMLButtonElement>(null);
  const current = STEPS[position - 1];
  const done = position >= STEPS.length;
  useEffect(() => {
    if (position > 0) nextButton.current?.focus();
  }, [position]);
  function reset() {
    setPosition(0);
    setPrediction('');
  }
  // The prediction is checked at the fifth event, C2's take.
  const checkAt = 5;
  let story = `A queue with room for ${EXAMPLE_CAPACITY} item. Predict, then step.`;
  if (current) {
    story = `${describeEvent(current.event)}: ${current.completed.length ? `completes ${current.completed.join(', ')}` : 'blocks'}.`;
    if (position === checkAt && prediction)
      story += current.blocked.includes(prediction)
        ? ' Your prediction was correct.'
        : ` You predicted ${prediction}; blocked now: ${current.blocked.join(', ') || 'nobody'}.`;
  }
  const queue = current?.queue ?? [];
  const blocked = current?.blocked ?? [];
  return (
    <section
      className="array-explorer queue-stepper"
      aria-label="Interactive queue stepper"
    >
      <div className="explorer-heading">
        <div>
          <span className="eyebrow">Queue stepper</span>
          <h3>Producers and consumers on a full and an empty queue.</h3>
        </div>
        <button type="button" onClick={reset}>
          Reset
        </button>
      </div>
      <p className="explorer-caption">
        Tested model · capacity {EXAMPLE_CAPACITY} · manual steps
      </p>
      {position === 0 && (
        <fieldset className="operation-controls">
          <legend>Before stepping</legend>
          <label>
            Predict: who is blocked right after C2 takes?
            <select
              value={prediction}
              onChange={(e) => setPrediction(e.target.value)}
            >
              <option value="">Predict…</option>
              {THREADS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        </fieldset>
      )}
      <ol className="queue-events" aria-label="Events">
        {STEPS.map((s, i) => (
          <li
            key={i}
            className={i < position ? 'done' : i === position ? 'next' : ''}
            aria-current={i === position ? 'step' : undefined}
          >
            {describeEvent(s.event)}
          </li>
        ))}
      </ol>
      <div className="queue-state">
        <p>
          <strong>Queue</strong>{' '}
          {Array.from({ length: EXAMPLE_CAPACITY }, (_, i) => (
            <span key={i} className="queue-slot">
              {queue[i] ?? 'empty'}
            </span>
          ))}
        </p>
        <p>
          <strong>Blocked</strong> {blocked.join(', ') || 'nobody'}
        </p>
      </div>
      <div className="operation-story">
        <div role="status" aria-live="polite" aria-atomic="true">
          <strong>
            {done
              ? 'All events done'
              : `Event ${position + 1} of ${STEPS.length}`}
          </strong>
          <p>{story}</p>
        </div>
        <div className="prediction-controls">
          {!done ? (
            <button
              type="button"
              ref={nextButton}
              className="primary-control"
              onClick={() => setPosition(position + 1)}
            >
              Next event
            </button>
          ) : (
            <button type="button" onClick={reset}>
              Run again
            </button>
          )}
        </div>
      </div>
      <noscript>
        <p>
          The stepper needs JavaScript. The list after it gives the same events
          with the queue and the blocked threads after each.
        </p>
      </noscript>
    </section>
  );
}
