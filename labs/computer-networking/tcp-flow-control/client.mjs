// Writes 80,000 bytes in ten steps, and then keeps the connection open.
import { connect } from 'node:net';
import { setTimeout as wait } from 'node:timers/promises';
const socket = connect(8080, '10.0.0.2', async () => {
  for (let i = 0; i < 10; i++) {
    await wait(20);
    socket.write(Buffer.alloc(8000));
  }
});
