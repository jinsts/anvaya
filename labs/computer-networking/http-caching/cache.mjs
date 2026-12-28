// node cache.mjs PORT ORIGIN_PORT: a small caching proxy. It understands max-age,
// no-store, ETag and Vary, and says in Cache-Status what it did.
import { createServer } from 'node:http';

const [port, origin] = process.argv.slice(2).map(Number);
const stored = new Map();
const now = () => performance.now() / 1000;
const seconds = (answer) =>
  Number(answer.headers.get('cache-control')?.match(/max-age=(\d+)/)?.[1] ?? 0);

createServer(async (request, response) => {
  const { url, method, headers } = request;
  const reply = (answer, status) => {
    for (const name of ['cache-control', 'etag', 'vary'])
      if (answer.headers.has(name))
        response.setHeader(name, answer.headers.get(name));
    response.setHeader('Cache-Status', `shop-cache; ${status}`);
    response.end(answer.body);
  };
  // Whoever changes something also makes the stored answers useless.
  if (method !== 'GET') stored.delete(url);
  const matches = (old) =>
    old.vary.every((name) => (headers[name] ?? null) === old.fields[name]);
  const olds = stored.get(url) ?? [];
  const old = olds.find(matches);
  if (old && now() - old.since < seconds(old)) return reply(old, 'hit');

  const ask = { ...headers };
  delete ask.host;
  delete ask.connection;
  const etag = old?.headers.get('etag');
  if (etag) ask['if-none-match'] = etag;
  const fetched = await fetch(`http://127.0.0.1:${origin}${url}`, {
    method,
    headers: ask,
  });
  if (fetched.status === 304) {
    old.since = now();
    return reply(old, 'fwd=stale; fwd-status=304');
  }
  const why = old ? 'stale' : olds.length > 0 ? 'vary-miss' : 'uri-miss';
  const vary = fetched.headers.get('vary')?.toLowerCase().split(/, */) ?? [];
  const answer = {
    headers: fetched.headers,
    body: await fetched.text(),
    since: now(),
    vary,
    fields: Object.fromEntries(vary.map((n) => [n, headers[n] ?? null])),
  };
  const store = !fetched.headers.get('cache-control')?.includes('no-store');
  if (method === 'GET' && store)
    stored.set(url, [...olds.filter((o) => o !== old), answer]);
  reply(answer, `fwd=${method === 'GET' ? why : 'method'}`);
}).listen(port, '127.0.0.1');
