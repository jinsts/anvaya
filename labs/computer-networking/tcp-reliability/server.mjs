// Closes each connection once it has received 10,000 bytes.
import { createServer } from 'node:net';
createServer((socket) => {
  let received = 0;
  socket.on('error', () => {});
  socket.on('data', (data) => {
    received += data.length;
    if (received === 10_000) socket.end();
  });
}).listen(8080, '10.0.0.2');
