// blocking.mjs: how long the event loop is late, measured with
// perf_hooks.monitorEventLoopDelay, under three loads of [seconds] each:
//
//   idle      nothing but the monitor
//   inline    every 100 ms, [work ms] of synchronous CPU work and a burst of
//             short-lived allocations on the main thread
//   worker    the same work every 100 ms, sent to a worker thread
//
//   node --trace-gc blocking.mjs [seconds] [work ms]
//
// Prints "start,<phase>" as each phase begins and "<phase>,<p50 ms>,<p99 ms>,
// <max ms>" as it ends; between them come the lines --trace-gc writes for
// each collection, on the main thread or the worker.
import { monitorEventLoopDelay } from 'node:perf_hooks';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';

function work(ms) {
  const end = performance.now() + ms;
  let garbage = [];
  while (performance.now() < end) {
    garbage.push({ at: performance.now(), text: 'x'.repeat(32) });
    if (garbage.length > 1000) garbage = [];
  }
  return garbage.length;
}

if (!isMainThread) {
  parentPort.on('message', (ms) => parentPort.postMessage(work(ms)));
} else {
  const seconds = Number(process.argv[2] ?? 2);
  const ms = Number(process.argv[3] ?? 30);
  const worker = new Worker(new URL(import.meta.url));
  await new Promise((r) => setTimeout(r, 300));

  const phase = (name, everyTick) =>
    new Promise((resolve) => {
      console.log(`start,${name}`);
      const h = monitorEventLoopDelay({ resolution: 10 });
      h.enable();
      const ticker = setInterval(everyTick, 100);
      setTimeout(() => {
        clearInterval(ticker);
        h.disable();
        const ms1 = (ns) => (ns / 1e6).toFixed(1);
        console.log(
          `${name},${ms1(h.percentile(50))},${ms1(h.percentile(99))},${ms1(h.max)}`,
        );
        resolve();
      }, seconds * 1000);
    });

  await phase('idle', () => {});
  await phase('inline', () => work(ms));
  await phase('worker', () => worker.postMessage(ms));
  await worker.terminate();
}
