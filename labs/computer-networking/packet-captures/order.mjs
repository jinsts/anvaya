// node order.mjs PORT: sends an order of 100 bytes, and stays for a second.
import { connect } from 'node:net';
const socket = connect(Number(process.argv[2]), '10.0.0.2', () => {
  socket.write('o'.repeat(100));
  setTimeout(() => socket.end(), 1000);
});
