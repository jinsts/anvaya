// models.mjs: eight requests that arrive together, each needing a few
// milliseconds of CPU and then a wait of tens of milliseconds, served three
// ways in one Node.js process:
//
//   loop-async   one event loop; the wait is a timer, so the loop is free
//   loop-sync    one event loop; the wait blocks the thread (Atomics.wait)
//   pool-4       four worker threads, each serving one request at a time
//                and blocking during the wait, as thread-per-request does
//
//   node models.mjs [cpu ms] [wait ms]
//
// Prints "<model>,<request>,<finish ms after the start>" for every request.
import { Worker, isMainThread, parentPort } from 'node:worker_threads';

const REQUESTS = 8;
const POOL = 4;
const blocker = new Int32Array(new SharedArrayBuffer(4));

function spin(ms) {
  const end = performance.now() + ms;
  while (performance.now() < end);
}
function block(ms) {
  Atomics.wait(blocker, 0, 0, ms);
}

if (!isMainThread) {
  parentPort.on('message', ({ id, cpu, wait }) => {
    spin(cpu);
    block(wait);
    parentPort.postMessage(id);
  });
} else {
  const cpu = Number(process.argv[2] ?? 5);
  const wait = Number(process.argv[3] ?? 50);
  const print = (model, finishes) =>
    finishes.forEach((t, i) =>
      console.log(`${model},${i + 1},${Math.round(t)}`),
    );

  const loopAsync = () =>
    new Promise((resolve) => {
      const start = performance.now();
      const finishes = [];
      let done = 0;
      // Each arrival is queued on the loop, as a request's callback would be.
      for (let i = 0; i < REQUESTS; i++)
        setImmediate(() => {
          spin(cpu);
          setTimeout(() => {
            finishes[i] = performance.now() - start;
            if (++done === REQUESTS) resolve(finishes);
          }, wait);
        });
    });

  const loopSync = () =>
    new Promise((resolve) => {
      const start = performance.now();
      const finishes = [];
      let done = 0;
      for (let i = 0; i < REQUESTS; i++)
        setImmediate(() => {
          spin(cpu);
          block(wait);
          finishes[i] = performance.now() - start;
          if (++done === REQUESTS) resolve(finishes);
        });
    });

  const pool = async () => {
    const workers = Array.from(
      { length: POOL },
      () => new Worker(new URL(import.meta.url)),
    );
    // Let the workers start before the clock does.
    await new Promise((r) => setTimeout(r, 300));
    const start = performance.now();
    const finishes = [];
    const queue = Array.from({ length: REQUESTS }, (_, i) => i);
    await Promise.all(
      workers.map(
        (w) =>
          new Promise((resolve) => {
            const next = () => {
              const id = queue.shift();
              if (id === undefined) return resolve();
              w.postMessage({ id, cpu, wait });
            };
            w.on('message', (id) => {
              finishes[id] = performance.now() - start;
              next();
            });
            next();
          }),
      ),
    );
    await Promise.all(workers.map((w) => w.terminate()));
    return finishes;
  };

  print('loop-async', await loopAsync());
  print('loop-sync', await loopSync());
  print('pool-4', await pool());
}
