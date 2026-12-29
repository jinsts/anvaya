# Independent practice

Implement `solve(bytes)` in `starter.ts` before opening `model.ts`. It is what a
server does with the bytes that it has read from one HTTP/1.1 connection. They
are given as a string in which each character stands for one byte.

Return `{ requests, rest }`: all requests that have arrived completely, and the
bytes after them. If the last request is not complete yet, it stays in `rest`
from its first byte on.

Each request is `{ method, target, headers, body, keep }`. `headers` is a list of
`[name, value]` in the order of arrival. Names are in lower case, and the spaces
around a value are removed. `body` is the body without the framing. `keep` is
false if the last word on the connection has been said (see below).

**A request** has these parts, and every line ends with `\r\n`:

1. A line with the method, the target and `HTTP/1.1`, with one space between
   them.
2. Any number of fields: a name, a colon and a value. A name, like a method, has
   at least one character, and only letters, digits and ``!#$%&'*+-.^_`|~``. So
   no space is allowed in front of the colon.
3. An empty line.
4. The body, if one of these fields is there:
   - `Content-Length`: so many bytes, in decimal digits.
   - `Transfer-Encoding: chunked` (in any case): pieces, each with a line in front
     that has its size in hexadecimal digits, and `\r\n` behind. Whatever
     follows a semicolon in the size line is ignored, and so are spaces in front of
     it. After the piece of size 0, which has no bytes and no `\r\n` of its own,
     come any number of fields, which are checked and dropped, and an empty line.

If a request has a `Connection` field with the option `close` (in any case, perhaps
in a list with commas), its `keep` is false. Nothing after it is read as a
request.

**Refuse with a `SyntaxError`** everything that breaks these rules, and also:

- a request without exactly one `Host` field;
- more than one field that says how long the body is, counting both kinds;
- another value of `Transfer-Encoding`.

For example, `'GET / HTTP/1.1\r\nHost: b.test\r\n\r\nGE'` gives one request for `/`
with an empty body, and the rest `'GE'`.

Run `pnpm lab computer-networking/http1` from the repository root. Every case
fails until you implement the starter; the ordinary quality gate checks the
reference against the same hidden contracts (`practice.test.ts`). Before opening
the reference, explain what an attacker could do if your parser accepted two
different lengths.

`http.txt` is recorded by `http.sh` in a network namespace, with curl 8.18, Node.js
and OpenSSL 3.5.5. It is made by `labs/computer-networking/native/registry.ts`; see
its README for the tools. `timing.ts` has the two small models for the figures.
Use Node 24.23.0 and pnpm 12.31.0 after `pnpm install --frozen-lockfile`.
