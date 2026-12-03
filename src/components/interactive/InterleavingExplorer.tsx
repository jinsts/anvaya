import { useEffect, useRef, useState } from 'react';
// Lets the learner be the scheduler: choose which worker takes its next step
// in the tested race model, and collect the outcomes reached.
import {
  BOOKING,
  LOCKED_BOOKING,
  canRun,
  describeStep,
  explore,
  initial,
  outcomeOf,
  run,
  type Program,
  type State,
} from '../../../labs/operating-systems-runtime-internals/race-conditions/race';

const VERSIONS: { label: string; program: Program }[] = [
  { label: 'Unlocked', program: BOOKING },
  { label: 'Locked', program: LOCKED_BOOKING },
];
const NAMES = ['A', 'B'];
const POSSIBLE = VERSIONS.map((v) => explore(v.program).map((o) => o.outcome));

export default function InterleavingExplorer() {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<State>(() =>
    initial(VERSIONS[0]!.program),
  );
  const [schedule, setSchedule] = useState('');
  const [found, setFound] = useState<string[][]>([[], []]);
  const [message, setMessage] = useState(
    'You are the scheduler. Choose which worker takes its next step.',
  );
  const focusAfter = useRef<HTMLButtonElement>(null);
  const program = VERSIONS[version]!.program;
  const runnable = program.threads.map((_, t) => canRun(program, state, t));
  const finished = runnable.every((r) => !r);
  useEffect(() => {
    if (finished) focusAfter.current?.focus();
  }, [finished]);

  function restart(v = version) {
    setVersion(v);
    setState(initial(VERSIONS[v]!.program));
    setSchedule('');
    setMessage(
      'You are the scheduler. Choose which worker takes its next step.',
    );
  }
  function step(t: number) {
    const next = run(program, state, t);
    const text = describeStep(program.threads[t]![state.pcs[t]!]!);
    setState(next);
    setSchedule(schedule + NAMES[t]);
    const done = program.threads.every((_, u) => !canRun(program, next, u));
    if (!done) {
      setMessage(`Worker ${NAMES[t]}: ${text}.`);
      return;
    }
    const outcome = outcomeOf(program, next);
    const seen = found[version]!;
    const fresh = !seen.includes(outcome);
    if (fresh) {
      const copy = found.map((f) => [...f]);
      copy[version]!.push(outcome);
      setFound(copy);
    }
    const oversold = outcome.startsWith('bookedA=1 bookedB=1');
    setMessage(
      `Worker ${NAMES[t]}: ${text}. Finished: ${outcome}${oversold ? ', the seat was sold twice' : ''}.${fresh ? ' A new outcome.' : ''}`,
    );
  }

  const seen = found[version]!;
  return (
    <section
      className="array-explorer race-explorer"
      aria-label="Interactive interleaving explorer"
    >
      <div className="explorer-heading">
        <div>
          <span className="eyebrow">Interleaving explorer</span>
          <h3>Schedule two workers booking the last seat.</h3>
        </div>
        <button type="button" onClick={() => restart()}>
          Restart
        </button>
      </div>
      <p className="explorer-caption">
        Tested model · each step indivisible · you choose the order
      </p>
      <fieldset className="operation-controls">
        <legend>Version</legend>
        <label>
          Program
          <select
            value={version}
            onChange={(e) => restart(Number(e.target.value))}
          >
            {VERSIONS.map((v, i) => (
              <option key={v.label} value={i}>
                {v.label}
              </option>
            ))}
          </select>
        </label>
      </fieldset>
      <div className="race-threads">
        {program.threads.map((steps, t) => (
          <div key={t} className="race-thread">
            <p>
              <strong>Worker {NAMES[t]}</strong>{' '}
              <span>r = {state.regs[t]!.r ?? 0}</span>
            </p>
            <ol aria-label={`Worker ${NAMES[t]}'s steps`}>
              {steps.map((s, i) => (
                <li
                  key={i}
                  className={
                    i < state.pcs[t]!
                      ? 'done'
                      : i === state.pcs[t]
                        ? 'next'
                        : ''
                  }
                  aria-current={i === state.pcs[t] ? 'step' : undefined}
                >
                  <code>{describeStep(s)}</code>
                </li>
              ))}
            </ol>
            <button
              type="button"
              className="primary-control"
              disabled={!runnable[t]}
              onClick={() => step(t)}
            >
              Step worker {NAMES[t]}
            </button>
          </div>
        ))}
      </div>
      <p className="race-shared">
        Shared:{' '}
        {Object.entries(state.shared)
          .map(([k, v]) => `${k} = ${v}`)
          .join(', ')}
        {Object.keys(state.holders).length > 0 &&
          ` · lock m held by worker ${NAMES[state.holders.m!]}`}
      </p>
      <div className="operation-story">
        <div role="status" aria-live="polite" aria-atomic="true">
          <strong>
            {finished
              ? `Schedule ${schedule}`
              : `Schedule so far: ${schedule || 'none'}`}
          </strong>
          <p>{message}</p>
          <p>
            Outcomes found: {seen.length}
            {seen.length > 0 && ` (${seen.join('; ')})`}
            {seen.length === POSSIBLE[version]!.length &&
              ', every outcome the model can reach'}
          </p>
        </div>
        <div className="prediction-controls">
          {finished && (
            <button type="button" ref={focusAfter} onClick={() => restart()}>
              Schedule again
            </button>
          )}
        </div>
      </div>
      <noscript>
        <p>
          The explorer needs JavaScript. The table after it lists every outcome
          with an example schedule.
        </p>
      </noscript>
    </section>
  );
}
