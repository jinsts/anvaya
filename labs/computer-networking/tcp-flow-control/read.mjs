// Tells the server's program to read some bytes, and says how many it got.
import { connect } from 'node:net';
const socket = connect(8081, '10.0.0.2', () => socket.write(process.argv[2]));
socket.on('data', (got) => console.log(`the program reads ${got} bytes`));
