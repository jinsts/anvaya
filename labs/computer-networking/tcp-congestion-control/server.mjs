// Reads and discards whatever it gets.
import { createServer } from 'node:net';
createServer((socket) => {
  socket.on('error', () => {});
  socket.resume();
}).listen(8080, '10.0.1.2');
