# Independent practice

Implement `solve(frames)` in `starter.ts` before opening `model.ts`. It is what an
HTTP/2 client does with the frames on one connection: it puts each answer together
again. You get the frames of both sides, as the client sees them, in one list.

A frame is `{ from, stream, type, text, end }`. `end` is true if its sender has
nothing more to say on this stream. `text` may be missing; that counts as empty.

- **From the client**
  - `HEADERS` opens a stream with a request for the path in `text`. The request has
    no body. Its number must be odd and higher than that of every stream before it.
  - `RST_STREAM` cancels a request. If the answer has ended already, nothing
    changes.
- **From the server**
  - `HEADERS` brings the status in `text`. A second one on the same stream has
    fields that follow the body; `text` is then ignored, and `end` must be true.
  - `DATA` brings the next piece of the body. The status must have come before.
  - `RST_STREAM` gives up the answer.

Return one entry for every request, in the order of the streams:
`{ stream, path, status, body, state }`. `status` is `null` as long as there is
none, and `body` is what has arrived. `state` is

- `'complete'` after a frame from the server with `end`,
- `'reset'` if the server gave up,
- `'cancelled'` if the client did, and
- `'open'` otherwise.

After a cancellation, frames from the server may still arrive, because they were
already on the way. Ignore them: `body` and `state` stay as they were.

Throw a `RangeError` for every other frame that breaks these rules: a server's
frame on a stream that is complete, reset or was never opened, `DATA` from the
client, or a client's `RST_STREAM` on a stream that was never opened.

For example, `/x` on stream 1, the status `200` and one `DATA` frame `hi` with
`end` give `[{ stream: 1, path: '/x', status: '200', body: 'hi', state: 'complete' }]`.

Run `pnpm lab computer-networking/http2` from the repository root. Every case
fails until you implement the starter; the ordinary quality gate checks the
reference against the same hidden contracts (`practice.test.ts`). Before opening
the reference, explain why a frame after a cancellation is normal, and a
frame after `end` is an error.

`http2.txt` is recorded by `http2.sh` in a network namespace, with curl 8.18 and
Node.js. It is made by `labs/computer-networking/native/registry.ts`; see its README for
the tools. `lanes.ts` has the small models for the figures and the scene. Use Node
24.23.0 and pnpm 12.31.0 after `pnpm install --frozen-lockfile`.
