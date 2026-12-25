// Reads what has arrived, up to 64 bytes at a time, and tries to parse each
// read as one message. It answers the first, and reads the rest once
// `read.go` exists.
import { createSocket } from 'node:dgram';
import { existsSync, readSync, writeSync } from 'node:fs';
import { createServer } from 'node:net';
import { setTimeout as wait } from 'node:timers/promises';
const report = (kind, bytes) => {
  let verdict = 'parses';
  try {
    JSON.parse(bytes);
  } catch (error) {
    verdict = error.name;
  }
  console.log(`${kind} ${bytes.length}: ${verdict}`);
};
function read(fd) {
  const buffer = Buffer.alloc(64);
  try {
    const bytes = buffer.subarray(0, readSync(fd, buffer));
    report('read', bytes);
    return bytes.length;
  } catch (error) {
    if (error.code === 'EAGAIN') return 0; // nothing has arrived
    throw error;
  }
}
createServer({ pauseOnConnect: true }, async (socket) => {
  const { fd } = socket._handle;
  while (read(fd) === 0) await wait(5);
  writeSync(fd, 'ok');
  while (!existsSync('read.go')) await wait(5);
  while (read(fd) > 0);
}).listen(8080, '10.0.0.2');
createSocket('udp4')
  .on('message', (bytes) => report('datagram', bytes))
  .bind(8080, '10.0.0.2');
