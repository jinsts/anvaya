// node origin.mjs PORT: the shop. /prices may be cached for 2 s and has an ETag;
// /cart must not be stored; /page depends on the language. POST /prices changes them.
import { createServer } from 'node:http';

let version = 1;
createServer((request, response) => {
  response.sendDate = false;
  const { url, method, headers } = request;
  if (method === 'POST') {
    version++;
    return response.end('changed\n');
  }
  if (url === '/cart') {
    response.setHeader('Cache-Control', 'no-store');
    return response.end('your cart\n');
  }
  if (url === '/page') {
    response.setHeader('Cache-Control', 'max-age=60');
    response.setHeader('Vary', 'Accept-Language');
    return response.end(`page in ${headers['accept-language']}\n`);
  }
  const etag = `"v${version}"`;
  response.setHeader('Cache-Control', 'max-age=2');
  response.setHeader('ETag', etag);
  if (headers['if-none-match'] === etag) {
    response.statusCode = 304;
    return response.end();
  }
  response.end(`prices, version ${version}\n`);
}).listen(Number(process.argv[2]), '127.0.0.1');
