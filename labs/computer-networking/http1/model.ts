/**
 * Finds the HTTP/1.1 requests in a stream of bytes (RFC 9112). One character
 * stands for one byte.
 */
export interface Request {
  method: string;
  target: string;
  /** In the order of arrival, with names in lower case. */
  headers: [name: string, value: string][];
  body: string;
  /** Whether the connection may carry another request after this one. */
  keep: boolean;
}
export interface Parsed {
  requests: Request[];
  /** What is left over: the start of a request that has not arrived yet. */
  rest: string;
}

const LINE = '\r\n';
const TOKEN = /^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/;
const bad = (why: string) => new SyntaxError(why);

/** The first request in the text and the text after it, or null if incomplete. */
function one(text: string): { request: Request; after: string } | null {
  const end = text.indexOf(LINE + LINE);
  if (end < 0) return null;
  const [first, ...fields] = text.slice(0, end).split(LINE);
  let after = text.slice(end + 4);

  const [method, target, version, ...more] = first!.split(' ');
  if (!TOKEN.test(method!) || !target || version !== 'HTTP/1.1' || more.length)
    throw bad(`Not a request line: ${first}`);

  const headers = fields.map((line): [string, string] => {
    const colon = line.indexOf(':');
    const name = line.slice(0, Math.max(colon, 0));
    if (!TOKEN.test(name)) throw bad(`Not a header field: ${line}`);
    return [name.toLowerCase(), line.slice(colon + 1).trim()];
  });
  const all = (name: string) =>
    headers.filter(([n]) => n === name).map(([, value]) => value);
  if (all('host').length !== 1) throw bad('Exactly one Host is needed');

  // How long is the body? Two answers to that are one too many.
  const lengths = all('content-length');
  const codings = all('transfer-encoding');
  if (lengths.length + codings.length > 1)
    throw bad('Two lengths for one body');
  let body = '';
  if (codings.length) {
    if (codings[0]!.toLowerCase() !== 'chunked') throw bad('Unknown coding');
    for (;;) {
      const eol = after.indexOf(LINE);
      if (eol < 0) return null;
      // Anything behind a semicolon is an extension, which may be ignored.
      const digits = after.slice(0, eol).split(';')[0]!.trimEnd();
      if (!/^[0-9a-f]{1,8}$/i.test(digits)) throw bad('Not a chunk size');
      const size = parseInt(digits, 16);
      after = after.slice(eol + 2);
      if (size === 0) break;
      if (after.length < size + 2) return null;
      if (after.slice(size, size + 2) !== LINE)
        throw bad('A chunk is too long');
      body += after.slice(0, size);
      after = after.slice(size + 2);
    }
    // Fields may follow the last chunk. An empty line ends the message.
    for (;;) {
      const eol = after.indexOf(LINE);
      if (eol < 0) return null;
      const line = after.slice(0, eol);
      after = after.slice(eol + 2);
      if (line === '') break;
      if (!TOKEN.test(line.slice(0, Math.max(line.indexOf(':'), 0))))
        throw bad(`Not a header field: ${line}`);
    }
  } else if (lengths.length) {
    if (!/^\d{1,9}$/.test(lengths[0]!)) throw bad('Not a length');
    const size = Number(lengths[0]);
    if (after.length < size) return null;
    body = after.slice(0, size);
    after = after.slice(size);
  }
  const keep = !all('connection')
    .flatMap((value) => value.toLowerCase().split(','))
    .some((option) => option.trim() === 'close');
  return { request: { method: method!, target, headers, body, keep }, after };
}

/** All complete requests, up to one that ends the connection. */
export function parse(bytes: string): Parsed {
  const requests: Request[] = [];
  let rest = bytes;
  while (requests.at(-1)?.keep !== false) {
    const next = one(rest);
    if (!next) break;
    requests.push(next.request);
    rest = next.after;
  }
  return { requests, rest };
}
