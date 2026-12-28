// Connects, sends 10,000 bytes in one write and closes after the server has.
import { connect } from 'node:net';
const start = performance.now();
const socket = connect(8080, '10.0.0.2', () => {
  const seconds = ((performance.now() - start) / 1000).toFixed(1);
  console.log(`connected after ${seconds} s`);
  setTimeout(() => socket.write(Buffer.alloc(10_000)), 50);
});
socket.resume();
socket.on('end', () => console.log('server has everything'));
