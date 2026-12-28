// node server.mjs PORT [tls]: the shop's files over HTTP/2 and HTTP/1.1. It writes to
// requests.log which request came on which connection and stream.
import { appendFileSync, readFileSync } from 'node:fs';
import { createServer, createSecureServer } from 'node:http2';

const [port, tls] = process.argv.slice(2);
let connections = 0;
const numbers = new WeakMap();
const number = (socket) => {
  if (!numbers.has(socket)) numbers.set(socket, ++connections);
  return numbers.get(socket);
};
const PIECE = Buffer.alloc(1200, 'x');
/** Answers that are sent in pieces. In each round, every one gets its turn. */
let photos = [];
setInterval(() => {
  for (const photo of photos) {
    photo.left--;
    if (photo.left > 0) photo.response.write(PIECE);
    else photo.response.end(PIECE);
  }
  photos = photos.filter((photo) => photo.left > 0);
}, 60);

function answer(request, response) {
  const { url, httpVersion } = request;
  const socket = request.stream?.session?.socket ?? request.socket;
  const session = request.stream?.session ?? socket;
  const on =
    httpVersion === '2.0'
      ? `connection ${number(session)}, stream ${request.stream.id}`
      : `connection ${number(session)}`;
  appendFileSync('requests.log', `${on}: ${url}\n`);
  // The date would change the size of the header fields once a second.
  response.sendDate = false;
  response.setHeader('content-type', 'image/png');
  response.setHeader('cache-control', 'public, max-age=86400');
  if (url === '/offers') return setTimeout(() => response.end(PIECE), 400);
  response.writeHead(200);
  photos.push({ response, left: 3 });
}
(tls
  ? createSecureServer(
      {
        allowHTTP1: true,
        cert: readFileSync('cert.pem'),
        key: readFileSync('key.pem'),
      },
      answer,
    )
  : createServer(answer)
).listen(Number(port), '127.0.0.1');
