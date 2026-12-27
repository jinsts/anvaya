// Send datagrams FIRST..LAST to 10.0.0.2:4000, each after the previous
// echo; datagram N carries N bytes, so a capture shows which one it is.
import { createSocket } from 'node:dgram';
const first = Number(process.argv[2]);
const last = Number(process.argv[3] ?? first);
const s = createSocket('udp4');
let n = first - 1;
const next = () => {
  if (n === last) return s.close();
  n++;
  s.send(Buffer.alloc(n, 'x'), 4000, '10.0.0.2');
};
s.on('message', next);
s.bind(4001, '10.0.0.1', next);
setTimeout(() => {
  console.error(`no echo for datagram ${n}`);
  process.exit(1);
}, 3000).unref();
