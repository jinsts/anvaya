# Independent practice

Implement `solve(packets, lost)` in `starter.ts` before opening `model.ts`. It is
the part of QUIC that receives data and hands them to the program, stream by stream.

`packets` is a list of `{ number, frames }` in the order of arrival. `lost` is a
list of packet numbers that never arrive; skip these packets. A packet
number is never used for new content, so skip a number that you have seen already.

A frame is `{ stream, offset, text, end }`. `text` belongs at position `offset` of
its stream, counted in characters from 0. If `end` is true, the stream ends after
this text. `text` may be empty.

Handle the frames of a packet in their order. The program gets the text of
each stream without gaps and without repeats. If a frame lets you hand over new
text, or if the stream is now complete up to its end, add one entry to the result:
`{ packet, stream, text, end }`

- `packet` is the packet that made it possible,
- `text` is **all** text of this stream that can be handed over now, and
- `end` is true if this was the last text. The end is told only once.

Streams do not wait for each other. A repeat of lost text comes in a packet with
a new number, and it may be cut differently: only its new part counts.

Throw a `RangeError` if

- `offset` is not a whole number from 0 on,
- text or an end comes after the known end of a stream, or an end comes at another
  place than before,
- an end comes before text that has already arrived, or
- a position gets a character that differs from the one that is there.

For example, packet 1 with `hi` at offset 0 of stream 0, and `end`, gives
`[{ packet: 1, stream: 0, text: 'hi', end: true }]`.

Run `pnpm lab computer-networking/quic-http3` from the repository root. Every
case fails until you implement the starter; the ordinary quality gate checks the
reference against the same hidden contracts (`practice.test.ts`). Before opening
the reference, put all text on one stream and compare: that is what TCP does.

There is no recording for this page, because the tools here do not speak QUIC.
`path.ts` finds connections and counts round trips, and `lanes.ts` compares HTTP/2
and HTTP/3 with the numbers of the page before. Use Node 24.23.0 and pnpm 12.31.0 after
`pnpm install --frozen-lockfile`.
