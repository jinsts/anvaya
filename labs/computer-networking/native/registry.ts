// Native lab for Computer Networking, registered with the shared native runner
// (scripts/native.ts, ADR 0010). Every script runs in network namespaces of
// its own; shop-net.sh builds the small network they share. README.md says
// how to set up the tools. From the repository root:
//
//   node labs/computer-networking/native/registry.ts
//
// with ANVAYA_UNSHARE, ANVAYA_IPROUTE2 and ANVAYA_TCPDUMP set.
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  main,
  type Artifact,
  type Measurement,
  type Registry,
} from '../../../scripts/native.ts';

const directory = dirname(fileURLToPath(import.meta.url));
const SHOP_NET = 'native/shop-net.sh';

/** The bytes of each named frame in `NAME` and `tcpdump -xx` output. */
export function hexFrames(text: string): Record<string, string> {
  const frames: Record<string, string> = {};
  let name = '';
  for (const line of text.split('\n')) {
    const dump = line.match(/^\s+0x[0-9a-f]{4}:\s+([0-9a-f ]+)$/);
    if (dump) frames[name] += dump[1]!.replaceAll(' ', '');
    else if (/^\w+$/.test(line)) frames[(name = line)] = '';
  }
  if (Object.values(frames).some((hex) => hex.length < 2 * 54))
    throw new Error('A capture has no complete frame');
  return frames;
}

export const ARTIFACTS: Artifact[] = [
  // layers-and-encapsulation: a 4,300-byte reply in packets that fit the MTU.
  {
    kind: 'netns',
    script: 'layers-and-encapsulation/split.sh',
    files: [SHOP_NET, 'layers-and-encapsulation/reply.mjs'],
    uses: ['tcpdump'],
    file: 'layers-and-encapsulation/split.txt',
  },
];

export const MEASUREMENTS: Measurement[] = [
  // layers-and-encapsulation: one SYN's bytes on both sides of the router.
  // Its port, sequence number, timestamp and IP identification vary.
  {
    kind: 'netns',
    script: 'layers-and-encapsulation/hops.sh',
    files: [SHOP_NET, 'layers-and-encapsulation/reply.mjs'],
    uses: ['tcpdump'],
    file: 'layers-and-encapsulation/hops.json',
    parse: (stdout) => ({ frames: hexFrames(stdout) }),
  },
];

export const REGISTRY: Registry = {
  root: resolve(directory, '..'),
  toolchainFile: join(directory, 'toolchain.json'),
  checks: [],
  artifacts: ARTIFACTS,
  measurements: MEASUREMENTS,
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main(REGISTRY);
