// Offers a megabyte to a socket whose other end does not read, twice.
import { writeSync } from 'node:fs';
import { connect, createServer } from 'node:net';
const server = createServer({ pauseOnConnect: true }).listen(8081, () => {
  const socket = connect(8081, '127.0.0.1', () => {
    for (let i = 0; i < 2; i++)
      try {
        const taken = writeSync(socket._handle.fd, Buffer.alloc(1_000_000));
        console.log(`offered 1000000, taken ${taken}`);
      } catch (error) {
        console.log(`offered 1000000, ${error.code}`);
      }
    process.exit();
  });
});
void server;
