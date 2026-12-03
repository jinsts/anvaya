import { useEffect, useRef, useState } from 'react';
// Steps the tested tricolor-marking model through the lesson's example, with
// the write barrier off or on.
import {
  EXAMPLE,
  exampleSteps,
  mark,
} from '../../../labs/operating-systems-runtime-internals/gc-designs/mark';

const OBJECTS = Object.keys(EXAMPLE.heap).sort();

export default function MarkStepper() {
  const [barrier, setBarrier] = useState(false);
  const [position, setPosition] = useState(0);
  const [prediction, setPrediction] = useState('');
  const nextButton = useRef<HTMLButtonElement>(null);
  const steps = exampleSteps(barrier);
  const outcome = mark(EXAMPLE.heap, EXAMPLE.roots, EXAMPLE.writes, barrier);
  const current = steps[position]!;
  const done = position >= steps.length - 1;
  useEffect(() => {
    if (position > 0) nextButton.current?.focus();
  }, [position]);
  function reset(nextBarrier = barrier) {
    setBarrier(nextBarrier);
    setPosition(0);
    setPrediction('');
  }
  let story = current.event + '.';
  if (done) {
    const fate = outcome.lost.includes('C')
      ? 'freed while A still points to it'
      : 'kept';
    story += ` Marking is over: kept ${outcome.survivors.join(', ')}; C is ${fate}.`;
    if (prediction)
      story +=
        (prediction === 'kept') === !outcome.lost.includes('C')
          ? ' Your prediction was correct.'
          : ` You predicted ${prediction}.`;
  }
  return (
    <section
      className="array-explorer mark-stepper"
      aria-label="Interactive marking stepper"
    >
      <div className="explorer-heading">
        <div>
          <span className="eyebrow">Marking stepper</span>
          <h3>Tricolor marking while the program moves a pointer.</h3>
        </div>
        <button type="button" onClick={() => reset()}>
          Reset
        </button>
      </div>
      <p className="explorer-caption">
        Tested model · roots {EXAMPLE.roots.join(', ')} · manual steps
      </p>
      {position === 0 && (
        <fieldset className="operation-controls">
          <legend>Before stepping</legend>
          <label className="barrier-toggle">
            <input
              type="checkbox"
              checked={barrier}
              onChange={(e) => reset(e.target.checked)}
            />{' '}
            Write barrier on
          </label>
          <label>
            Predict: is C kept or freed?
            <select
              value={prediction}
              onChange={(e) => setPrediction(e.target.value)}
            >
              <option value="">Predict…</option>
              <option value="kept">kept</option>
              <option value="freed">freed</option>
            </select>
          </label>
        </fieldset>
      )}
      <ul className="mark-objects" aria-label="Objects">
        {OBJECTS.map((id) => (
          <li key={id} data-color={current.colors[id]}>
            <strong>{id}</strong> {current.colors[id]}
            <span className="mark-slots">
              {' '}
              → {EXAMPLE.heap[id]!.filter(Boolean).join(', ') || 'nothing'}
              {' at start'}
            </span>
          </li>
        ))}
      </ul>
      <p className="mark-worklist">
        <strong>Worklist</strong> {current.worklist.join(', ') || 'empty'}
      </p>
      <div className="operation-story">
        <div role="status" aria-live="polite" aria-atomic="true">
          <strong>
            Step {position + 1} of {steps.length}
            {barrier ? ' · barrier on' : ' · barrier off'}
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
              Next step
            </button>
          ) : (
            <button type="button" onClick={() => reset()}>
              Run again
            </button>
          )}
        </div>
      </div>
      <noscript>
        <p>
          The stepper needs JavaScript. The lists after it give the same steps
          with and without the barrier.
        </p>
      </noscript>
    </section>
  );
}
