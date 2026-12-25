// Sends one message and waits for the answer. Then it sends four, one write
// each, and at last the same four as datagrams.
import { createSocket } from 'node:dgram';
import { existsSync } from 'node:fs';
import { connect } from 'node:net';
const message = (id, text) => JSON.stringify({ id, text });
const MESSAGES = [
  message(1, 'order 7'),
  message(2, 'two coffees, one tea'),
  message(3, 'paid'),
  message(4, 'please bring it to the table'),
];
const socket = connect(8080, '10.0.0.2', () => socket.write(message(0, 'hi')));
socket.once('data', () => {
  for (const text of MESSAGES)
    socket.write(text, () => console.log(`write ${text.length}`));
});
const timer = setInterval(() => {
  if (!existsSync('datagrams.go')) return;
  clearInterval(timer);
  const datagrams = createSocket('udp4');
  let left = MESSAGES.length;
  for (const text of MESSAGES)
    datagrams.send(text, 8080, '10.0.0.2', () => {
      if (--left === 0) datagrams.close();
    });
  socket.destroy();
}, 10);
