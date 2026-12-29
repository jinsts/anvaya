# Native lab

The subject's native evidence: packet captures, socket and route state, and
measurements, each recorded by a shell script that runs in a network
namespace of its own. `registry.ts` registers them with the shared native
runner (`scripts/native.ts`,
[ADR 0010](../../../docs/adr/0010-shared-native-runner.md)), which runs them,
compares each normalized capture with its committed copy and validates each
measurement. `toolchain.json` records the tool versions the artifacts were
made with. Nothing here opens the host's interfaces or reaches the internet.

## Tools

| Tool                             | Setup                                                      | Variable                                   |
| -------------------------------- | ---------------------------------------------------------- | ------------------------------------------ |
| Network namespaces (util-linux)  | The machine's own `unshare`, `nsenter` and `setsid`        | `ANVAYA_UNSHARE=/usr/bin/unshare`          |
| tcpdump 4.99.6                   | `sh scripts/setup-network-tools-ubuntu.sh /tmp/anvaya-net` | `ANVAYA_TCPDUMP=/tmp/anvaya-net/tcpdump`   |
| `ip` and `ss` from iproute2 6.19 | The same script                                            | `ANVAYA_IPROUTE2=/tmp/anvaya-net/iproute2` |
| openssl 3.5.5                    | The same script                                            | `ANVAYA_OPENSSL=/tmp/anvaya-net/openssl`   |
| dig 9.20                         | The same script                                            | `ANVAYA_DIG=/tmp/anvaya-net/dig`           |
| curl 8.18                        | The same script                                            | `ANVAYA_CURL=/tmp/anvaya-net/curl`         |

The runner also knows nft, `tc` and arping, which the same setup
script extracts; a lesson that declares one adds its variable here and to
`native.test.ts`. A script's PATH holds only `ip`, `ss`, Node.js, the text
utilities listed in `scripts/native.ts` and the tools its registry entry
declares in `uses`: a known tool it did not declare refuses to run, and any
other command is not found. When a script ends, the runner ends everything it
left running.

The namespaces are user namespaces (`unshare --map-root-user --net`), so the
scripts are root only inside them. A container or kernel setting that forbids
user namespaces makes the runner report `netns` as absent, with the reason,
and skip every script. Node.js is the one that runs the gate.

## Run

From the repository root, with the variables set:

```sh
node labs/computer-networking/native/registry.ts
```

The report lists each tool as present or absent and each capture as `same`,
`changed` or `skipped`. Captures are normalized before they are compared:
ephemeral ports become E1, E2 …, sequence numbers become relative, and
receive windows and TCP options other than the MSS are dropped. Use
`--record` to rewrite the captures and `toolchain.json`, and
`--record-measurements` to rerun the measurements, only on purpose; then
review the change and the lessons that display it. `pnpm test` runs the same
registry through `native.test.ts`, which skips the tests of any tool whose
variable is unset.

## Files

Each lesson's scripts and recordings live in its lab folder and are listed in
`registry.ts`, which names the lesson that uses each one.
