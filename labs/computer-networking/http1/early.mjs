// node early.mjs: an HTTPS server on port 443 that answers 425 to every request in
// early data. OpenSSL's s_server does the TLS part and says what was early.
import { spawn } from 'node:child_process';

const tls = spawn(
  'openssl',
  's_server -accept 443 -cert cert.pem -key key.pem -early_data -alpn http/1.1'.split(
    ' ',
  ),
  { stdio: ['pipe', 'pipe', 'ignore'] },
);
let text = '';
tls.stdout.on('data', (data) => {
  text += data;
  // s_server prints the request, and one of these lines before or after it.
  const verdict = text.match(/No early data received|End of early data/);
  if (!verdict || !/^(GET|POST) .*\r\n[^]*?\r\n\r\n/m.test(text)) return;
  tls.stdin.write(
    (verdict[0].startsWith('End')
      ? 'HTTP/1.1 425 Too Early\r\n'
      : 'HTTP/1.1 200 OK\r\n') +
      'Connection: close\r\nContent-Length: 0\r\n\r\n',
  );
  text = '';
});
process.on('SIGTERM', () => {
  tls.kill();
  process.exit();
});
