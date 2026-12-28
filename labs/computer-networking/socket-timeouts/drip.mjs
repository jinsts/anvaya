// A server that sends its answer slowly: node drip.mjs PORT BYTES GAP
import { createServer } from 'node:net';
const [port, bytes, gap] = process.argv.slice(2).map(Number);
createServer((socket) => {
  let sent = 0;
  const timer = setInterval(() => {
    socket.write('.');
    if (++sent === bytes) {
      clearInterval(timer);
      socket.end();
    }
  }, gap);
  socket.on('error', () => clearInterval(timer));
  socket.resume();
}).listen(port, '127.0.0.1');
