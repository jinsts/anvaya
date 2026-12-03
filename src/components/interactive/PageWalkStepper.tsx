import { useEffect, useRef, useState } from 'react';
// Steps the tested paging model through one access at a time, level by level.
import {
  EXAMPLE,
  EXAMPLE_ACCESSES,
  LEVELS,
  describe,
  hex,
  walk,
  type Entry,
  type Result,
} from '../../../labs/operating-systems-runtime-internals/page-tables/paging';

const WALKS = EXAMPLE_ACCESSES.map(({ label, access }) => ({
  label,
  access,
  ...walk(EXAMPLE, access),
}));
const KINDS = {
  physical: 'a physical address',
  'not-present': 'a fault: entry not present',
  protection: 'a fault: access not allowed',
} as const;
type Kind = keyof typeof KINDS;
const kindOf = (r: Result): Kind => ('physical' in r ? 'physical' : r.fault);

function rights(entry: Entry) {
  return `${entry.writable ? 'writable' : 'read-only'}, ${entry.user ? 'user' : 'kernel only'}`;
}
function target(entry: Entry | undefined, level: number) {
  if (!entry) return 'not present';
  if ('next' in entry) return `next table ${entry.next} (${rights(entry)})`;
  const size = level === 1 ? '4 KiB' : level === 2 ? '2 MiB' : '1 GiB';
  return `${size} frame ${hex(entry.frame)} (${rights(entry)})`;
}

export default function PageWalkStepper() {
  const [choice, setChoice] = useState(0);
  const [position, setPosition] = useState(0);
  const [prediction, setPrediction] = useState<Kind | ''>('');
  const nextButton = useRef<HTMLButtonElement>(null);
  const current = WALKS[choice]!;
  const done = position >= current.steps.length;
  useEffect(() => {
    if (position > 0) nextButton.current?.focus();
  }, [position]);

  function choose(index: number) {
    setChoice(index);
    setPosition(0);
    setPrediction('');
  }

  let story: string;
  if (position === 0)
    story = `CR3 holds the address of table ${EXAMPLE.root}. Predict how this access ends, then step.`;
  else {
    const step = current.steps[position - 1]!;
    story = `Level ${step.level}: index ${step.index} in table ${step.table} → ${target(step.entry, step.level)}.`;
    if (done) {
      story += ` Result: ${describe(current.result)}.`;
      if (prediction)
        story +=
          prediction === kindOf(current.result)
            ? ' Your prediction was correct.'
            : ` You predicted ${KINDS[prediction]}.`;
    }
  }

  return (
    <section
      className="array-explorer walk-stepper"
      aria-label="Interactive page-walk stepper"
    >
      <div className="explorer-heading">
        <div>
          <span className="eyebrow">Page-walk stepper</span>
          <h3>Translate one address, one level at a time.</h3>
        </div>
        <button type="button" onClick={() => choose(choice)}>
          Reset
        </button>
      </div>
      <p className="explorer-caption">
        Tested model · an illustrative address space · manual steps
      </p>
      <fieldset className="operation-controls">
        <legend>Access</legend>
        <label>
          Access to translate
          <select
            value={choice}
            onChange={(e) => choose(Number(e.target.value))}
          >
            {WALKS.map((w, index) => (
              <option key={w.label} value={index}>
                {w.label}
              </option>
            ))}
          </select>
        </label>
        {position === 0 && (
          <label>
            Predict: this access ends in…
            <select
              value={prediction}
              onChange={(e) => setPrediction(e.target.value as Kind | '')}
            >
              <option value="">Predict…</option>
              {(Object.keys(KINDS) as Kind[]).map((k) => (
                <option key={k} value={k}>
                  {KINDS[k]}
                </option>
              ))}
            </select>
          </label>
        )}
      </fieldset>
      <ol className="walk-levels" aria-label="Levels walked">
        {LEVELS.map((level, index) => {
          const step = current.steps[index];
          const read = step && index < position;
          return (
            <li
              key={level}
              className={
                read ? 'done' : index === position && !done ? 'next' : ''
              }
              aria-current={index === position && !done ? 'step' : undefined}
            >
              <strong>Level {level}</strong>{' '}
              {read ? (
                <span>
                  {step.table}[{step.index}] → {target(step.entry, level)}
                </span>
              ) : (
                <span className="walk-pending">
                  {done ? 'not read: the walk ended above' : 'not read yet'}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <div className="operation-story">
        <div role="status" aria-live="polite" aria-atomic="true">
          <strong>
            {done ? 'Walk finished' : `Level ${LEVELS[position]}`}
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
              Read next level
            </button>
          ) : (
            <button type="button" onClick={() => choose(choice)}>
              Walk again
            </button>
          )}
        </div>
      </div>
      <noscript>
        <p>
          The stepper needs JavaScript. The table after it lists every walk,
          level by level.
        </p>
      </noscript>
    </section>
  );
}
