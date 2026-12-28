import { useEffect, useRef, useState } from 'react';
// Runs the lesson's tested TCP state model; the learner picks every event.
import {
  LIFE,
  possible,
  run,
  type Action,
  type Event,
  type Segment,
  type Side,
} from '../../../labs/computer-networking/tcp-connections/model';

const START: Event[] = LIFE.slice(0, 1);
const SIDES: Side[] = ['client', 'server'];
/** In the order of the buttons. */
const LABEL: [Action, string][] = [
  ['receive', 'Deliver'],
  ['lose', 'Lose'],
  ['listen', 'Listen'],
  ['connect', 'Connect'],
  ['close', 'Close'],
  ['abort', 'Abort'],
  ['resend', 'Timer: repeat'],
  ['expire', 'Time is up'],
];
const PAST: Partial<Record<Action, string>> = {
  listen: 'listens',
  connect: 'connects',
  close: 'closes',
  abort: 'aborts',
  resend: 'repeats its last segment',
  expire: 'has waited long enough',
};

export default function ConnectionExplorer() {
  const [events, setEvents] = useState<Event[]>(START);
  const story = useRef<HTMLDivElement>(null);
  // A pressed button can disappear with its event: keep the keyboard here.
  const acted = useRef(false);
  useEffect(() => {
    if (acted.current && document.activeElement === document.body)
      story.current?.focus();
  }, [events]);
  function change(next: Event[]) {
    acted.current = true;
    setEvents(next);
  }
  const steps = run(events);
  const last = steps.at(-1)!;
  const states = last.states;
  // What is still on its way to each side, oldest first.
  const arriving: Record<Side, Segment[]> = { client: [], server: [] };
  for (const { event, arrived, sent } of steps) {
    if (arrived) arriving[event[0]].shift();
    if (sent) arriving[event[0] === 'client' ? 'server' : 'client'].push(sent);
  }

  function describe() {
    if (events.length === START.length)
      return 'The server listens. Choose what happens next.';
    const [side, action] = last.event;
    const what =
      action === 'receive'
        ? `gets the ${last.arrived!.kind}`
        : action === 'lose'
          ? `never gets the ${last.arrived!.kind}`
          : PAST[action];
    const goal =
      states[0] === 'TIME-WAIT' && states[1] === 'TIME-WAIT'
        ? ' Both ends are in TIME-WAIT.'
        : '';
    return `The ${side} ${what}${last.sent ? ` and sends ${last.sent.kind}` : ''}. Client: ${states[0]}. Server: ${states[1]}.${goal}`;
  }

  return (
    <section
      className="array-explorer connection-explorer"
      aria-label="Interactive TCP connection"
    >
      <div className="explorer-heading">
        <div>
          <span className="eyebrow">Connection explorer</span>
          <h3>Decide what happens next at either end.</h3>
        </div>
        <button type="button" onClick={() => change(START)}>
          Reset
        </button>
      </div>
      <p className="explorer-caption">
        Tested model · a segment travels until you deliver or lose it
      </p>
      <div className="tcp-ends">
        {SIDES.map((side, i) => {
          const allowed = possible(events, side);
          return (
            <fieldset key={side} className="tcp-end">
              <legend>{side === 'client' ? 'Client' : 'Server'}</legend>
              <strong className="tcp-state">{states[i]}</strong>
              <p className="tcp-arriving">
                On its way here:{' '}
                {arriving[side].length === 0
                  ? 'nothing'
                  : arriving[side].map((s) => s.kind).join(', then ')}
              </p>
              <div className="tcp-actions">
                {LABEL.filter(([action]) => allowed.includes(action)).map(
                  ([action, label]) => (
                    <button
                      key={action}
                      type="button"
                      aria-label={`${side}: ${label}${
                        action === 'receive' || action === 'lose'
                          ? ` ${arriving[side][0]!.kind}`
                          : ''
                      }`}
                      onClick={() => change([...events, [side, action]])}
                    >
                      {label}
                      {(action === 'receive' || action === 'lose') &&
                        ` ${arriving[side][0]!.kind}`}
                    </button>
                  ),
                )}
              </div>
            </fieldset>
          );
        })}
      </div>
      <div className="operation-story" ref={story} tabIndex={-1}>
        <div role="status" aria-live="polite" aria-atomic="true">
          <strong>Event {events.length - START.length}</strong>
          <p>{describe()}</p>
        </div>
        <div className="prediction-controls">
          <button
            type="button"
            disabled={events.length === START.length}
            onClick={() => change(events.slice(0, -1))}
          >
            Undo
          </button>
        </div>
      </div>
      <noscript>
        <p>
          The explorer needs JavaScript. The state diagram before it shows the
          same changes, and the answer after it draws one route.
        </p>
      </noscript>
    </section>
  );
}
