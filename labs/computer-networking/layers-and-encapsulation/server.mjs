// The server: accept one connection on 10.0.0.2:443, read until the client
// closes its side, then close and exit.
import { createServer } from 'node:net';

const server = createServer((socket) => {
  socket.resume();
  socket.on('end', () => {
    socket.end();
    server.close();
  });
}).listen(443, '10.0.0.2');
