# Independent practice

Implement `solve(message, mtu, headers)` in `starter.ts` before opening
`encapsulation.ts`. `message` is a number of bytes. `headers` lists
`{ name, bytes }`, outermost first, and every packet carries all of them. The
first belongs to the link and is not counted in the MTU; the others are.

Fill each packet before starting the next, and return:

- `segments`: the message bytes in each packet, in order (an empty message
  still takes one packet, with 0);
- `overhead`: the bytes each header costs over all packets, in the order given;
- `linkBytes`: everything the link carries, message and headers;
- `efficiency`: the message's share of `linkBytes`.

Throw a `RangeError` for a negative or fractional message, for no headers, and
for an MTU that leaves no room for even one message byte.

Run `pnpm lab computer-networking/layers-and-encapsulation`. The attempt throws
until you implement it; the ordinary quality gate checks the reference against
the same contracts. Before opening the reference, explain why the first header
is treated differently, and why a message one byte longer can cost a whole
packet.

## Recorded evidence

Both scripts run in the small network of `../native/shop-net.sh`: a client, a
router and a server (`shop.test`, 10.0.2.2), each in its own namespace.
`reply.mjs` stands in for the server. It accepts connections on port 443 and
returns as many bytes as it is asked for, without TLS or HTTP.

- `hops.sh` captures one SYN on both sides of the router. Its bytes vary from
  run to run, so `hops.json` is a measurement with its provenance. The TCP
  checksum in it is only started, because Linux leaves it to the device.
- `split.sh` captures a 4,300-byte reply on the server's link, first with
  segmentation left to the device, then with it off. `split.txt` is the
  normalized output, compared on every run with the same kernel series and
  tools.

`encapsulation.test.ts` checks the model against both.
