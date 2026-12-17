import {
  BALANCED_TEXT,
  BOUNDARY_OPS,
  LESSON_CAPACITY,
  LESSON_OPS,
  MISMATCH_TEXT,
  boundaryRun,
  bracketTrace,
  runStack,
  type Op,
} from './model';

// TypeScript 6 / Node 24. Each line comes from the tested model.
const list = (values: readonly number[]) => `[${values.join(', ')}]`;
const ops = (run: readonly Op[], popped: readonly number[]) => {
  let next = 0;
  return run
    .map((op) => (op === 'pop' ? `pop → ${popped[next++]}` : `push ${op}`))
    .join(', ');
};

export function stacksExample(): string {
  const reused = runStack(LESSON_OPS.slice(0, 5), LESSON_CAPACITY);
  const grown = runStack(LESSON_OPS, LESSON_CAPACITY);
  const half = boundaryRun('half');
  const quarter = boundaryRun('quarter');
  const balanced = bracketTrace(BALANCED_TEXT);
  const deepest = Math.max(...balanced.steps.map((step) => step.stack.length));
  const mismatch = bracketTrace(MISMATCH_TEXT).result;
  return [
    `${ops(LESSON_OPS.slice(0, 5), reused.popped)}: ${list(reused.stack)}, capacity ${reused.capacity}`,
    `${ops(LESSON_OPS.slice(5), [])}: ${list(grown.stack)}, capacity ${grown.capacity}, ${grown.copies} copies`,
    `${BOUNDARY_OPS.length} alternating operations from a full buffer: halving at half full copies ${half.copies}, at a quarter full ${quarter.copies}`,
    `${BALANCED_TEXT}: ${balanced.result.ok ? 'balanced' : 'unbalanced'}, deepest stack ${deepest}`,
    `${MISMATCH_TEXT}: ${mismatch.ok ? 'balanced' : `${mismatch.kind} at index ${mismatch.index}`}`,
  ].join('\n');
}
