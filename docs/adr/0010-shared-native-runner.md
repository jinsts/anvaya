# 0010 — Shared native runner

Date: 2026-11-26. Status: proposed; implemented locally for owner review.

## Context

Computer Architecture & Execution records compiler listings, symbol tables,
program output and measurements, and checks them for drift with
`labs/computer-architecture-execution/compilation-and-execution/native/verify-native.mjs`.
That script mixed the subject's registry of programs with the machinery that
builds them, and knew only one compiler. The approved Operating Systems &
Runtime Internals proposal adds system-call traces (strace 6.19), JVM
listings and runs (OpenJDK 21), Go escape analysis and runs (Go 1.26), and
container runs (Docker). The owner decided on 2026-11-25 to extract one
shared runner that both subjects use, as a platform change before the
subject's first lesson. Two more facts shaped it:

- The recorded artifacts must stay byte-identical: the architecture drift
  check compares 28 files.
- The recordings may be reproduced on hosts other than the owner's Ubuntu
  26.04. On Ubuntu 24.04, GCC 15.2 from 26.04 still assembled and linked with
  the host's binutils 2.42, because Ubuntu's GCC runs
  `/usr/bin/x86_64-linux-gnu-as` and `-ld` by absolute path, ahead of `PATH`
  and `-B`. The linked disassembly then differed in its alignment padding.

## Options

1. **Copy the script** into the new subject. Two runners would drift apart,
   and each new toolchain would be added twice.
2. **One shared runner and a registry per subject.** The runner detects tools,
   generates each kind of artifact, compares, records and reports; a subject
   lists its programs, artifacts and measurements as data.
3. **Containers for every toolchain.** Reproducible images, but Docker becomes
   a requirement for every native check, and pinned images still need a
   registry to pull from.

## Decision

Adopt option 2.

- `scripts/native.ts` is the runner. It finds each tool only from its
  variable: `ANVAYA_CC` (with `ANVAYA_BINUTILS` for `objdump` and `nm`),
  `ANVAYA_CC_ARM64`, `ANVAYA_STRACE`, `ANVAYA_JAVA_HOME`, `ANVAYA_GO` and
  `ANVAYA_DOCKER`. A tool that is unset or does not run, such as strace where
  `ptrace` is forbidden or Docker without a daemon, is absent, and every
  check, artifact and measurement that needs it is reported as skipped with
  the reason.
- Artifact kinds: the six the architecture subject used (function listings,
  undefined symbols, vectorization reports, object and linked disassembly,
  program output), plus normalized `strace -f` traces, `javap` listings, Java
  and Go program output, Go escape analysis and container output. Checks
  compile and run C, Java and Go programs whose own assertions must pass.
- A subject's `toolchain.json` records each tool's identity. An artifact is
  compared only when every tool it needs reports the recorded identity;
  otherwise it is skipped and the report says which version differs. Checks
  run with any version.
- `--record` and `--record-measurements [--only …]` are the only ways to
  rewrite files. A recorded measurement keeps its date, tool versions, kernel
  (`uname -r`), CPU, caches, whether it ran in a VM, in WSL or as root, the
  command, and an optional `ANVAYA_ENVIRONMENT` description. Timings carry no
  thresholds.
- Traces are made comparable by replacing process IDs with P1, P2 … and the
  temporary folder with `.`, and by starting from a marker line chosen by the
  lesson. The JVM runs without `JAVA_TOOL_OPTIONS`, `_JAVA_OPTIONS` and
  `JDK_JAVA_OPTIONS`, and Go with `GOTOOLCHAIN=local`. Containers run with no
  network, no capabilities and `no-new-privileges`.
- Setup scripts in `scripts/` extract each toolchain from Ubuntu packages
  without root, sharing `scripts/ubuntu-packages.sh`. By default they use the
  machine's package sources, as before; `ANVAYA_UBUNTU_SUITE=resolute` uses a
  private package list for Ubuntu 26.04 on another release. The GCC script
  also extracts binutils 2.46 and points GCC at it with a specs file. The
  architecture's two GCC scripts move there from its native lab.
