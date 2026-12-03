import { useEffect, useRef, useState } from 'react';
// Steps the tested G-M-P model through the lesson's example: eight
// goroutines created on P0, four Ps, stealing on.
import {
  EXAMPLE,
  scheduleGs,
} from '../../../labs/operating-systems-runtime-internals/go-scheduler/gmp';

const RUN = scheduleGs(EXAMPLE, 4);
const EVENTS = RUN.events;
const PS = [0, 1, 2, 3];
const ANSWER = RUN.runs.find((r) => r.g === 'g8')!.p;

export default function GmpStepper() {
  const [position, setPosition] = useState(0);
  const [prediction, setPrediction] = useState('');
  const nextButton = useRef<HTMLButtonElement>(null);
  const done = position >= EVENTS.length;
  const current = EVENTS[position - 1];
  const queues =
    current?.queues ??
    PS.map((p) => (p === 0 ? EXAMPLE.map((g) => g.name) : []));
  useEffect(() => {
    if (position > 0) nextButton.current?.focus();
  }, [position]);
  function reset() {
    setPosition(0);
    setPrediction('');
  }
  let story = 'Eight goroutines wait in P0’s queue. Predict, then step.';
  if (current) story = `At time ${current.at}: ${current.text}.`;
  if (done) {
    story += ` All done at time ${RUN.finish}; g8 ran on P${ANSWER}.`;
    if (prediction)
      story +=
        prediction === `P${ANSWER}`
          ? ' Your prediction was correct.'
          : ` You predicted ${prediction}.`;
  }
  return (
    <section
      className="array-explorer gmp-stepper"
      aria-label="Interactive G-M-P stepper"
    >
      <div className="explorer-heading">
        <div>
          <span className="eyebrow">G-M-P stepper</span>
          <h3>Four Ps share goroutines created on one.</h3>
        </div>
        <button type="button" onClick={reset}>
          Reset
        </button>
      </div>
      <p className="explorer-caption">
        Tested model · 4 Ps · 8 goroutines of 5 units · manual steps
      </p>
      {position === 0 && (
        <fieldset className="operation-controls">
          <legend>Before stepping</legend>
          <label>
            Predict: which P runs g8?
            <select
              value={prediction}
              onChange={(e) => setPrediction(e.target.value)}
            >
              <option value="">Predict…</option>
              {PS.map((p) => (
                <option key={p} value={`P${p}`}>
                  P{p}
                </option>
              ))}
            </select>
          </label>
        </fieldset>
      )}
      <ul className="gmp-queues" aria-label="Local run queues">
        {PS.map((p) => (
          <li key={p}>
            <strong>P{p}</strong>{' '}
            {queues[p]!.length ? queues[p]!.join(' ') : 'empty'}
          </li>
        ))}
      </ul>
      <div className="operation-story">
        <div role="status" aria-live="polite" aria-atomic="true">
          <strong>
            {done
              ? 'All events done'
              : `Event ${position + 1} of ${EVENTS.length}`}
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
          The stepper needs JavaScript. The list after it gives the same events.
        </p>
      </noscript>
    </section>
  );
}
