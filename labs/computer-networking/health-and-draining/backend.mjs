// node backend.mjs NAME PORT [drain]: answers with its name. /report takes 1 s. With
// "drain", SIGTERM makes it say no to health checks, go on working for 3 s, then close,
// finish what is running, and end. Without it, SIGTERM ends it at once.
import { createServer } from 'node:http';

const [name, port, drain] = process.argv.slice(2);
let leaving = false;
const server = createServer((request, response) => {
  if (request.url === '/health') {
    response.statusCode = leaving ? 503 : 200;
    return response.end();
  }
  const answer = () => response.end(name);
  if (request.url === '/report') setTimeout(answer, 1000);
  else answer();
}).listen(Number(port), '127.0.0.1');

if (drain)
  process.on('SIGTERM', () => {
    leaving = true;
    setTimeout(() => server.close(), 3000);
  });
