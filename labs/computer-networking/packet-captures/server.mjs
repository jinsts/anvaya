// The shop: its name server on UDP port 53, HTTP on port 80, HTTPS on port
// 443, and two ports for orders, 9001 and 9002, that take data and say nothing.
import { createSocket } from 'node:dgram';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createServer as createSecure } from 'node:https';
import { createServer as createPlain } from 'node:net';

// Every name has the shop's address. The answer takes 30 ms.
const names = createSocket('udp4');
names.on('message', (query, { address, port }) => {
  const end = query.indexOf(0, 12) + 5;
  const answer = Buffer.concat([
    query.subarray(0, 2),
    Buffer.from([0x84, 0, 0, 1, 0, 1, 0, 0, 0, 0]),
    query.subarray(12, end),
    Buffer.from([0xc0, 12, 0, 1, 0, 1, 0, 0, 0, 60, 0, 4, 10, 0, 0, 2]),
  ]);
  setTimeout(() => names.send(answer, port, address), 30);
});
names.bind(53);

// Each answer takes 120 ms of work. The address says how long it is.
const handler = (request, response) =>
  setTimeout(
    () => response.end('x'.repeat(Number(request.url.split('=')[1] ?? 100))),
    120,
  );
createServer(handler).listen(80);
createSecure(
  { key: readFileSync('key.pem'), cert: readFileSync('cert.pem') },
  handler,
).listen(443);
for (const port of [9001, 9002])
  createPlain((socket) => socket.resume()).listen(port);
