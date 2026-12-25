// A stand-in for shop.test's server: it accepts connections on port 443 and
// answers each with the number of bytes it was asked for. There is no TLS or
// HTTP yet; the headers below them are what this lesson records.
//   node reply.mjs serve            then "ready" on standard output
//   node reply.mjs get HOST BYTES   returns when the whole reply has arrived
import { connect, createServer } from 'node:net';

const [mode, host, bytes] = process.argv.slice(2);
if (mode === 'serve') {
  createServer((socket) => {
    socket.once('data', (request) =>
      socket.end(Buffer.alloc(Number(request.toString()), 'x')),
    );
    socket.on('error', () => {});
  }).listen(443, '0.0.0.0', () => console.log('ready'));
} else {
  let received = 0;
  connect(443, host, function () {
    this.write(bytes);
  })
    .on('data', (chunk) => (received += chunk.length))
    .on('end', () => {
      if (received !== Number(bytes))
        throw new Error(`Received ${received} of ${bytes} bytes`);
    });
}
