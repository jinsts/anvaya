// Echo COUNT UDP datagrams on 10.0.0.2:4000 back to their sender, then exit.
import { createSocket } from 'node:dgram';
let left = Number(process.argv[2]);
const s = createSocket('udp4');
s.on('message', (m, from) =>
  s.send(m, from.port, from.address, () => {
    if (--left === 0) s.close();
  }),
);
s.bind(4000, '10.0.0.2');
setTimeout(() => process.exit(1), 20000).unref();
