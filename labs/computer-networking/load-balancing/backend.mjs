// node backend.mjs NAME PORT: answers with its name and with what it knows about the
// client. /report takes 600 ms.
import { createServer } from 'node:http';

const [name, port] = process.argv.slice(2);
createServer((request, response) => {
  const seen = [`from ${request.socket.remoteAddress}`];
  if (request.headers.forwarded) seen.push(request.headers.forwarded);
  const answer = () => response.end(`${name} ${request.url} (${seen})\n`);
  if (request.url === '/report') setTimeout(answer, 600);
  else answer();
}).listen(Number(port), '127.0.0.1');