- `verify-native.mjs` keeps its path and command and becomes the
  architecture's registry; `labs/operating-systems-runtime-internals/native/`
  holds the new subject's registry, toolchain record, test and README.

## Consequences

The architecture drift check still reports all 28 artifacts unchanged, on the
owner's toolchain reproduced on Ubuntu 24.04. A new subject adds a registry,
not a runner, and a new kind of evidence is added once. The runner's logic is
tested in every gate run with stand-in tools, and against the real JDK, Go
and strace when their variables are set. Cost: the gate needs more
variables to run every native check, and the GCC folder must be set up with
its binutils for listings to compare. The JDK cannot come from Ubuntu 26.04 on
older releases, because its build needs glibc 2.42, so the setup script takes
the machine's own build of the same version; its identity is the `javac`
version. Docker recordings still need the owner's machine where no daemon
runs, as in this change's cloud container.

## Amendment: network namespaces — 2026-12-16

Status: proposed; implemented locally for owner review.

**Context.** The approved Computer Networking proposal records packet
captures, socket and route tables and DNS answers, and the owner decided on
2026-12-16 that root may be used only inside `unshare -n` namespaces, never on
the host's interfaces. Captures vary from run to run in their ephemeral ports,
initial sequence numbers, timestamps and window sizes, and the kernel's
network stack shapes what they show.

**Decision.**

- Four tools join the runner, found only from their variables:
  `ANVAYA_UNSHARE` (util-linux `unshare`, with `nsenter` beside it),
  `ANVAYA_IPROUTE2` (a folder with `ip` and `ss`), `ANVAYA_TCPDUMP` and
  `ANVAYA_DIG`. `scripts/setup-network-tools-ubuntu.sh` extracts tcpdump
  4.99.6, iproute2 6.19 and dig 9.20 from Ubuntu 26.04 packages, with the
  libraries they need, and writes wrappers; `unshare` is the machine's own.
- A network script is a shell script in the subject's lab. The runner runs it
  with `unshare --map-root-user --net`, so it is root only in a new user and
  network namespace, even when the runner itself is root, and sees only that
  namespace's interfaces. Its folder holds the script, its declared files and
  a `bin` folder with `ip`, `ss`, `node`, `unshare`, `nsenter` and the tools it
  declares in `uses`; an undeclared `tcpdump` or `dig` refuses to run. Helpers
  sourced before it bring the loopback up, start peer namespaces inside its
  own (`peer`, `in_peer`) for veth pairs, and capture a declared number of
  packets once tcpdump is listening (`capture_start`, `capture_wait`,
  `capture_print`); a capture that sees fewer packets within 10 seconds
  fails.
- Two kinds use it. A `netns` artifact is the script's output after
  `normalizeNetwork`: ephemeral ports become E1, E2 …, SYN and SYN-ACK
  sequence numbers become tcpdump's relative 0 and 1, windows and TCP options
  other than the MSS are dropped, and dig's query ID, timing and date are
  removed. A hex dump is refused there; a `netns` measurement hands the raw
  output to its parser and records it with provenance instead.
- The namespace's identity is the kernel series (major and minor version),
  plus util-linux's version as `runtime`, which is never compared. A network
  artifact is therefore compared only on the kernel series it was recorded
  with. Where a namespace cannot be created, the namespace is absent with the
  reason, and tcpdump with it: tcpdump's check, like every capture, runs only
  inside a namespace. Where tcpdump may not capture, it is absent with
  tcpdump's own message.
- Recording writes to `toolchain.json` only the tools the subject's registry
  uses, so a machine with more tools set adds nothing unrelated.

**Consequences.** Network evidence is drift-checked like the other
artifacts, in every gate run where the variables are set, and the runner's
handling of it is tested with stand-in tools on every machine. The real-tool
tests capture a loopback handshake twice and compare, resolve a neighbour
across a veth pair to a peer namespace, measure a hex dump and query a local
DNS server with dig. The kernel series in the identity means recordings made
in the agent's container (6.18) are skipped, with the reason, on the owner's
WSL2 kernel until the owner records them there, and the reverse. Impaired
links (`tc netem`) and NAT rules (`nft`) are not part of this change: netem is
missing from this container's kernel and stays owner-run, and `nft` is to be
pinned like the others before the chapter that needs it.

