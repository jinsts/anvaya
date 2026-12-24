// The client: connect to 10.0.0.2:443, write 3,000 bytes in one call, close
// its side and wait for the server to close.
import { connect } from 'node:net';

const socket = connect(443, '10.0.0.2', () => {
  socket.end(Buffer.alloc(3000, 'a'));
});
socket.resume();
