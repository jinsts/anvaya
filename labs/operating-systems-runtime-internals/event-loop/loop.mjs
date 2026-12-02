// loop.mjs: what Node's event loop runs first, and how its thread pool
// limits file-system and crypto work. Prints lines "<case>,<what>,<value>":
//
//   in-io          setTimeout(0) and setImmediate scheduled inside a
//                  readFile callback: the order they ran
//   nested         an immediate that schedules another, and a second
//                  top-level immediate: the order they ran
//   timers         timers of 10, 1 and 5 ms: the order they ran
//   main-race      setTimeout(0) and setImmediate from the main module, in
//                  [races] fresh processes: how often each ran first
//   pool-<n>       eight pbkdf2 hashes in a fresh process with
//                  UV_THREADPOOL_SIZE=n: each one's finish time in ms
//
//   node loop.mjs [races] [pbkdf2 iterations]
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs';
import { pbkdf2 } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const self = fileURLToPath(import.meta.url);
const mode = process.env.LOOP_MODE;

if (mode === 'race') {
  setTimeout(() => console.log('timeout'), 0);
  setImmediate(() => console.log('immediate'));
} else if (mode === 'pool') {
  const iterations = Number(process.argv[2]);
  const start = performance.now();
  const finishes = [];
  for (let i = 0; i < 8; i++)
    pbkdf2('secret', 'salt', iterations, 32, 'sha256', () => {
      finishes.push(Math.round(performance.now() - start));
      if (finishes.length === 8) console.log(finishes.join(' '));
    });
} else {
  const races = Number(process.argv[2] ?? 50);
  const iterations = Number(process.argv[3] ?? 100000);
  const out = (name, what, value) => console.log(`${name},${what},${value}`);
  const order = (name, setup) =>
    new Promise((resolve) => {
      const seen = [];
      setup((label) => seen.push(label));
      setTimeout(() => {
        out(name, 'order', seen.join(' '));
        resolve();
      }, 50);
    });

  await order('in-io', (log) =>
    readFile(self, () => {
      setTimeout(() => log('timeout'), 0);
      setImmediate(() => log('immediate'));
    }),
  );
  await order('nested', (log) => {
    setImmediate(() => {
      log('A');
      setImmediate(() => log('B'));
    });
    setImmediate(() => log('C'));
  });
  await order('timers', (log) => {
    setTimeout(() => log('10ms'), 10);
    setTimeout(() => log('1ms'), 1);
    setTimeout(() => log('5ms'), 5);
  });
  const firsts = { timeout: 0, immediate: 0 };
  for (let i = 0; i < races; i++) {
    const first = execFileSync(process.execPath, [self], {
      env: { ...process.env, LOOP_MODE: 'race' },
      encoding: 'utf8',
    }).split('\n')[0];
    firsts[first]++;
  }
  out('main-race', 'timeout first', firsts.timeout);
  out('main-race', 'immediate first', firsts.immediate);
  for (const size of [4, 8])
    out(
      `pool-${size}`,
      'finishes',
      execFileSync(process.execPath, [self, String(iterations)], {
        env: {
          ...process.env,
          LOOP_MODE: 'pool',
          UV_THREADPOOL_SIZE: String(size),
        },
        encoding: 'utf8',
      }).trim(),
    );
}
