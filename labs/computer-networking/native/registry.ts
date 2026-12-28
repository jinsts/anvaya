// Native lab for Computer Networking, registered with the shared native
// runner (scripts/native.ts, ADR 0010). Lessons add their network scripts,
// captures and measurements here; README.md says how to set up the tools.
// From the repository root:
//
//   node labs/computer-networking/native/registry.ts
//
// with the variables that README.md lists; anything that needs a missing tool is skipped.
// Every script runs in a network namespace of its own and never touches the
// host's interfaces or the internet.
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  main,
  type Artifact,
  type Measurement,
  type Registry,
} from '../../../scripts/native.ts';
import {
  parseOffload,
  parseRouter,
  parseSegment,
} from '../layers-and-encapsulation/syn-bytes.ts';
import { parseTimed } from '../packet-captures/parse.ts';
import { parseExchange } from '../socket-framing/recording.ts';
import { parseBottleneck } from '../tcp-congestion-control/recording.ts';

const directory = dirname(fileURLToPath(import.meta.url));

// layers-and-encapsulation: a client and a server namespace on a veth pair.
const LINK = [
  'layers-and-encapsulation/link.sh',
  'layers-and-encapsulation/server.mjs',
  'layers-and-encapsulation/client.mjs',
];

export const ARTIFACTS: Artifact[] = [
  // layers-and-encapsulation: the client's SYN and the three segments of a
  // 3,000-byte write, with their Ethernet headers, and the link's MTU.
  {
    kind: 'netns',
    script: 'layers-and-encapsulation/capture.sh',
    files: LINK,
    uses: ['tcpdump'],
    file: 'layers-and-encapsulation/capture.txt',
  },
  // ethernet-switching: what a Linux bridge sends out of each port while it
  // learns, filters and forgets, with its ageing time.
  {
    kind: 'netns',
    script: 'ethernet-switching/learning.sh',
    files: [
      'ethernet-switching/bridge.sh',
      'ethernet-switching/echo.mjs',
      'ethernet-switching/send.mjs',
    ],
    uses: ['tcpdump'],
    file: 'ethernet-switching/learning.txt',
  },
  // address-resolution: the ARP exchange before a host's first datagram to
  // a new neighbour, and both hosts' neighbour tables.
  {
    kind: 'netns',
    script: 'address-resolution/neigh.sh',
    files: ['address-resolution/udp.mjs'],
    uses: ['tcpdump'],
    file: 'address-resolution/neigh.txt',
  },
  // latency-and-bandwidth: the round trips before each of two responses on
  // one connection, and a new connection's congestion window.
  {
    kind: 'netns',
    script: 'latency-and-bandwidth/rounds.sh',
    files: [
      'latency-and-bandwidth/server.mjs',
      'latency-and-bandwidth/client.mjs',
      'latency-and-bandwidth/hold.mjs',
    ],
    uses: ['tcpdump'],
    file: 'latency-and-bandwidth/rounds.txt',
  },
  // longest-prefix-routing: a client's routing table, the kernel's choices
  // from it, and which machine answers probes with short TTLs.
  {
    kind: 'netns',
    script: 'longest-prefix-routing/routes.sh',
    files: ['longest-prefix-routing/probe.mjs'],
    uses: ['tcpdump'],
    file: 'longest-prefix-routing/routes.txt',
  },
  // connection-tracking: two clients behind one address, a connection from
  // outside, and an idle connection whose entry expires.
  {
    kind: 'netns',
    script: 'connection-tracking/nat.sh',
    files: [
      'connection-tracking/router.nft',
      'connection-tracking/server.mjs',
      'connection-tracking/listen.mjs',
    ],
    uses: ['tcpdump', 'nft', 'curl'],
    file: 'connection-tracking/nat.txt',
  },
  // tcp-connections: both ends' states and the packets as a connection opens
  // and closes, a lost SYN-ACK, a refusal, an abort, and a client with two
  // ports.
  {
    kind: 'netns',
    script: 'tcp-connections/lifecycle.sh',
    files: ['tcp-connections/client.mjs', 'tcp-connections/server.mjs'],
    uses: ['tcpdump', 'nft'],
    file: 'tcp-connections/lifecycle.txt',
  },
  // tcp-reliability: a lost segment repaired by duplicate ACKs and by the
  // timer, a lost SYN, and the timer backing off.
  {
    kind: 'netns',
    script: 'tcp-reliability/loss.sh',
    files: ['tcp-reliability/client.mjs', 'tcp-reliability/server.mjs'],
    uses: ['tcpdump', 'nft'],
    file: 'tcp-reliability/loss.txt',
  },
  // tcp-flow-control: a program that does not read, a window that closes, and
  // a lost window update that only the sender's probe repairs.
  {
    kind: 'netns',
    script: 'tcp-flow-control/window.sh',
    files: [
      'tcp-flow-control/client.mjs',
      'tcp-flow-control/read.mjs',
      'tcp-flow-control/server.mjs',
    ],
    uses: ['tcpdump', 'nft'],
    file: 'tcp-flow-control/window.txt',
  },
  // socket-framing: where writes, segments and reads cut the same bytes,
  // datagrams for comparison, and a write that is only partly taken.
  {
    kind: 'netns',
    script: 'socket-framing/cuts.sh',
    files: [
      'socket-framing/cuts-client.mjs',
      'socket-framing/cuts-server.mjs',
      'socket-framing/short.mjs',
    ],
    uses: ['tcpdump'],
    file: 'socket-framing/cuts.txt',
  },
  // socket-backlog: a listening socket whose program is stopped, runs again
  // and is killed, and the SYNs of a client that finds its queue full.
  {
    kind: 'netns',
    script: 'socket-backlog/backlog.sh',
    files: [
      'socket-backlog/clients.mjs',
      'socket-framing/model.ts',
      'socket-framing/relay.ts',
    ],
    uses: ['tcpdump'],
    file: 'socket-backlog/backlog.txt',
  },
  // socket-backlog: whether a new server can listen on an old one's port.
  {
    kind: 'output',
    source: 'socket-backlog/bind.c',
    flags: ['-std=gnu17', '-O1', '-Wall', '-Wextra', '-Werror'],
    file: 'socket-backlog/bind.txt',
  },
  // socket-timeouts: what each call returns while a connection is closed, and
  // an answer sent before the request was read.
  {
    kind: 'output',
    source: 'socket-timeouts/calls.c',
    flags: ['-std=gnu17', '-O1', '-Wall', '-Wextra', '-Werror'],
    file: 'socket-timeouts/calls.txt',
  },
  // socket-timeouts: the packets of three ways to close, and clients that wait
  // for a silent and for a slow server.
  {
    kind: 'netns',
    script: 'socket-timeouts/closing.sh',
    files: [
      'socket-timeouts/packets.mjs',
      'socket-timeouts/wait.mjs',
      'socket-timeouts/drip.mjs',
      'socket-framing/model.ts',
      'socket-framing/relay.ts',
    ],
    uses: ['tcpdump'],
    file: 'socket-timeouts/closing.txt',
  },
  // tls-handshake: a first visit, a retry, TLS 1.2, a resumed session and early
  // data, as the client and as someone on the way see them; a changed bit; and
  // an order that is sent again.
  {
    kind: 'netns',
    script: 'tls-handshake/handshakes.sh',
    files: ['tls-handshake/tap.mjs'],
    uses: ['openssl'],
    file: 'tls-handshake/handshakes.txt',
  },
  // certificate-validation: what clients say about good and bad certificates,
  // what their servers read, a revoked one, and a client's certificate.
  {
    kind: 'netns',
    script: 'certificate-validation/chains.sh',
    uses: ['openssl'],
    file: 'certificate-validation/chains.txt',
  },
  // dns-resolution: referrals from the root down, a resolver's cache, a change
  // that clients see late, and a question over UDP and TCP.
  {
    kind: 'netns',
    script: 'dns-resolution/dns.sh',
    files: [
      'dns-resolution/authority.ts',
      'dns-resolution/model.ts',
      'dns-resolution/resolver.ts',
      'dns-resolution/wire.ts',
      'dns-resolution/zones.mjs',
    ],
    uses: ['dig', 'tcpdump'],
    file: 'dns-resolution/dns.txt',
  },
  // http1: messages as bytes, connections that are kept, an order that curl
  // sends twice, and a server that refuses early data.
  {
    kind: 'netns',
    script: 'http1/http.sh',
    files: ['http1/early.mjs', 'http1/raw.mjs', 'http1/server.mjs'],
    uses: ['curl', 'openssl'],
    file: 'http1/http.txt',
  },
  // http2: one connection for several requests, and the frames on it.
  {
    kind: 'netns',
    script: 'http2/http2.sh',
    files: ['http2/frames.mjs', 'http2/server.mjs'],
    uses: ['curl', 'openssl'],
    file: 'http2/http2.txt',
  },
  // load-balancing: a small balancer on layer 4 and 7 in front of three backends.
  {
    kind: 'netns',
    script: 'load-balancing/balancer.sh',
    files: ['load-balancing/backend.mjs', 'load-balancing/balancer.mjs'],
    uses: ['curl'],
    file: 'load-balancing/balancer.txt',
  },
  // health-and-draining: a deploy with and without draining.
  {
    kind: 'netns',
    script: 'health-and-draining/deploy.sh',
    files: [
      'health-and-draining/backend.mjs',
      'health-and-draining/balancer.mjs',
    ],
    uses: ['curl'],
    file: 'health-and-draining/deploy.txt',
  },
  // connection-pools: a pool that keeps a connection longer than the server.
  {
    kind: 'netns',
    script: 'connection-pools/pools.sh',
    files: [
      'connection-pools/idle.mjs',
      'connection-pools/pool.mjs',
      'socket-framing/model.ts',
      'socket-framing/relay.ts',
    ],
    uses: ['nft', 'tcpdump'],
    file: 'connection-pools/pools.txt',
  },
  // http-caching: a small cache between curl and an origin.
  {
    kind: 'netns',
    script: 'http-caching/caching.sh',
    files: ['http-caching/origin.mjs', 'http-caching/cache.mjs'],
    uses: ['curl'],
    file: 'http-caching/caching.txt',
  },
  // packet-captures: five connections in one capture, at both ends.
  {
    kind: 'netns',
    script: 'packet-captures/capture.sh',
    files: [
      'packet-captures/network.sh',
      'packet-captures/order.mjs',
      'packet-captures/server.mjs',
    ],
    uses: ['curl', 'nft', 'openssl', 'tcpdump'],
    file: 'packet-captures/capture.txt',
  },
  // network-diagnosis: five requests that fail for five reasons.
  {
    kind: 'netns',
    script: 'network-diagnosis/failures.sh',
    files: [
      'network-diagnosis/keep.mjs',
      'network-diagnosis/server.mjs',
      'network-diagnosis/upload.mjs',
      'packet-captures/network.sh',
    ],
    uses: ['curl', 'dig', 'nft', 'openssl', 'tcpdump'],
    file: 'network-diagnosis/failures.txt',
  },
];

