# Native lab

The subject's recorded evidence: packet captures from small networks made of
namespaces on one machine, never from a real interface. `registry.ts` registers
the scripts with the shared native runner (`scripts/native.ts`,
[ADR 0010](../../../docs/adr/0010-shared-native-runner.md)), which runs them,
compares each artifact with its committed copy and validates each measurement.
`toolchain.json` records the kernel series and tool versions the artifacts were
made with; on any others the comparison is skipped, with the reason.

`shop-net.sh` is the network the lessons share: a client, a router and the
server `shop.test`, joined by two virtual Ethernet pairs with fixed addresses.
A lesson's script lists it in `files` and sources it. It also provides
`capture_in`, to capture on another machine's interface, and `serve_in`, to
start a server there.

## Run

```sh
sh scripts/setup-network-tools-ubuntu.sh /tmp/anvaya-net
ANVAYA_UNSHARE=/usr/bin/unshare ANVAYA_TCPDUMP=/tmp/anvaya-net/tcpdump \
  ANVAYA_IPROUTE2=/tmp/anvaya-net/iproute2 \
  node labs/computer-networking/native/registry.ts
```

On an Ubuntu release other than 26.04, add `ANVAYA_UBUNTU_SUITE=resolute` to the
first command. No root is needed, but the kernel must allow namespaces for
ordinary users; where it does not, the report says so. `pnpm test` runs the same
registry through `native.test.ts`.

Use `--record` to rewrite the artifacts and `toolchain.json`, and
`--record-measurements` to record the measurements again, only on purpose; then
review the change and the lesson that shows it. Set `ANVAYA_ENVIRONMENT` to
describe the machine in words.
