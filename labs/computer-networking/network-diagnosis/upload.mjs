// node upload.mjs: sends 1 MB, and waits until it is stopped.
import { connect } from 'node:net';
connect(9001, '10.0.0.2').write(Buffer.alloc(1_000_000));
setTimeout(() => {}, 60_000);
