// The order in which Node runs synchronous code, process.nextTick callbacks,
// promise callbacks and setImmediate callbacks.
//
// Assumptions, from Node.js's event-loop guide and the process.nextTick
// documentation: after the main script and after every callback the loop
// runs, Node empties the nextTick queue, then the promise (microtask) queue,
// and repeats until both are empty; a promise callback that queues a nextTick
// runs before that tick, and a tick that resolves a promise runs before that
// promise callback. setImmediate callbacks run one at a time in the order
// queued, each followed by the same emptying. In an ES module the main body
// itself runs as a promise job, so the promise queue is emptied before the
// nextTick queue the first time. Left out: timers (whose order against
// immediates from the main body is not fixed), await's extra steps, and
// rejections.

export type Stmt =
  | { log: string }
  | { tick: Stmt[] }
  | { promise: Stmt[] }
  | { immediate: Stmt[] };

export type Module = 'commonjs' | 'esm';

export function order(program: Stmt[], module: Module = 'commonjs'): string[] {
  if (module !== 'commonjs' && module !== 'esm')
    throw new RangeError(`Unknown module type ${String(module)}`);
  const out: string[] = [];
  const ticks: Stmt[][] = [];
  const micro: Stmt[][] = [];
  const immediates: Stmt[][] = [];
  const exec = (body: Stmt[]) => {
    for (const s of body) {
      if ('log' in s) out.push(s.log);
      else if ('tick' in s) ticks.push(s.tick);
      else if ('promise' in s) micro.push(s.promise);
      else if ('immediate' in s) immediates.push(s.immediate);
      else throw new RangeError(`Unknown statement ${JSON.stringify(s)}`);
    }
  };
  const runMicrotasks = () => {
    while (micro.length) exec(micro.shift()!);
  };
  const drain = () => {
    do {
      while (ticks.length) exec(ticks.shift()!);
      runMicrotasks();
    } while (ticks.length || micro.length);
  };
  exec(program);
  if (module === 'esm') runMicrotasks();
  drain();
  while (immediates.length) {
    exec(immediates.shift()!);
    drain();
  }
  return out;
}

/** What the main body logs and leaves in each queue, before any is emptied. */
export function afterMain(program: Stmt[]): {
  logged: string[];
  ticks: string[];
  promises: string[];
  immediates: string[];
} {
  const first = (body: Stmt[]) =>
    body.map((s) => ('log' in s ? s.log : '…')).join(', ');
  const of = (key: 'tick' | 'promise' | 'immediate') =>
    program.flatMap((s) =>
      key in s ? [first((s as Record<string, Stmt[]>)[key]!)] : [],
    );
  return {
    logged: program.flatMap((s) => ('log' in s ? [s.log] : [])),
    ticks: of('tick'),
    promises: of('promise'),
    immediates: of('immediate'),
  };
}

/** Renders a program as JavaScript that logs in the same order when run. */
export function toJavaScript(program: Stmt[]): string {
  const body = (stmts: Stmt[], indent: string): string =>
    stmts
      .map((s) => {
        if ('log' in s)
          return `${indent}console.log('${s.log.replace(/[\\']/g, (c) => `\\${c}`)}');`;
        const [call, inner] =
          'tick' in s
            ? ['process.nextTick', s.tick]
            : 'promise' in s
              ? ['Promise.resolve().then', s.promise]
              : ['setImmediate', s.immediate];
        return `${indent}${call}(() => {\n${body(inner, indent + '  ')}\n${indent}});`;
      })
      .join('\n');
  return body(program, '') + '\n';
}

/** The lesson's example: one of each, from the main script. */
export const EXAMPLE: Stmt[] = [
  { log: 'sync 1' },
  { immediate: [{ log: 'immediate' }] },
  { promise: [{ log: 'promise' }] },
  { tick: [{ log: 'tick' }] },
  { log: 'sync 2' },
];

export function orderExample(): string {
  return [
    `CommonJS: ${order(EXAMPLE, 'commonjs').join(', ')}`,
    `ES module: ${order(EXAMPLE, 'esm').join(', ')}`,
  ].join('\n');
}
