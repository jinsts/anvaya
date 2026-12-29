# Independent practice

Implement `solve(events, initial)` in `starter.ts` before opening `model.ts`. It
follows a Reno sender (RFC 5681) in whole segments and returns
`{ cwnd, ssthresh }` after each round trip. The sender always has data and fills
its window, so the data in flight equals `cwnd`.

- `cwnd` starts at `initial`, and `ssthresh` is `null` until something is lost.
  Refuse an `initial` that is not a positive integer with a `RangeError`.
- `'acked'`: everything was acknowledged. Without a threshold, or below it, the
  sender is in slow start and the window doubles, but not past the threshold. At
  the threshold or above it, the window grows by one segment.
- `'loss'`: duplicate ACKs revealed a loss. The threshold becomes half the
  window, rounded down, and at least 2. The window becomes the threshold.
- `'timeout'`: the timer ran out. The threshold is set in the same way, and the
  window becomes 1. If the event before was also a timeout, the same segment was
  lost again, and the threshold keeps its value.

For example, `solve(['acked', 'loss'], 10)` gives a window of 20 without a
threshold, and then a window of 10 with a threshold of 10.

Run `pnpm lab computer-networking/tcp-congestion-control` from the repository
root. Every case fails until you implement the starter; the ordinary quality
gate checks the reference against the same hidden contracts
(`practice.test.ts`). Before opening the reference, explain why a timeout is a
stronger sign than duplicate ACKs, and why a second timeout of the same segment
must not lower the threshold again.

The recorded transfers (`bottleneck.json`) come from `bottleneck.sh`, run in
network namespaces by `labs/computer-networking/native/registry.ts` with
`--record-measurements`; see its README for the tools. The kernel needs the
token bucket filter, and an algorithm it does not offer is left out. Use Node
24.23.0 and pnpm 12.31.0 after `pnpm install --frozen-lockfile`.
