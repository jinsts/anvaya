import {
  LESSON_AGEING,
  LESSON_FRAMES,
  LESSON_PORTS,
  nameOf,
  stormCopies,
  trace,
} from './model';

// TypeScript 6 / Node 24. Each line comes from the tested model.
export function switchingExample(): string {
  const lines = trace(LESSON_PORTS, LESSON_FRAMES, LESSON_AGEING).map((s) => {
    const f = s.frame;
    const table = s.table
      .map((e) => `${nameOf(e.address)}:${e.port}`)
      .join(' ');
    const where = s.out.length ? `to port ${s.out.join(', ')}` : 'sent nowhere';
    return `${nameOf(f.source)} → ${nameOf(f.destination)} on port ${f.port}: ${s.decision}, ${where}; table ${table}`;
  });
  const triangle = stormCopies(
    3,
    [
      [0, 1],
      [1, 2],
      [2, 0],
    ],
    0,
    5,
  );
  const square = stormCopies(
    4,
    [
      [0, 1],
      [0, 2],
      [0, 3],
      [1, 2],
      [1, 3],
      [2, 3],
    ],
    0,
    5,
  );
  return [
    ...lines,
    `one broadcast in a loop of 3 switches, copies per hop: ${triangle.join(', ')}`,
    `in 4 switches all linked: ${square.join(', ')}`,
  ].join('\n');
}
