// node balancer.mjs PORT BACKEND_PORT...: sends requests to the healthy backends in
// turns. GET /check makes it check all of them once. Two failed checks in a row take a
// backend out. It does not retry, so that every failure can be seen.
import { createServer, request as ask } from 'node:http';

const [port, ...ports] = process.argv.slice(2);
const backends = ports.map((p) => ({ port: Number(p), failed: 0 }));
let turn = 0;

/** Calls `done` with the answer, or with nothing if there is none. */
function send(backend, path, done) {
  ask({ host: '127.0.0.1', port: backend.port, path, agent: false }, done)
    .on('error', () => done())
    .end();
}
createServer((request, response) => {
  if (request.url === '/check') {
    let open = backends.length;
    const results = backends.map(() => '');
    backends.forEach((backend, i) =>
      send(backend, '/health', (answer) => {
        answer?.resume();
        const ok = answer?.statusCode === 200;
        backend.failed = ok ? 0 : backend.failed + 1;
        results[i] = answer ? `${answer.statusCode}` : 'no answer';
        if (backend.failed >= 2) results[i] += ' (out)';
        if (--open === 0) response.end(results.join(', '));
      }),
    );
    return;
  }
  const healthy = backends.filter((backend) => backend.failed < 2);
  const backend = healthy[turn++ % healthy.length];
  send(backend, request.url, (answer) => {
    if (answer) return answer.pipe(response);
    response.statusCode = 502;
    if (!response.writableEnded) response.end('no answer');
  });
}).listen(Number(port), '127.0.0.1');