## Amendment: NAT, HTTP and link tools, and a script's PATH — 2026-12-25

Status: approved by the owner on 2026-12-25; implemented for owner review.

**Context.** Chapter 2 of Computer Networking records NAT rules and tracked
connections, and the Chapter 1 audit (F5) listed claims that no declared tool
could record. It also found that the runner refused only an undeclared
`tcpdump` or `dig`: a script's PATH ended with the caller's, so any other
command on the machine was reachable without being declared or recorded. While
this change was tested, the latency lesson's script turned out to leave its
server running, which held the script's output open until the runner's
120-second limit on every gate run, and left the server behind.

**Decision.**

- Five tools join `uses`. `nft` (`ANVAYA_NFT`, nftables 1.1.6) is present only
  where it can add a table inside a namespace. `curl` (`ANVAYA_CURL`, 8.18)
  records its own, OpenSSL's and nghttp2's versions, not the machine's zlib.
  `arping` (`ANVAYA_ARPING`, iputils) sends ARP requests and announcements.
  `tc` comes from the iproute2 folder. `netem` is the same command where the
  kernel can also delay packets, checked by adding a 1 ms delay inside a
  namespace: a script that needs a delay declares `netem`, and is skipped,
  not failed, where the kernel lacks it.
- A script's PATH is its `bin` folder alone: `ip`, `ss`, `node`, `unshare`,
  `nsenter`, a fixed list of the machine's text and process utilities
  (`UTILITIES` in `scripts/native.ts`) and the tools it declared. A known tool
  that is not declared refuses to run by name; any other command is not
  found. This prevents an accidental dependency; it is not a sandbox, since a
  script can still name an absolute path.
- A script runs in a session of its own (util-linux `setsid`), and when it
  ends, every process it left in that session's group is ended, so its output
  closes and its namespaces go away.
- `normalizeNetwork` also makes `/proc/net/nf_conntrack` comparable: ports as
  elsewhere, the seconds left as T, and no reference count.
- `ubuntu_extract` refreshes a private package list once when a download
  fails, because the archive removes a package version when it is superseded.

**Consequences.** The four Chapter 1 captures are unchanged, and the
networking registry finishes in seconds instead of minutes. Refusals are
tested for every known tool, for an unknown command and for a kernel without
netem or nf_tables, with stand-in tools on every machine; the real-tool tests
fetch through a masquerading router, announce an address and shape a link.
This container's kernel has no netem, so delayed-link recordings still need
another machine. nft's interactive mode links libedit, whose Ubuntu 26.04
build needs glibc 2.42, so nft uses the machine's own copy.

## Amendment: openssl for TLS recordings — 2026-12-27

Status: approved by the owner with the Computer Networking proposal
(2026-12-16: OpenSSL "extracted from Ubuntu 26.04 like the other tools");
implemented for owner review.

**Context.** Chapter 5 of Computer Networking records TLS handshakes and
certificate checks. The machine's own `openssl` depends on the base image, reads
the machine's configuration and trusts the machine's certificates.

**Decision.**

- `openssl` (`ANVAYA_OPENSSL`, 3.5.5) joins `uses`. Its identity is the line of
  `openssl version`, which names both the program and the library it loaded.
- The setup script's wrapper points `OPENSSL_CONF` at the configuration from the
  same package.
- Scripts make their own test authority and certificates, with fixed dates, and
  check them at a fixed time (`-attime`). They pass `-no-CAfile`, `-no-CApath`
  and `-no-CAstore`, so that the machine's trusted certificates decide nothing.
  No certificate or key is committed.
- Nothing is added to `normalizeNetwork`. Keys, random values and signatures
  differ in every handshake, so a script prints only the lines a lesson needs.

**Consequences.** No existing capture changes. The tests refuse an undeclared
`openssl`, skip a script where its library does not load, and with the real tool
issue a certificate and record a TLS 1.3 handshake twice with the same result.
Without `-attime` or the three options, a recording would change with the date or
the machine.
