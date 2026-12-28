// Port 8080 leaves the data it gets in the kernel's buffer. A number sent to
// port 8081 makes the program read that many bytes of it, and no more.
import { readSync } from 'node:fs';
import { createServer } from 'node:net';
let fd;
createServer({ pauseOnConnect: true }, (socket) => {
  fd = socket._handle.fd;
}).listen(8080, '10.0.0.2');
createServer((control) =>
  control.on('data', (wanted) =>
    control.end(`${readSync(fd, Buffer.alloc(Number(wanted)))}`),
  ),
).listen(8081, '10.0.0.2');
