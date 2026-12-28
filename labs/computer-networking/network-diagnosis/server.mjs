// The shop: a name server on UDP port 53 that knows only shop.test, HTTPS on
// port 443, HTTP on port 80, and port 9001, where a program accepts an upload and
// then never reads it.
import { createSocket } from 'node:dgram';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createServer as createSecure } from 'node:https';
import { createServer as createPlain } from 'node:net';

const KNOWN = Buffer.from('\x04shop\x04test\0', 'latin1');
const names = createSocket('udp4');
names.on('message', (query, { address, port }) => {
  const end = query.indexOf(0, 12) + 5;
  const known = query.subarray(12, end - 4).equals(KNOWN);
  const answer = Buffer.concat([
    query.subarray(0, 2),
    // An answer with authority, and 3 for "no such name".
    Buffer.from([0x84, known ? 0 : 3, 0, 1, 0, known ? 1 : 0, 0, 0, 0, 0]),
    query.subarray(12, end),
    known
      ? Buffer.from([0xc0, 12, 0, 1, 0, 1, 0, 0, 0, 60, 0, 4, 10, 0, 0, 2])
      : Buffer.alloc(0),
  ]);
  names.send(answer, port, address);
});
names.bind(53);

const handler = (_request, response) => response.end('prices\n');
createServer({ keepAliveTimeout: 0 }, handler).listen(80);
createSecure(
  { key: readFileSync('key.pem'), cert: readFileSync('cert.pem') },
  handler,
).listen(443);
createPlain((socket) => socket.pause()).listen(9001);
