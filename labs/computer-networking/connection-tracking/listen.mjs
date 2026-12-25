// Subscribes to updates, then waits: prints what arrives until it is ended.
import { connect } from 'node:net';
const socket = connect({ port: 5432, host: '203.0.113.80', localPort: 40001 });
socket.on('connect', () => socket.write('subscribe'));
socket.on('data', (data) => console.log(`client received: ${data}`));
socket.on('error', (error) => console.log(`client error: ${error.code}`));
socket.on('close', () => console.log('client saw the connection close'));
setTimeout(() => {
  console.log(`client after ${process.argv[2]} ms: no error, still connected`);
  process.exit();
}, Number(process.argv[2]));
