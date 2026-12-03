import { useEffect, useRef, useState } from 'react';
// Steps the tested toy allocator through the lesson's ten operations.
import {
  STEPPED,
  STEPPED_LIMIT,
  describeOp,
  hex,
  steps,
  type PageView,
} from '../../../labs/operating-systems-runtime-internals/allocators/heap';

const STEPS = steps(STEPPED, STEPPED_LIMIT);
const CHOICES = ['0', '4096', '8192'];

function Page({ page }: { page: PageView }) {
  if (page.kind === 'large')
    return (
      <li className="heap-page large">
        <span className="heap-page-name">
          {hex(page.address)} · large block, own pages
        </span>
      </li>
    );
  const live = page.slots.filter(Boolean);
  return (
    <li className="heap-page">
      <span className="heap-page-name">
        {hex(page.address)} · {page.kind}-byte slots · {live.length} of{' '}
        {page.slots.length} in use
      </span>
      <span className="heap-slots" aria-hidden="true">
        {page.slots.map((id, i) => (
          <span key={i} className={id ? 'used' : ''}>
            {id ?? ''}
          </span>
        ))}
      </span>
      <span className="sr-only">In use: {live.join(', ') || 'none'}.</span>
    </li>
  );
}

export default function HeapStepper() {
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

  let story = 'No memory yet. Predict, then step.';
  if (current) {
    const o = current.op;
    story =
      o.op === 'alloc'
        ? `${describeOp(o)}: at ${current.address === null || current.address === undefined ? 'nothing' : hex(current.address)}.`
        : `${describeOp(o)}.`;
    story += ` Held ${current.held} bytes for ${current.live} live.`;
    if (done && prediction)
      story +=
        prediction === String(current.held)
          ? ' Your prediction was correct.'
          : ` You predicted ${prediction} bytes.`;
  }

  return (
    <section
      className="array-explorer heap-stepper"
      aria-label="Interactive allocator stepper"
    >
      <div className="explorer-heading">
        <div>
          <span className="eyebrow">Allocator stepper</span>
          <h3>Malloc and free, one call at a time.</h3>
        </div>
        <button type="button" onClick={reset}>
          Reset
        </button>
      </div>
      <p className="explorer-caption">
        Tested model · a toy size-class allocator · manual steps
      </p>
      {position === 0 && (
        <fieldset className="operation-controls">
          <legend>Before stepping</legend>
          <label>
            Predict: after the last free, how many bytes does the allocator
            hold?
            <select
              value={prediction}
              onChange={(e) => setPrediction(e.target.value)}
            >
              <option value="">Predict…</option>
              {CHOICES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </fieldset>
      )}
      <ol className="heap-ops" aria-label="Operations">
        {STEPS.map((s, index) => (
          <li
            key={index}
            className={
              index < position ? 'done' : index === position ? 'next' : ''
            }
            aria-current={index === position ? 'step' : undefined}
          >
            {describeOp(s.op)}
          </li>
        ))}
      </ol>
      <ul className="heap-pages" aria-label="Pages the allocator holds">
        {(current?.pages ?? []).map((p) => (
          <Page key={p.address} page={p} />
        ))}
        {(current?.pages.length ?? 0) === 0 && (
          <li className="heap-empty">No pages held.</li>
        )}
      </ul>
      <div className="operation-story">
        <div role="status" aria-live="polite" aria-atomic="true">
          <strong>
            {done
              ? 'Program finished'
              : `Call ${position + 1} of ${STEPS.length}`}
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
              Next call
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
          The stepper needs JavaScript. The table after it lists the same calls
          and what the allocator held after each.
        </p>
      </noscript>
    </section>
  );
}
