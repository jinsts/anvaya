import { useMemo, useState } from 'react';
// Plays the tested lock trace of the lesson's example beside the C it follows.
import {
  EXAMPLE,
  EXAMPLE_CAPACITY,
  describeEvent,
} from '../../../labs/operating-systems-runtime-internals/condition-variables/queue';
import {
  trace,
  type Action,
} from '../../../labs/operating-systems-runtime-internals/condition-variables/trace';
import QueueScene from './QueueScene';
import StepPlayer, { useStepPlayer } from './StepPlayer';

const FRAMES = trace(EXAMPLE, EXAMPLE_CAPACITY);
const THREADS = [...new Set(EXAMPLE.map((e) => e.thread))];
const ITEMS = EXAMPLE.flatMap((e) => (e.op === 'put' ? [e.item] : []));
const CHAPTERS = EXAMPLE.map((e, i) => ({
  at: FRAMES.findIndex((f) => f.event === i),
  label: describeEvent(e),
}));
/** The prediction is about the fifth event, C2's take. */
const ASKED = 4;
const PAUSE_AT = CHAPTERS[ASKED]!.at - 1;
const REVEAL_AT = FRAMES.findLastIndex((f) => f.event === ASKED);

/** The text of put or take in buffer.c, and the line each action runs. */
function listing(source: string, op: 'put' | 'take') {
  const start = source.search(new RegExp(`^static \\w+ ${op}\\(`, 'm'));
  const lines = source
    .slice(start, source.indexOf('\n}', start) + 2)
    .split('\n');
  const find = (text: string) => lines.findIndex((l) => l.includes(text));
  const at: Record<Action, number> = {
    check: find('while (count'),
    wait: find('pthread_cond_wait'),
    move: find(op === 'put' ? '= value;' : 'long value ='),
    signal: find('pthread_cond_signal'),
  };
  return { op, lines, at };
}

export default function QueueStepper({ source }: { source: string }) {
  const listings = useMemo(
    () => [listing(source, 'put'), listing(source, 'take')],
    [source],
  );
  const [prediction, setPrediction] = useState('');
  const player = useStepPlayer(FRAMES.length - 1, PAUSE_AT);
  const { position, playing, last } = player;
  const frame = FRAMES[position]!;
  const shown = frame.op ?? 'put';

  let verdict = '';
  if (position === REVEAL_AT && prediction)
    verdict = frame.blocked.includes(prediction)
      ? ' Your prediction was correct.'
      : ` You predicted ${prediction}; asleep now: ${frame.blocked.join(', ') || 'nobody'}.`;
  const heading =
    position === 0
      ? 'Before the first event'
      : `Event ${frame.event + 1} of ${EXAMPLE.length}: ${describeEvent(EXAMPLE[frame.event]!)}`;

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
        <button
          type="button"
          onClick={() => {
            player.go(0);
            setPrediction('');
          }}
        >
          Reset
        </button>
      </div>
      <p className="explorer-caption">
        Tested model · a queue with room for {EXAMPLE_CAPACITY} item · a woken
        thread always gets the lock next
      </p>
      <div className="queue-stage">
        <QueueScene
          frame={frame}
          threads={THREADS}
          items={ITEMS}
          capacity={EXAMPLE_CAPACITY}
        />
        <div className="queue-listings">
          {listings.map(({ op, lines, at }) => {
            const active = frame.action && op === shown ? at[frame.action] : -1;
            return (
              <div key={op} className={op === shown ? 'shown' : undefined}>
                <p>
                  {frame.thread ? `${frame.thread} runs ` : ''}
                  <code>{op}</code> in buffer.c
                </p>
                <ol aria-label={`${op} in buffer.c`}>
                  {lines.map((line, i) => (
                    <li key={i} aria-current={i === active || undefined}>
                      <code>{line}</code>
                    </li>
                  ))}
                </ol>
              </div>
            );
          })}
        </div>
      </div>
      <div className="operation-story">
        {/* Playback would interrupt itself; the last step is announced. */}
        <div
          role="status"
          aria-live={playing ? 'off' : 'polite'}
          aria-atomic="true"
        >
          <strong>{heading}</strong>
          <p>
            {frame.text}
            {verdict}
            {position === last && ' All events are done.'}
          </p>
        </div>
      </div>
      <StepPlayer player={player} label={frame.text} chapters={CHAPTERS} />
      {position < REVEAL_AT && (
        <fieldset className="operation-controls">
          <legend>Play stops before C2 takes, so you can predict</legend>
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
      <noscript>
        <p>
          The stepper needs JavaScript. The list after it gives the same events
          and steps, with the queue and the blocked threads after each event.
        </p>
      </noscript>
    </section>
  );
}
