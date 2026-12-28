// node clients.mjs COUNT: connects COUNT clients, one after the other. Each
// sends the message "hi" once it is connected, and prints when that was, in
// whole seconds, and when its connection has answered or failed.
import { connect } from 'node:net';
const frame = Buffer.from([0, 0, 0, 2, 104, 105]);
for (let i = 1; i <= Number(process.argv[2]); i++) {
  const started = performance.now();
  const socket = connect(8080, '10.0.0.2', () => {
    const seconds = Math.round((performance.now() - started) / 1000);
    console.log(`client ${i}: connected after ${seconds} s`);
    socket.write(frame);
  });
  socket.on('data', () => {
    console.log(`client ${i}: answered`);
    socket.destroy();
  });
  socket.on('error', (error) => console.log(`client ${i}: ${error.code}`));
  await new Promise((done) => setTimeout(done, 20));
}