export const MEASUREMENTS: Measurement[] = [
  // layers-and-encapsulation: the same SYN as bytes, read into its headers.
  {
    kind: 'netns',
    script: 'layers-and-encapsulation/syn-bytes.sh',
    files: LINK,
    uses: ['tcpdump'],
    file: 'layers-and-encapsulation/syn-bytes.json',
    parse: (stdout: string) => parseSegment(stdout),
  },
  // layers-and-encapsulation: the headers of the write's first data
  // segment, to show the options every data segment carries.
  {
    kind: 'netns',
    script: 'layers-and-encapsulation/segment-bytes.sh',
    files: LINK,
    uses: ['tcpdump'],
    file: 'layers-and-encapsulation/segment-bytes.json',
    parse: (stdout: string) => parseSegment(stdout),
  },
  // layers-and-encapsulation: the 3,000-byte write with offload at its
  // default, as each side's capture sees it.
  {
    kind: 'netns',
    script: 'layers-and-encapsulation/offload.sh',
    files: LINK,
    uses: ['tcpdump'],
    file: 'layers-and-encapsulation/offload.json',
    parse: (stdout: string) => parseOffload(stdout),
  },
  // layers-and-encapsulation: a SYN on both sides of a router, to show which
  // header fields the router changes.
  {
    kind: 'netns',
    script: 'layers-and-encapsulation/router.sh',
    files: [
      'layers-and-encapsulation/server.mjs',
      'layers-and-encapsulation/client.mjs',
    ],
    uses: ['tcpdump'],
    file: 'layers-and-encapsulation/router.json',
    parse: (stdout: string) => parseRouter(stdout),
  },
  // tcp-congestion-control: the window and the round trip of long transfers
  // with three algorithms through a slow link with a short or a long queue.
  {
    kind: 'netns',
    script: 'tcp-congestion-control/bottleneck.sh',
    files: [
      'tcp-congestion-control/client.mjs',
      'tcp-congestion-control/server.mjs',
    ],
    uses: ['tc'],
    file: 'tcp-congestion-control/bottleneck.json',
    args: { quick: ['0.3', '1'], full: ['6', '2'] },
    parse: (stdout: string) => parseBottleneck(stdout),
  },
  // socket-framing: requests to the relay whose length and message are written
  // separately or together, and the packets of one of them.
  {
    kind: 'netns',
    script: 'socket-framing/exchange.sh',
    files: [
      'socket-framing/exchange.mjs',
      'socket-framing/model.ts',
      'socket-framing/relay.ts',
    ],
    uses: ['tcpdump'],
    file: 'socket-framing/exchange.json',
    args: { quick: ['1', '3'], full: ['3', '21'] },
    parse: (stdout: string) => parseExchange(stdout),
  },
  // packet-captures: one HTTPS request with its name lookup, packet by packet.
  {
    kind: 'netns',
    script: 'packet-captures/request.sh',
    files: ['packet-captures/network.sh', 'packet-captures/server.mjs'],
    uses: ['curl', 'dig', 'openssl', 'tc', 'tcpdump'],
    file: 'packet-captures/request.json',
    parse: (stdout: string) => ({ packets: parseTimed(stdout) }),
  },
];

export const REGISTRY: Registry = {
  root: resolve(directory, '..'),
  toolchainFile: join(directory, 'toolchain.json'),
  artifacts: ARTIFACTS,
  measurements: MEASUREMENTS,
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main(REGISTRY);
