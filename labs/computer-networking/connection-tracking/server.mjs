// Port 80 answers with the address it saw. Port 5432 answers the first
// message, then sends an update PUSH_AFTER milliseconds later.
import { createServer as http } from 'node:http';
import { createServer as tcp } from 'node:net';
http((request, response) => {
  const { remoteAddress, remotePort } = request.socket;
  response.end(`seen as ${remoteAddress}:${remotePort}\n`);
}).listen(80, '203.0.113.80');
tcp((socket) => {
  socket.on('error', () => {});
  socket.once('data', () => {
    socket.write('subscribed');
    setTimeout(() => socket.write('update'), Number(process.argv[2]));
  });
}).listen(5432, '203.0.113.80');
