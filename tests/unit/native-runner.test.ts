import { execFileSync } from 'node:child_process';
import {
  chmodSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  detectTools,
  functionListing,
  normalizeTrace,
  normalizeNetwork,
  objdumpBlock,
  runNative,
  splitSummary,
  toolsFor,
  UTILITIES,
  type Registry,
  type StraceRecording,
} from '../../scripts/native.ts';

// Stand-ins for the real toolchains, so the runner's own logic is tested the
// same way on every machine. Each answers its version question the way the
// real tool does and produces fixed output.
/** The machine's setsid, by path: a script's own PATH does not hold it. */
const SETSID = execFileSync('sh', ['-c', 'command -v setsid'], {
  encoding: 'utf8',
}).trim();
const script = (...lines: string[]) => ['#!/bin/sh', ...lines, ''].join('\n');
const FAKES: Record<string, string> = {
  'bin/cc': script(
    'case "$1" in',
    '  --version) echo "fakecc (Fake 1.0) 1.0"; exit 0 ;;',
    '  -dumpmachine) echo "x86_64-fake-linux-gnu"; exit 0 ;;',
    'esac',
    'out=',
    'while [ $# -gt 0 ]; do',
    '  if [ "$1" = -o ]; then out=$2; shift; fi',
    '  shift',
    'done',
    // The "program" prints its arguments.
    `printf '#!/bin/sh\\necho "ran $*"\\nif [ -x ./helper ]; then echo "helper installed"; fi\\n' > "$out"`,
    'chmod +x "$out"',
  ),
  'binutils/objdump': script('echo "GNU objdump (Fake) 9.9"'),
  'bin/strace': script(
    'if [ "$1" = -V ]; then echo "strace -- version ${FAKE_STRACE_VERSION:-6.19}"; exit 0; fi',
    'out=/dev/null; summary=',
    'while [ $# -gt 0 ]; do',
    '  case "$1" in',
    '    -o) out=$2; shift 2 ;;',
    '    -C) summary=1; shift ;;',
    '    -*) shift ;;',
    '    *) break ;;',
    '  esac',
    'done',
    'if [ -n "$FAKE_STRACE_DENIED" ]; then echo "strace: ptrace(PTRACE_TRACEME, ...): Operation not permitted" >&2; exit 1; fi',
    // Like strace: trace the program, then exit with its status.
    '"$@"; status=$?',
    '{',
    `  printf '%s\\n' "4242 execve(\\"$1\\", [\\"$1\\"], 0x7ffd0000 /* 3 vars */) = 0"`,
    `  printf '%s\\n' "4242 getpid()                          = 4242"`,
    `  printf '%s\\n' "4243 write(1, \\"child of 4242 in $PWD\\", 9) = 9"`,
    `  printf '%s\\n' "4242 exit_group(0)                     = ?"`,
    `  printf '%s\\n' "4242 +++ exited with 0 +++"`,
    '  if [ -n "$summary" ]; then',
    `    printf '%s\\n' "% time     seconds  usecs/call     calls    errors syscall"`,
    `    printf '%s\\n' "100.00    0.000001           1         1           getpid"`,
    '  fi',
    '} > "$out"',
    'exit $status',
  ),
  'java/bin/javac': script(
    'if [ "$1" = -version ]; then echo "javac 21.0.13.1"; exit 0; fi',
    'touch "$2/Fake.class"',
  ),
  'java/bin/java': script(
    'if [ "$1" = -version ]; then echo \'openjdk version "21.0.13.1" 2026-11-17\' >&2; exit 0; fi',
    // The runner removes these, so a program never sees them.
    'if [ -n "$JAVA_TOOL_OPTIONS$_JAVA_OPTIONS" ]; then echo "options leaked"; exit 1; fi',
    'echo "java ran"',
  ),
  'java/bin/javap': script(
    'echo \'Compiled from "Fake.java"\'',
    'echo "class Fake {}"',
  ),
  'bin/go': script(
    'case "$1" in',
    '  version) echo "go version go1.26.8 linux/amd64" ;;',
    '  build) echo "# command-line-arguments" >&2; echo "$PWD/fake.go:3:6: can inline twice" >&2 ;;',
    '  run) echo "go ran" ;;',
    'esac',
  ),
  'bin/docker': script(
    'case "$1" in',
    '  version) echo "29.0.0" ;;',
    '  run) echo "container ran" ;;',
    'esac',
  ),
  // The namespace stand-ins run the command where they are: the runner's own
  // logic needs no namespace, and the real tools are tested below.
  'util/unshare': script(
    'if [ "$1" = --version ]; then echo "unshare from util-linux 9.9"; exit 0; fi',
    'if [ -n "$FAKE_NETNS_DENIED" ]; then echo "unshare: unshare failed: Operation not permitted" >&2; exit 1; fi',
    'while [ $# -gt 0 ]; do case "$1" in --) shift; break ;; -*) shift ;; *) break ;; esac; done',
    'exec "$@"',
  ),
  'util/nsenter': script('exit 0'),
  // The real one: the prelude signals the group it creates.
  'util/setsid': script(`exec ${SETSID} "$@"`),
  'net/iproute2/ip': script(
    'if [ "$1" = -V ]; then echo "ip utility, iproute2-9.9"; fi',
  ),
  'net/iproute2/ss': script(
    'if [ "$1" = -V ]; then echo "ss utility, iproute2-9.9"; exit 0; fi',
    'echo "ESTAB 0 0 127.0.0.1:8080 127.0.0.1:41000"',
  ),
  'net/iproute2/tc': script(
    'if [ "$1" = -V ]; then echo "tc utility, iproute2-9.9"; exit 0; fi',
    'if [ -n "$FAKE_NO_NETEM" ]; then echo "Error: Specified qdisc kind is unknown." >&2; exit 2; fi',
    'echo "tc $*"',
  ),
  'net/nft': script(
    'if [ "$1" = --version ]; then echo "nftables v9.9 (Fake)"; exit 0; fi',
    'if [ -n "$FAKE_NFT_DENIED" ]; then echo "Error: Could not process rule: Operation not supported" >&2; exit 1; fi',
    'echo "nft $*"',
  ),
  'net/curl': script(
    'if [ "$1" = --version ]; then echo "curl 9.9 (x86_64-fake) libcurl/9.9 OpenSSL/9.8 zlib/1.3 nghttp2/9.7"; exit 0; fi',
    'echo "curl $*"',
  ),
  'net/arping': script(
    'if [ "$1" = -V ]; then echo "arping from iputils 99990101"; exit 0; fi',
    'echo "arping $*"',
  ),
  'net/openssl': script(
    'if [ "$1" = version ]; then',
    '  if [ -n "$FAKE_OPENSSL_BROKEN" ]; then echo "openssl: error while loading shared libraries: libssl.so.3" >&2; exit 127; fi',
    '  echo "OpenSSL 9.8 1 Jan 2099 (Library: OpenSSL 9.8 1 Jan 2099)"; exit 0',
    'fi',
    'echo "openssl $*"',
  ),
  'net/tcpdump': script(
    'if [ "$1" = --version ]; then printf "tcpdump version 9.9\\nlibpcap version 9.9 (fake)\\n"; exit 0; fi',
    'read=; write=',
    'while [ $# -gt 0 ]; do',
    '  case "$1" in',
    '    -r) read=$2; shift 2 ;;',
    '    -w) write=$2; shift 2 ;;',
    '    -i|-c|-Z) shift 2 ;;',
    // The capture check: tcpdump refuses without CAP_NET_RAW.
    '    -d) if [ -n "$FAKE_CAPTURE_DENIED" ]; then echo "tcpdump: any: You don\'t have permission to perform this capture on that device" >&2; exit 1; fi; exit 0 ;;',
    '    *) shift ;;',
    '  esac',
    'done',
    'if [ -n "$write" ]; then',
    '  echo "tcpdump: listening on lo, link-type EN10MB (Ethernet), snapshot length 262144 bytes" >&2',
    '  if [ -n "$FAKE_CAPTURE_SHORT" ]; then sleep 5; fi',
    '  {',
    `    echo "IP 127.0.0.1.41000 > 127.0.0.1.8080: Flags [S], seq 3505132636, win 65495, options [mss 65495,sackOK,TS val 3234720865 ecr 0,nop,wscale 10], length 0"`,
    `    echo "IP 127.0.0.1.8080 > 127.0.0.1.41000: Flags [S.], seq 1789, ack 3505132637, win 65483, options [mss 65495,sackOK,TS val 3234720865 ecr 3234720865,nop,wscale 10], length 0"`,
    `    echo "IP 127.0.0.1.41000 > 127.0.0.1.8080: Flags [.], ack 1, win 64, options [nop,nop,TS val 3234720865 ecr 3234720865], length 0"`,
    '  } >"$write"',
    'fi',
    'if [ -n "$read" ]; then cat "$read"; fi',
  ),
  'net/dig': script(
    'if [ "$1" = -v ]; then echo "DiG 9.9" >&2; exit 0; fi',
    'echo "; <<>> DiG 9.9 <<>> $*"',
    'echo ";; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 31337"',
    `printf 'shop.test.\\t\\t300\\tIN\\tA\\t10.0.0.2\\n'`,
    'echo ";; Query time: 3 msec"',
    'echo ";; WHEN: Wed Dec 16 20:00:00 UTC 2026"',
  ),
};

/** The kernel series a namespace reports, such as 6.18. */
const KERNEL = execFileSync('uname', ['-r'], { encoding: 'utf8' })
  .trim()
  .match(/^\d+\.\d+/)![0];

let fakes: string;
let lab: string;
let env: NodeJS.ProcessEnv;

beforeAll(() => {
  fakes = mkdtempSync(join(tmpdir(), 'anvaya-fakes-'));
  for (const [name, text] of Object.entries(FAKES)) {
    const file = join(fakes, name);
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, text);
    chmodSync(file, 0o755);
  }
  env = {
    PATH: process.env.PATH,
    ANVAYA_CC: join(fakes, 'bin/cc'),
    ANVAYA_BINUTILS: join(fakes, 'binutils'),
    ANVAYA_STRACE: join(fakes, 'bin/strace'),
    ANVAYA_JAVA_HOME: join(fakes, 'java'),
    ANVAYA_GO: join(fakes, 'bin/go'),
    ANVAYA_DOCKER: join(fakes, 'bin/docker'),
    ANVAYA_UNSHARE: join(fakes, 'util/unshare'),
    ANVAYA_IPROUTE2: join(fakes, 'net/iproute2'),
    ANVAYA_TCPDUMP: join(fakes, 'net/tcpdump'),
    ANVAYA_DIG: join(fakes, 'net/dig'),
    ANVAYA_NFT: join(fakes, 'net/nft'),
    ANVAYA_CURL: join(fakes, 'net/curl'),
    ANVAYA_ARPING: join(fakes, 'net/arping'),
    ANVAYA_OPENSSL: join(fakes, 'net/openssl'),
    JAVA_TOOL_OPTIONS: '-Dnoise=1',
  };
});
const labs: string[] = [];
afterAll(() => {
  for (const folder of [fakes, ...labs])
    rmSync(folder, { recursive: true, force: true });
});

function freshLab(): Registry {
  lab = mkdtempSync(join(tmpdir(), 'anvaya-lab-'));
  labs.push(lab);
  for (const name of ['prog.c', 'Fake.java', 'fake.go'])
    writeFileSync(join(lab, name), `${name}\n`);
  return {
    root: lab,
    toolchainFile: join(lab, 'toolchain.json'),
    checks: [
      { sources: ['prog.c'], levels: ['-O0', '-O2'] },
      { kind: 'java', sources: ['Fake.java'], mainClass: 'Fake' },
      { kind: 'go', source: 'fake.go' },
    ],
    artifacts: [
      {
        kind: 'output',
        source: 'prog.c',
        flags: ['-O2'],
        args: ['a', 'b'],
        file: 'out/output.txt',
      },
      {
        kind: 'strace',
        program: { sources: ['prog.c'], flags: ['-O2'] },
        from: 'getpid',
        file: 'out/trace.txt',
      },
      {
        kind: 'javap',
        sources: ['Fake.java'],
        className: 'Fake',
        file: 'out/javap.txt',
      },
      {
        kind: 'java-output',
        sources: ['Fake.java'],
        mainClass: 'Fake',
        file: 'out/java.txt',
      },
      { kind: 'go-escape', source: 'fake.go', file: 'out/escape.txt' },
      { kind: 'go-output', source: 'fake.go', file: 'out/go.txt' },
      {
        kind: 'docker-output',
        image: 'fake:1',
        command: ['true'],
        file: 'out/docker.txt',
      },
    ],
    measurements: [
      {
        source: 'prog.c',
        flags: ['-O2'],
        file: 'out/measure.json',
        args: { quick: ['quick'], full: ['full'] },
        parse: (stdout: string) => ({ line: stdout.trim() }),
      },
      {
        kind: 'strace',
        program: { sources: ['prog.c'], flags: ['-O2'] },
        options: ['-C'],
        file: 'out/strace.json',
        parse: (recording: StraceRecording) => ({
          lines: recording.trace.trim().split('\n').length,
          summary: recording.summary.split('\n')[1],
          stdout: recording.stdout.trim(),
        }),
      },
    ],
  };
}

const read = (name: string) => readFileSync(join(lab, name), 'utf8');

/** A lab with one network script, made of these lines, as its artifact. */
function networkLab(...lines: string[]): Registry {
  lab = mkdtempSync(join(tmpdir(), 'anvaya-lab-'));
  labs.push(lab);
  writeFileSync(join(lab, 'net.sh'), lines.join('\n') + '\n');
  return {
    root: lab,
    toolchainFile: join(lab, 'toolchain.json'),
    artifacts: [
      {
        kind: 'netns',
        script: 'net.sh',
        uses: ['tcpdump', 'dig'],
        file: 'net.txt',
      },
    ],
  };
}

describe('the shared native runner', () => {
  it('reports every tool absent, naming its variable, when none is set', () => {
    const tools = detectTools({ PATH: process.env.PATH });
    expect(
      Object.values(tools).map((t) => [t.tool, t.status, t.reason]),
    ).toEqual([
      ['cc', 'absent', 'ANVAYA_CC is not set'],
      ['cc-arm64', 'absent', 'ANVAYA_CC_ARM64 is not set'],
      ['strace', 'absent', 'ANVAYA_STRACE is not set'],
      ['java', 'absent', 'ANVAYA_JAVA_HOME is not set'],
      ['go', 'absent', 'ANVAYA_GO is not set'],
      ['docker', 'absent', 'ANVAYA_DOCKER is not set'],
      ['netns', 'absent', 'ANVAYA_UNSHARE is not set'],
      ['iproute2', 'absent', 'ANVAYA_IPROUTE2 is not set'],
      ['tcpdump', 'absent', 'ANVAYA_TCPDUMP is not set'],
      ['dig', 'absent', 'ANVAYA_DIG is not set'],
      ['nft', 'absent', 'ANVAYA_NFT is not set'],
      ['tc', 'absent', 'ANVAYA_IPROUTE2 is not set'],
      ['netem', 'absent', 'ANVAYA_IPROUTE2 is not set'],
      ['curl', 'absent', 'ANVAYA_CURL is not set'],
      ['arping', 'absent', 'ANVAYA_ARPING is not set'],
      ['openssl', 'absent', 'ANVAYA_OPENSSL is not set'],
    ]);
  });

  it('identifies each tool from its own version report', () => {
    const tools = detectTools(env);
    expect(tools.cc.identity).toEqual({
      version: '(Fake 1.0) 1.0',
      target: 'x86_64-fake-linux-gnu',
      binutils: 'GNU objdump (Fake) 9.9',
    });
    expect(tools.strace.identity).toEqual({
      version: 'strace -- version 6.19',
    });
    expect(tools.java.identity).toEqual({
      version: 'javac 21.0.13.1',
      runtime: 'openjdk version "21.0.13.1" 2026-11-17',
    });
    expect(tools.go.identity).toEqual({ version: 'go1.26.8 linux/amd64' });
    expect(tools.docker.identity).toEqual({ version: '29.0.0' });
    expect(tools.netns.identity).toEqual({
      kernel: KERNEL,
      runtime: 'unshare from util-linux 9.9',
    });
    expect(tools.iproute2.identity).toEqual({
      ip: 'ip utility, iproute2-9.9',
      ss: 'ss utility, iproute2-9.9',
    });
    expect(tools.tcpdump.identity).toEqual({
      version: 'tcpdump version 9.9',
      libpcap: 'libpcap version 9.9 (fake)',
    });
    expect(tools.dig.identity).toEqual({ version: 'DiG 9.9' });
    expect(tools.nft.identity).toEqual({ version: 'nftables v9.9 (Fake)' });
    expect(tools.tc.identity).toEqual({ version: 'tc utility, iproute2-9.9' });
    expect(tools.netem).toMatchObject({
      status: 'present',
      identity: { version: 'tc utility, iproute2-9.9' },
    });
    // Not the zlib version, which is the machine's own.
    expect(tools.curl.identity).toEqual({
      version: 'curl 9.9',
      tls: 'OpenSSL/9.8',
      http2: 'nghttp2/9.7',
    });
    expect(tools.arping.identity).toEqual({
      version: 'arping from iputils 99990101',
    });
    expect(tools.openssl.identity).toEqual({
      version: 'OpenSSL 9.8 1 Jan 2099 (Library: OpenSSL 9.8 1 Jan 2099)',
    });
  });

  it('reports the namespace absent, and why, where one may not be created, and tcpdump with it', () => {
    const tools = detectTools({ ...env, FAKE_NETNS_DENIED: '1' });
    const reason =
      'cannot create a network namespace here: unshare: unshare failed: Operation not permitted';
    expect(tools.netns).toMatchObject({ status: 'absent', reason });
    // tcpdump is never checked, or run, outside a namespace.
    expect(tools.tcpdump).toMatchObject({
      status: 'absent',
      reason: `tcpdump runs only in a network namespace, and netns is absent (${reason})`,
    });
    expect(tools.iproute2.status).toBe('present');
  });

  it('reports tcpdump absent, and why, where it may not capture', () => {
    const tools = detectTools({ ...env, FAKE_CAPTURE_DENIED: '1' });
    expect(tools.netns.status).toBe('present');
    expect(tools.tcpdump).toMatchObject({
      status: 'absent',
      reason:
        "tcpdump cannot capture here: tcpdump: any: You don't have permission to perform this capture on that device",
    });
  });

  it('reports netem absent, and why, where the kernel lacks it, but keeps tc', () => {
    const tools = detectTools({ ...env, FAKE_NO_NETEM: '1' });
    expect(tools.tc.status).toBe('present');
    expect(tools.netem).toMatchObject({
      status: 'absent',
      reason:
        'this kernel cannot delay packets: Error: Specified qdisc kind is unknown.',
    });
  });

  it('reports nft absent, and why, where the kernel refuses a table', () => {
    const tools = detectTools({ ...env, FAKE_NFT_DENIED: '1' });
    expect(tools.nft).toMatchObject({
      status: 'absent',
      reason:
        'nft cannot add a table here: Error: Could not process rule: Operation not supported',
    });
  });

  it('checks nft and netem only inside a namespace', () => {
    const tools = detectTools({ ...env, FAKE_NETNS_DENIED: '1' });
    for (const tool of ['nft', 'netem'] as const) {
      expect(tools[tool].status).toBe('absent');
      expect(tools[tool].reason).toContain(
        `${tool} runs only in a network namespace, and netns is absent (cannot create`,
      );
    }
    // The tools without a check there only report their versions.
    expect(tools.tc.status).toBe('present');
    expect(tools.curl.status).toBe('present');
  });

  it('reports strace absent, and why, when it may not trace', () => {
    const tools = detectTools({ ...env, FAKE_STRACE_DENIED: '1' });
    expect(tools.strace.status).toBe('absent');
    expect(tools.strace.reason).toContain('Operation not permitted');
  });

  it('records artifacts and the toolchain, then finds every artifact unchanged', () => {
    const registry = freshLab();
    const recorded = runNative(registry, { record: true, env });
    expect(recorded.drift.map((d) => d.status)).toEqual(
      Array(7).fill('recorded'),
    );
    expect(JSON.parse(read('toolchain.json'))).toMatchObject({
      cc: { version: '(Fake 1.0) 1.0' },
      strace: { version: 'strace -- version 6.19' },
      go: { version: 'go1.26.8 linux/amd64' },
    });
    // Only the tools this registry uses are recorded.
    expect(Object.keys(JSON.parse(read('toolchain.json')))).toEqual([
      'cc',
      'strace',
      'java',
      'go',
      'docker',
    ]);
    expect(read('out/output.txt')).toBe('ran a b\n');
    // Process IDs become P1, P2 in order, the folder becomes "." and the
    // trace starts at the first getpid.
    expect(read('out/trace.txt')).toBe(
      [
        'P1 getpid()                          = P1',
        'P2 write(1, "child of P1 in .", 9) = 9',
        'P1 exit_group(0)                     = ?',
        'P1 +++ exited with 0 +++',
        '',
      ].join('\n'),
    );
    expect(read('out/escape.txt')).toBe(
      '# command-line-arguments\n./fake.go:3:6: can inline twice\n',
    );
    // The JVM never sees JAVA_TOOL_OPTIONS, so its output stays clean.
    expect(read('out/java.txt')).toBe('java ran\n');
    expect(read('out/docker.txt')).toBe('container ran\n');

    const again = runNative(registry, { env });
    expect(again.drift.map((d) => d.status)).toEqual(Array(7).fill('same'));
    expect(again.checked).toEqual([
      'prog.c -O0',
      'prog.c -O2',
      'Fake.java (java)',
      'fake.go (go)',
    ]);
    expect(again.skipped).toEqual([]);
  });

  it('reports an artifact that no longer matches its committed copy', () => {
    const registry = freshLab();
    runNative(registry, { record: true, env });
    writeFileSync(join(lab, 'out/output.txt'), 'edited by hand\n');
    const report = runNative(registry, { env });
    expect(report.drift.find((d) => d.file === 'out/output.txt')?.status).toBe(
      'changed',
    );
  });

  it('skips an artifact whose tool reports a different version, and says so', () => {
    const registry = freshLab();
    runNative(registry, { record: true, env });
    const report = runNative(registry, {
      env: { ...env, FAKE_STRACE_VERSION: '6.8' },
    });
    const trace = report.drift.find((d) => d.file === 'out/trace.txt')!;
    expect(trace.status).toBe('skipped');
    expect(trace.reason).toContain(
      'strace {"version":"strace -- version 6.8"}',
    );
    // The C program's own output does not depend on strace.
    expect(report.drift.find((d) => d.file === 'out/output.txt')?.status).toBe(
      'same',
    );
  });

  it('skips everything that needs an absent tool and keeps its recorded version', () => {
    const registry = freshLab();
    runNative(registry, { record: true, env });
    const withoutGo = { ...env, ANVAYA_GO: undefined };
    const report = runNative(registry, { env: withoutGo });
    const reason = 'go is absent (ANVAYA_GO is not set)';
    expect(report.drift.filter((d) => d.status === 'skipped')).toEqual([
      { file: 'out/escape.txt', status: 'skipped', reason },
      { file: 'out/go.txt', status: 'skipped', reason },
    ]);
    expect(report.skipped).toEqual([{ what: 'check fake.go', reason }]);
    // Recording without Go keeps Go's recorded identity.
    runNative(registry, { record: true, env: withoutGo });
    expect(JSON.parse(read('toolchain.json')).go).toEqual({
      version: 'go1.26.8 linux/amd64',
    });
  });

  it('validates measurements quickly and records them in full with provenance', () => {
    const registry = freshLab();
    const quick = runNative(registry, { env });
    expect(quick.measurements[0]).toMatchObject({
      file: 'out/measure.json',
      compiler: 'fakecc (Fake 1.0) 1.0',
      line: 'ran quick',
    });
    expect(quick.measurements[0]).not.toHaveProperty('kernel');
    expect(() => read('out/measure.json')).toThrow();

    runNative(registry, { recordMeasurements: true, only: 'measure', env });
    const recorded = JSON.parse(read('out/measure.json'));
    expect(recorded).toMatchObject({
      line: 'ran full',
      command: './prog full',
      flags: ['-O2'],
      tools: { cc: { version: '(Fake 1.0) 1.0' } },
    });
    for (const key of ['date', 'kernel', 'cpu', 'hypervisor', 'wsl', 'root'])
      expect(recorded).toHaveProperty(key);
    // --only limits what is rewritten.
    expect(() => read('out/strace.json')).toThrow();

    runNative(registry, { recordMeasurements: true, env });
    expect(JSON.parse(read('out/strace.json'))).toMatchObject({
      lines: 5,
      summary: '100.00    0.000001           1         1           getpid',
      stdout: 'ran',
      command: 'strace -f -C -o strace.txt ./prog',
      tools: { strace: { version: 'strace -- version 6.19' } },
    });
  });

  it('accepts a traced program that fails on purpose, and only with that status', () => {
    const registry = freshLab();
    writeFileSync(
      join(fakes, 'bin/cc-fails'),
      script(
        'case "$1" in --version) echo "fakecc (Fake 1.0) 1.0"; exit 0 ;; -dumpmachine) echo "x86_64-fake-linux-gnu"; exit 0 ;; esac',
        'out=; while [ $# -gt 0 ]; do if [ "$1" = -o ]; then out=$2; shift; fi; shift; done',
        `printf '#!/bin/sh\\nexit 1\\n' > "$out"; chmod +x "$out"`,
      ),
    );
    chmodSync(join(fakes, 'bin/cc-fails'), 0o755);
    const failing = { ...env, ANVAYA_CC: join(fakes, 'bin/cc-fails') };
    const artifact = {
      kind: 'strace' as const,
      program: { sources: ['prog.c'], flags: [] },
      from: 'getpid',
      file: 'out/failed.txt',
    };
    registry.checks = [];
    registry.measurements = [];
    registry.artifacts = [{ ...artifact, status: 1 }];
    expect(runNative(registry, { record: true, env: failing }).drift).toEqual([
      { file: 'out/failed.txt', status: 'recorded' },
    ]);
    registry.artifacts = [artifact];
    expect(() => runNative(registry, { env: failing })).toThrow(
      'exited with 1, not 0',
    );
  });

  it('builds other programs into an output artifact’s working folder', () => {
    const registry = freshLab();
    writeFileSync(join(lab, 'helper.c'), 'helper.c\n');
    registry.checks = [];
    registry.measurements = [];
    registry.artifacts = [
      {
        kind: 'output',
        source: 'prog.c',
        flags: [],
        // The stand-in program lists its folder's executables.
        args: ['./helper'],
        programs: { helper: { sources: ['helper.c'], flags: [] } },
        file: 'out/with-helper.txt',
      },
    ];
    runNative(registry, { record: true, env });
    expect(read('out/with-helper.txt')).toBe(
      'ran ./helper\nhelper installed\n',
    );
  });

  it('runs a node measurement in its own folder and hands over what it wrote', () => {
    const root = mkdtempSync(join(tmpdir(), 'anvaya-lab-'));
    labs.push(root);
    writeFileSync(
      join(root, 'prog.mjs'),
      "import { writeFileSync } from 'node:fs';\n" +
        "writeFileSync('out.txt', process.argv.slice(2).join(' '));\n" +
        "console.log('ran', process.execArgv.join(' '));\n",
    );
    const registry: Registry = {
      root,
      toolchainFile: join(root, 'toolchain.json'),
      measurements: [
        {
          kind: 'node',
          source: 'prog.mjs',
          options: ['--no-warnings'],
          file: 'out/node.json',
          args: { quick: ['quick'], full: ['full'] },
          parse: ({ stdout, files }) => ({ stdout: stdout.trim(), files }),
        },
      ],
    };
    // Node needs no toolchain variable, so it runs with none set.
    const quick = runNative(registry, { env: {} });
    expect(quick.skipped).toEqual([]);
    expect(quick.measurements[0]).toMatchObject({
      runtime: `node ${process.version}`,
      stdout: 'ran --no-warnings',
      files: { 'out.txt': 'quick' },
    });
    expect(quick.measurements[0]).not.toHaveProperty('compiler');
    runNative(registry, { recordMeasurements: true, env: {} });
    expect(
      JSON.parse(readFileSync(join(root, 'out/node.json'), 'utf8')),
    ).toMatchObject({
      command: 'node --no-warnings prog.mjs full',
      files: { 'out.txt': 'full' },
    });
  });

  it('runs a network script in its namespace and records its normalized output', () => {
    const registry = networkLab(
      'capture_start syn lo 3 "tcp port 8080"',
      'capture_wait syn',
      'capture_print syn',
      'ss -tan',
      'dig shop.test',
    );
    const recorded = runNative(registry, { record: true, env });
    expect(recorded.drift).toEqual([{ file: 'net.txt', status: 'recorded' }]);
    expect(read('net.txt')).toBe(
      [
        'IP 127.0.0.1.E1 > 127.0.0.1.8080: Flags [S], seq 0, options [mss 65495], length 0',
        'IP 127.0.0.1.8080 > 127.0.0.1.E1: Flags [S.], seq 0, ack 1, options [mss 65495], length 0',
        'IP 127.0.0.1.E1 > 127.0.0.1.8080: Flags [.], ack 1, length 0',
        'ESTAB 0 0 127.0.0.1:8080 127.0.0.1:E1',
        '; <<>> DiG 9.9 <<>> shop.test',
        ';; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: ID',
        'shop.test.\t\t300\tIN\tA\t10.0.0.2',
        '',
      ].join('\n'),
    );
    // Only the network tools are recorded, with the kernel series.
    expect(JSON.parse(read('toolchain.json'))).toEqual({
      netns: { kernel: KERNEL, runtime: 'unshare from util-linux 9.9' },
      iproute2: {
        ip: 'ip utility, iproute2-9.9',
        ss: 'ss utility, iproute2-9.9',
      },
      tcpdump: {
        version: 'tcpdump version 9.9',
        libpcap: 'libpcap version 9.9 (fake)',
      },
      dig: { version: 'DiG 9.9' },
    });
    expect(runNative(registry, { env }).drift).toEqual([
      { file: 'net.txt', status: 'same' },
    ]);
  });

  it('skips a network artifact without a namespace, or on another kernel series', () => {
    const registry = networkLab('capture_start syn lo 3', 'capture_wait syn');
    runNative(registry, { record: true, env });
    const denied = runNative(registry, {
      env: { ...env, FAKE_NETNS_DENIED: '1' },
    });
    expect(denied.drift[0]).toMatchObject({ status: 'skipped' });
    expect(denied.drift[0]!.reason).toContain(
      'netns is absent (cannot create a network namespace here',
    );
    const unset = runNative(registry, {
      env: { ...env, ANVAYA_UNSHARE: undefined },
    });
    expect(unset.drift[0]!.reason).toContain(
      'netns is absent (ANVAYA_UNSHARE is not set)',
    );
    // Recorded on another kernel series: the capture is not compared.
    const toolchain = JSON.parse(read('toolchain.json'));
    toolchain.netns.kernel = '1.0';
    writeFileSync(join(lab, 'toolchain.json'), JSON.stringify(toolchain));
    const other = runNative(registry, { env });
    expect(other.drift[0]).toMatchObject({ status: 'skipped' });
    expect(other.drift[0]!.reason).toContain(
      `netns {"kernel":"${KERNEL}","runtime":"unshare from util-linux 9.9"} is not the recorded {"kernel":"1.0"`,
    );
  });

  it('refuses a tool the script did not declare', () => {
    const registry = networkLab('dig shop.test');
    registry.artifacts = [
      { kind: 'netns', script: 'net.sh', uses: [], file: 'net.txt' },
    ];
    expect(() => runNative(registry, { record: true, env })).toThrow(
      'dig is not in the uses of net.sh',
    );
  });

  it('refuses every known tool a script did not declare', () => {
    for (const command of [
      ...['tcpdump', 'dig', 'nft', 'tc', 'curl', 'arping', 'openssl'],
    ]) {
      const registry = networkLab(`${command} --anything`);
      registry.artifacts = [
        { kind: 'netns', script: 'net.sh', file: 'net.txt' },
      ];
      expect(() => runNative(registry, { record: true, env })).toThrow(
        `${command} is not in the uses of net.sh`,
      );
    }
  });

  it('runs the tools a script declared, and gives tc to a script that needs netem', () => {
    const registry = networkLab(
      'nft list ruleset',
      'tc qdisc show',
      'curl http://shop.test/',
      'arping -A 10.0.0.1',
      'openssl s_client -connect shop.test:443',
    );
    registry.artifacts = [
      {
        kind: 'netns',
        script: 'net.sh',
        uses: ['nft', 'netem', 'curl', 'arping', 'openssl'],
        file: 'net.txt',
      },
    ];
    runNative(registry, { record: true, env });
    expect(read('net.txt')).toBe(
      'nft list ruleset\ntc qdisc show\ncurl http://shop.test/\narping -A 10.0.0.1\nopenssl s_client -connect shop.test:443\n',
    );
    // Without netem in the kernel, the script is skipped, not failed.
    const report = runNative(registry, { env: { ...env, FAKE_NO_NETEM: '1' } });
    expect(report.drift[0]).toMatchObject({ status: 'skipped' });
    expect(report.drift[0]!.reason).toContain(
      'netem is absent (this kernel cannot delay packets',
    );
  });

  it('skips a script that needs openssl where its library does not load', () => {
    const registry = networkLab('openssl s_client');
    registry.artifacts = [
      { kind: 'netns', script: 'net.sh', uses: ['openssl'], file: 'net.txt' },
    ];
    const broken = { ...env, FAKE_OPENSSL_BROKEN: '1' };
    const report = runNative(registry, { env: broken });
    expect(report.drift[0]).toMatchObject({ status: 'skipped' });
    expect(report.drift[0]!.reason).toMatch(
      /openssl is absent \(.*version failed: .*libssl\.so\.3/,
    );
  });

  it('leaves the rest of the machine out of a script’s PATH', () => {
    // A command on the caller's PATH that the runner does not know.
    const extra = mkdtempSync(join(tmpdir(), 'anvaya-extra-'));
    labs.push(extra);
    writeFileSync(join(extra, 'undeclared'), '#!/bin/sh\necho reached\n');
    chmodSync(join(extra, 'undeclared'), 0o755);
    const wide = { ...env, PATH: `${extra}:${env.PATH}` };
    const registry = networkLab('undeclared');
    expect(() => runNative(registry, { record: true, env: wide })).toThrow(
      /undeclared: not found/,
    );
    // The listed utilities stay, and nothing else does.
    const listed = networkLab('echo bin/* | tr " " "\\n"');
    listed.artifacts = [{ kind: 'netns', script: 'net.sh', file: 'net.txt' }];
    runNative(listed, { record: true, env: wide });
    expect(read('net.txt').trim().split('\n').sort()).toEqual(
      [
        ...UTILITIES,
        ...['ip', 'ss', 'node', 'unshare', 'nsenter'],
        ...['tcpdump', 'dig', 'nft', 'tc', 'curl', 'arping', 'openssl'],
      ]
        .map((name) => `bin/${name}`)
        .sort(),
    );
  });

  it('ends whatever a script left running, and keeps its exit status', async () => {
    // sleep holds the script's output open until it ends.
    const started = Date.now();
    const registry = networkLab('sleep 60 &', 'echo $! >&2', 'echo done');
    runNative(registry, { record: true, env });
    expect(read('net.txt')).toBe('done\n');
    const failing = networkLab('sleep 60 &', 'echo "pid $!" >&2', 'exit 3');
    let message = '';
    try {
      runNative(failing, { record: true, env });
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).toContain('with status 3');
    // Gone, or dead and not yet reaped by the process that inherited it. A
    // signalled process still runs for a moment before it dies.
    const stat = `/proc/${message.match(/pid (\d+)/)![1]}/stat`;
    const state = () => {
      try {
        return readFileSync(stat, 'utf8').split(' ')[2];
      } catch {
        return 'Z';
      }
    };
    await expect.poll(state, { timeout: 5_000, interval: 5 }).toBe('Z');
    expect(Date.now() - started).toBeLessThan(20_000);
  });

  it('fails a capture that sees fewer packets than it waits for', () => {
    const registry = networkLab('capture_start syn lo 3', 'capture_wait syn');
    expect(() =>
      runNative(registry, {
        record: true,
        env: { ...env, FAKE_CAPTURE_SHORT: '1', ANVAYA_CAPTURE_SECONDS: '1' },
      }),
    ).toThrow('capture syn saw fewer than 3 packets in 1 s');
  });

  it('hands a network measurement its raw output and records how it ran', () => {
    const registry = networkLab(
      'echo "run $1"',
      'capture_start syn lo 3',
      'capture_wait syn',
      'capture_print syn',
    );
    registry.artifacts = [];
    registry.measurements = [
      {
        kind: 'netns',
        script: 'net.sh',
        uses: ['tcpdump'],
        args: { quick: ['quick'], full: ['full'] },
        file: 'out/net.json',
        parse: (stdout: string) => ({
          run: stdout.split('\n')[0],
          // Raw: the real initial sequence number is still there.
          syn: stdout.split('\n')[1]!.match(/seq (\d+)/)![1],
        }),
      },
    ];
    const quick = runNative(registry, { env });
    expect(quick.measurements[0]).toMatchObject({
      run: 'run quick',
      syn: '3505132636',
      runtime: `Linux ${KERNEL}`,
    });
    expect(quick.measurements[0]).not.toHaveProperty('compiler');
    runNative(registry, { recordMeasurements: true, env });
    expect(JSON.parse(read('out/net.json'))).toMatchObject({
      run: 'run full',
      command: 'unshare --map-root-user --net sh net.sh full',
      tools: {
        netns: { kernel: KERNEL },
        tcpdump: { version: 'tcpdump version 9.9' },
      },
    });
  });

  it('names the tools each kind needs', () => {
    expect(
      toolsFor({
        kind: 'asm',
        compiler: 'arm64',
        source: 'a.c',
        flags: [],
        symbol: 'f',
        file: 'x',
      }),
    ).toEqual(['cc-arm64']);
    expect(toolsFor({ sources: ['a.c'], levels: ['-O2'] })).toEqual(['cc']);
    expect(
      toolsFor({
        kind: 'strace',
        program: { sources: [], flags: [] },
        file: 'x',
      }),
    ).toEqual(['cc', 'strace']);
    expect(
      toolsFor({
        kind: 'node',
        source: 'a.mjs',
        options: [],
        file: 'x',
        parse: () => null,
      }),
    ).toEqual([]);
    expect(
      toolsFor({
        kind: 'java',
        sources: ['A.java'],
        mainClass: 'A',
        options: [],
        file: 'x',
        parse: () => null,
      }),
    ).toEqual(['java']);
    expect(
      toolsFor({ kind: 'go', source: 'a.go', file: 'x', parse: () => null }),
    ).toEqual(['go']);
    expect(
      toolsFor({ kind: 'netns', script: 'a.sh', uses: ['dig'], file: 'x' }),
    ).toEqual(['netns', 'iproute2', 'dig']);
  });
});

describe('trace and listing helpers', () => {
  it('replaces whole process IDs only', () => {
    expect(
      normalizeTrace('42 read(3, "42.5 4242", 9) = 42\n', '/tmp/none'),
    ).toBe('P1 read(3, "42.5 4242", 9) = P1\n');
    // strace pads a short process ID to five characters.
    expect(
      normalizeTrace('123   getpid() = 123\n9876543 exit_group(0) = ?\n', '/x'),
    ).toBe('P1 getpid() = P1\nP2 exit_group(0) = ?\n');
    expect(() => normalizeTrace('1 getpid() = 1\n', '/x', 'openat')).toThrow(
      'The trace never shows openat',
    );
  });

  it('normalizes ephemeral ports, sequence numbers, windows and options', () => {
    expect(
      normalizeNetwork(
        [
          'IP 10.0.0.1.56904 > 10.0.0.2.80: Flags [S], seq 342792535, win 64240, options [mss 1460,sackOK,TS val 3856870598 ecr 0,nop,wscale 10], length 0',
          'IP 10.0.0.2.80 > 10.0.0.1.56904: Flags [S.], seq 888014546, ack 342792536, win 65160, options [mss 1460,sackOK,TS val 1 ecr 2,nop,wscale 10], length 0',
          'IP 10.0.0.1.56904 > 10.0.0.2.80: Flags [P.], seq 1:6, ack 1, win 63, options [nop,nop,TS val 5 ecr 6], length 5: HTTP',
          'IP6 ::1.40000 > ::1.8080: Flags [R.], seq 1, ack 1, win 0, length 0',
          'ESTAB 0 0 10.0.0.1:56904 10.0.0.2:80',
          'ESTAB 0 0 [::1]:8080 [::1]:40000',
          // Ports below the ephemeral range stay as they are.
          'LISTEN 0 511 0.0.0.0:32767 0.0.0.0:*',
          '',
        ].join('\n'),
      ),
    ).toBe(
      [
        'IP 10.0.0.1.E1 > 10.0.0.2.80: Flags [S], seq 0, options [mss 1460], length 0',
        'IP 10.0.0.2.80 > 10.0.0.1.E1: Flags [S.], seq 0, ack 1, options [mss 1460], length 0',
        'IP 10.0.0.1.E1 > 10.0.0.2.80: Flags [P.], seq 1:6, ack 1, length 5: HTTP',
        'IP6 ::1.E2 > ::1.8080: Flags [R.], seq 1, ack 1, length 0',
        'ESTAB 0 0 10.0.0.1:E1 10.0.0.2:80',
        'ESTAB 0 0 [::1]:8080 [::1]:E2',
        'LISTEN 0 511 0.0.0.0:32767 0.0.0.0:*',
        '',
      ].join('\n'),
    );
  });

  it('normalizes a tracked connection’s ports, time left and reference count', () => {
    expect(
      normalizeNetwork(
        [
          'IP 10.0.0.1.41744 > 203.0.113.80.80: Flags [.], ack 1, length 0',
          'ipv4     2 tcp      6 431999 ESTABLISHED src=10.0.0.1 dst=203.0.113.80 sport=41744 dport=80 src=203.0.113.80 dst=203.0.113.1 sport=80 dport=41744 [ASSURED] mark=0 zone=0 use=2',
          'ipv4     2 udp      17 29 src=10.0.0.1 dst=203.0.113.80 sport=40000 dport=53 [UNREPLIED] src=203.0.113.80 dst=203.0.113.1 sport=53 dport=1024 mark=0 zone=0 use=3',
        ].join('\n'),
      ),
    ).toBe(
      [
        'IP 10.0.0.1.E1 > 203.0.113.80.80: Flags [.], ack 1, length 0',
        'ipv4 2 tcp 6 T ESTABLISHED src=10.0.0.1 dst=203.0.113.80 sport=E1 dport=80 src=203.0.113.80 dst=203.0.113.1 sport=80 dport=E1 [ASSURED] mark=0 zone=0',
        'ipv4 2 udp 17 T src=10.0.0.1 dst=203.0.113.80 sport=E2 dport=53 [UNREPLIED] src=203.0.113.80 dst=203.0.113.1 sport=53 dport=1024 mark=0 zone=0',
      ].join('\n'),
    );
  });

  it('normalizes verbose headers and dig, and refuses a hex dump', () => {
    expect(
      normalizeNetwork(
        [
          'IP (tos 0x0, ttl 64, id 51234, offset 0, flags [DF], proto TCP (6), length 60)',
          '    127.0.0.1.41000 > 127.0.0.1.8080: Flags [S], cksum 0xfe30 (incorrect -> 0x6f0b), seq 99, win 65495, length 0',
          ';; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 4242',
          ';; Query time: 0 msec',
          ';; WHEN: Wed Dec 16 20:00:00 UTC 2026',
          ';; MSG SIZE  rcvd: 43',
        ].join('\n'),
      ),
    ).toBe(
      [
        'IP (tos 0x0, ttl 64, id ID, offset 0, flags [DF], proto TCP (6), length 60)',
        '    127.0.0.1.E1 > 127.0.0.1.8080: Flags [S], seq 0, length 0',
        ';; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: ID',
        ';; MSG SIZE  rcvd: 43',
      ].join('\n'),
    );
    expect(() =>
      normalizeNetwork('IP 1.2.3.4 > 5.6.7.8: tcp\n\t0x0000:  4500 003c\n'),
    ).toThrow('A hex dump varies from run to run');
  });

  it('splits strace -C output into the trace and its summary', () => {
    const parts = splitSummary(
      '1 getpid() = 1\n% time     seconds  usecs/call\nrow\n',
    );
    expect(parts).toEqual({
      trace: '1 getpid() = 1\n',
      summary: '% time     seconds  usecs/call\nrow\n',
    });
    expect(splitSummary('only trace\n').summary).toBe('');
  });

  it('cuts one function from a GCC listing and an objdump block', () => {
    const assembly = [
      'f:',
      '\tret',
      '\t.size\tf, .-f',
      'g:',
      '\tret',
      '\t.size\tg, .-g',
      '',
    ].join('\n');
    expect(functionListing(assembly, 'g')).toBe('g:\n\tret\n\t.size\tg, .-g\n');
    expect(() => functionListing(assembly, 'h')).toThrow(
      'Expected a GCC listing for h',
    );
    const dump = '0000 <f>:\n  0: c3 ret\n\n0001 <g>:\n  1: c3 ret\n';
    expect(objdumpBlock(dump, 'g')).toBe('0001 <g>:\n  1: c3 ret\n\n');
  });
});

// The real toolchains, when their variables are set (docs/playbooks/verify-change.md).
describe.skipIf(!process.env.ANVAYA_JAVA_HOME)('with the real JDK', () => {
  it('compiles a class, runs it and lists its bytecode', () => {
    const registry = freshLab();
    writeFileSync(
      join(lab, 'Twice.java'),
      'public class Twice {\n  static int twice(int x) { return x * 2; }\n  public static void main(String[] a) { System.out.println(twice(21)); }\n}\n',
    );
    registry.checks = [
      { kind: 'java', sources: ['Twice.java'], mainClass: 'Twice' },
    ];
    registry.artifacts = [
      {
        kind: 'javap',
        sources: ['Twice.java'],
        className: 'Twice',
        file: 'twice.txt',
      },
      {
        kind: 'java-output',
        sources: ['Twice.java'],
        mainClass: 'Twice',
        file: 'out.txt',
      },
    ];
    registry.measurements = [];
    const report = runNative(registry, { record: true });
    expect(report.checked).toEqual(['Twice.java (java)']);
    expect(read('out.txt')).toBe('42\n');
    expect(read('twice.txt')).toContain('Compiled from "Twice.java"');
    expect(read('twice.txt')).toContain('imul');
  }, 120_000);

  it('runs a java measurement with JVM options and hands over what it wrote', () => {
    const registry = freshLab();
    writeFileSync(
      join(lab, 'Note.java'),
      'public class Note {\n  public static void main(String[] a) throws Exception {\n    java.nio.file.Files.writeString(java.nio.file.Path.of("note.txt"), a[0]);\n    System.out.println(System.getProperty("tag"));\n  }\n}\n',
    );
    registry.checks = [];
    registry.artifacts = [];
    registry.measurements = [
      {
        kind: 'java',
        sources: ['Note.java'],
        mainClass: 'Note',
        options: ['-Dtag=hello'],
        args: { quick: ['quick'], full: ['full'] },
        file: 'out/java.json',
        parse: ({ stdout, files }) => ({ stdout: stdout.trim(), files }),
      },
    ];
    const quick = runNative(registry);
    expect(quick.measurements[0]).toMatchObject({
      stdout: 'hello',
      files: { 'note.txt': 'quick' },
    });
    expect(quick.measurements[0]).toHaveProperty('runtime');
    expect(quick.measurements[0]).not.toHaveProperty('compiler');
    runNative(registry, { recordMeasurements: true });
    expect(JSON.parse(read('out/java.json'))).toMatchObject({
      command: 'java -Dtag=hello Note full',
      files: { 'note.txt': 'full' },
    });
  }, 120_000);
});

describe.skipIf(!process.env.ANVAYA_GO)('with the real Go toolchain', () => {
  it('runs a program and reports its escape analysis', () => {
    const registry = freshLab();
    writeFileSync(
      join(lab, 'escape.go'),
      'package main\n\nimport "fmt"\n\nfunc leak() *int { x := 42; return &x }\n\nfunc main() { fmt.Println(*leak()) }\n',
    );
    registry.checks = [{ kind: 'go', source: 'escape.go' }];
    registry.artifacts = [
      { kind: 'go-escape', source: 'escape.go', file: 'escape.txt' },
      { kind: 'go-output', source: 'escape.go', file: 'out.txt' },
    ];
    registry.measurements = [];
    runNative(registry, { record: true });
    expect(read('out.txt')).toBe('42\n');
    expect(read('escape.txt')).toContain('./escape.go:5:20: moved to heap: x');
  }, 300_000);

  it('runs a go measurement with run-time environment, without inherited Go settings, and hands over stderr', () => {
    const registry = freshLab();
    writeFileSync(
      join(lab, 'env.go'),
      'package main\n\nimport (\n\t"fmt"\n\t"os"\n)\n\nfunc main() {\n\tfmt.Println(os.Getenv("TAG") + "," + os.Getenv("GOGC"))\n\tfmt.Fprintln(os.Stderr, os.Args[1])\n\tos.Exit(3)\n}\n',
    );
    registry.checks = [];
    registry.artifacts = [];
    registry.measurements = [
      {
        kind: 'go',
        source: 'env.go',
        runEnv: { TAG: 'hello' },
        statuses: [3],
        args: { quick: ['quick'], full: ['full'] },
        file: 'out/go.json',
        parse: ({ stdout, stderr, status }) => ({
          stdout: stdout.trim(),
          stderr: stderr.trim(),
          status,
        }),
      },
    ];
    // A GOGC in the caller's environment does not reach the program.
    const quick = runNative(registry, {
      env: { ...process.env, GOGC: '50' },
    });
    expect(quick.measurements[0]).toMatchObject({
      stdout: 'hello,',
      stderr: 'quick',
      status: 3,
    });
    expect(quick.measurements[0]).toHaveProperty('runtime');
    runNative(registry, { recordMeasurements: true });
    expect(JSON.parse(read('out/go.json'))).toMatchObject({
      command: 'TAG=hello go build env.go && ./program full',
      stderr: 'full',
    });
  }, 300_000);
});

describe.skipIf(!process.env.ANVAYA_STRACE || !process.env.ANVAYA_CC)(
  'with real strace',
  () => {
    it('traces a C program from a marker with stable process IDs', () => {
      const registry = freshLab();
      writeFileSync(
        join(lab, 'pid.c'),
        '#include <stdio.h>\n#include <unistd.h>\nint main(void) { printf("%d\\n", (int)getpid()); return 0; }\n',
      );
      registry.checks = [];
      registry.artifacts = [
        {
          kind: 'strace',
          program: { sources: ['pid.c'], flags: ['-O2'] },
          options: ['-e', 'trace=getpid,write,exit_group'],
          from: 'getpid',
          file: 'pid.txt',
        },
      ];
      registry.measurements = [];
      runNative(registry, { record: true });
      const lines = read('pid.txt').trim().split('\n');
      expect(lines[0]).toMatch(/^P1 getpid\(\)\s+= P1$/);
      expect(lines).toContain('P1 +++ exited with 0 +++');
    }, 120_000);
  },
);

// Real namespaces with the network tools (scripts/setup-network-tools-ubuntu.sh).
const NETWORK = ['ANVAYA_UNSHARE', 'ANVAYA_IPROUTE2', 'ANVAYA_TCPDUMP'];
describe.skipIf(NETWORK.some((name) => !process.env[name]))(
  'with real network namespaces and tcpdump',
  () => {
    // A loopback connection: the server accepts once and closes.
    const PAIR = [
      "import { connect, createServer } from 'node:net';",
      'const server = createServer((socket) => socket.end()).listen(8080, () =>',
      "  connect(8080, '127.0.0.1').on('close', () => server.close()).resume(),",
      ');',
      '',
    ].join('\n');

    it('captures a handshake on its own loopback, never the host interfaces', () => {
      const registry = networkLab(
        // Only this namespace's loopback exists before the script adds any.
        'ip -o link show | cut -d: -f2',
        'capture_start syn lo 2 "tcp[tcpflags] & tcp-syn != 0"',
        'node pair.mjs',
        'capture_wait syn',
        'capture_print syn',
      );
      writeFileSync(join(lab, 'pair.mjs'), PAIR);
      registry.artifacts = [
        {
          kind: 'netns',
          script: 'net.sh',
          files: ['pair.mjs'],
          uses: ['tcpdump'],
          file: 'net.txt',
        },
      ];
      runNative(registry, { record: true });
      expect(read('net.txt')).toBe(
        [
          ' lo',
          'IP 127.0.0.1.E1 > 127.0.0.1.8080: Flags [S], seq 0, options [mss 65495], length 0',
          'IP 127.0.0.1.8080 > 127.0.0.1.E1: Flags [S.], seq 0, ack 1, options [mss 65495], length 0',
          '',
        ].join('\n'),
      );
      // A second run, with new ports and sequence numbers, matches.
      expect(runNative(registry).drift).toEqual([
        { file: 'net.txt', status: 'same' },
      ]);
    }, 60_000);

    it('resolves a neighbour across a veth pair to a peer namespace', () => {
      const registry = networkLab(
        'peer server',
        'ip link add veth0 address 02:00:00:00:00:01 type veth peer name veth1 address 02:00:00:00:00:02 netns "$(peer_pid server)"',
        'ip address add 10.0.0.1/24 dev veth0',
        'ip link set veth0 up',
        'in_peer server ip address add 10.0.0.2/24 dev veth1',
        'in_peer server ip link set veth1 up',
        'capture_start arp veth0 2 arp',
        // Nothing listens on the peer: the SYN is refused after ARP.
        "node -e \"require('net').connect(80, '10.0.0.2').on('error', () => {})\"",
        'capture_wait arp',
        'capture_print arp -e',
        'ip neigh show dev veth0',
      );
      runNative(registry, { record: true });
      expect(read('net.txt')).toBe(
        [
          '02:00:00:00:00:01 > ff:ff:ff:ff:ff:ff, ethertype ARP (0x0806), length 42: Request who-has 10.0.0.2 tell 10.0.0.1, length 28',
          '02:00:00:00:00:02 > 02:00:00:00:00:01, ethertype ARP (0x0806), length 42: Reply 10.0.0.2 is-at 02:00:00:00:00:02, length 28',
          '10.0.0.2 lladdr 02:00:00:00:00:02 REACHABLE ',
          '',
        ].join('\n'),
      );
    }, 60_000);

    it('measures a hex dump, which varies, without comparing it', () => {
      const registry = networkLab(
        'capture_start syn lo 1 "tcp[tcpflags] == tcp-syn"',
        'node pair.mjs',
        'capture_wait syn',
        'capture_print syn -x',
      );
      writeFileSync(join(lab, 'pair.mjs'), PAIR);
      registry.artifacts = [];
      registry.measurements = [
        {
          kind: 'netns',
          script: 'net.sh',
          files: ['pair.mjs'],
          uses: ['tcpdump'],
          file: 'syn.json',
          parse: (stdout: string) => {
            const first = stdout.match(/0x0000:\s+(\w{4}) (\w{4})/)!;
            // IPv4 with a 20-byte header, then the total length.
            return { version: first[1], length: parseInt(first[2]!, 16) };
          },
        },
      ];
      expect(runNative(registry).measurements[0]).toMatchObject({
        version: '4500',
        length: 60,
      });
    }, 60_000);
  },
);

describe.skipIf([...NETWORK, 'ANVAYA_DIG'].some((name) => !process.env[name]))(
  'with real dig in a namespace',
  () => {
    it('asks a local server and normalizes the query ID and timing', () => {
      const registry = networkLab(
        'node dns.mjs &',
        'until [ -f ready ]; do sleep 0.05; done',
        'dig @127.0.0.1 -p 5300 shop.test A',
        'kill $!',
      );
      // An authoritative answer for any name: 10.0.0.2 with a TTL of 300.
      writeFileSync(
        join(lab, 'dns.mjs'),
        [
          "import { createSocket } from 'node:dgram';",
          "import { writeFileSync } from 'node:fs';",
          "const socket = createSocket('udp4');",
          "socket.on('message', (query, from) => {",
          '  let end = 12;',
          '  while (query[end] !== 0) end += query[end] + 1;',
          '  const question = query.subarray(12, end + 5);',
          '  const header = Buffer.from([query[0], query[1], 0x84 | (query[2] & 1), 0, 0, 1, 0, 1, 0, 0, 0, 0]);',
          '  const answer = Buffer.from([0xc0, 12, 0, 1, 0, 1, 0, 0, 1, 44, 0, 4, 10, 0, 0, 2]);',
          '  socket.send(Buffer.concat([header, question, answer]), from.port, from.address);',
          '});',
          "socket.bind(5300, '127.0.0.1', () => writeFileSync('ready', ''));",
          '',
        ].join('\n'),
      );
      registry.artifacts = [
        {
          kind: 'netns',
          script: 'net.sh',
          files: ['dns.mjs'],
          uses: ['dig'],
          file: 'net.txt',
        },
      ];
      runNative(registry, { record: true });
      const text = read('net.txt');
      expect(text).toContain(
        ';; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: ID',
      );
      expect(text).toContain('shop.test.\t\t300\tIN\tA\t10.0.0.2');
      expect(text).not.toContain('Query time');
      expect(runNative(registry).drift).toEqual([
        { file: 'net.txt', status: 'same' },
      ]);
    }, 60_000);
  },
);

describe.skipIf(
  [...NETWORK, 'ANVAYA_NFT', 'ANVAYA_CURL', 'ANVAYA_ARPING'].some(
    (name) => !process.env[name],
  ),
)('with real nft, curl, arping and tc in namespaces', () => {
  it('fetches through a masquerading router and records the tracked connection', () => {
    const registry = networkLab(
      'peer client',
      'peer server',
      'echo 1 >/proc/sys/net/ipv4/ip_forward',
      'ip link add c0 type veth peer name eth0 netns "$(peer_pid client)"',
      'ip link add s0 type veth peer name eth0 netns "$(peer_pid server)"',
      'ip address add 10.0.0.254/24 dev c0; ip link set c0 up',
      'ip address add 203.0.113.1/24 dev s0; ip link set s0 up',
      'in_peer client ip address add 10.0.0.1/24 dev eth0',
      'in_peer client ip link set eth0 up',
      'in_peer client ip route add default via 10.0.0.254',
      'in_peer server ip address add 203.0.113.80/24 dev eth0',
      'in_peer server ip link set eth0 up',
      'nft add table ip nat',
      "nft 'add chain ip nat post { type nat hook postrouting priority srcnat; }'",
      'nft add rule ip nat post oifname s0 masquerade',
      'in_peer server node server.mjs &',
      'until [ -f ready ]; do sleep 0.05; done',
      'in_peer client curl -sS http://203.0.113.80/',
      'grep -c "^ipv4 .* tcp " /proc/net/nf_conntrack',
      // The states after a close vary; the addresses do not.
      'sed "s/ [A-Z_]* src/ STATE src/" /proc/net/nf_conntrack',
    );
    writeFileSync(
      join(lab, 'server.mjs'),
      [
        "import { createServer } from 'node:http';",
        "import { writeFileSync } from 'node:fs';",
        'createServer((request, response) =>',
        "  response.end(`from ${request.socket.remoteAddress}\\n`)).listen(80, () => writeFileSync('ready', ''));",
        '',
      ].join('\n'),
    );
    registry.artifacts = [
      {
        kind: 'netns',
        script: 'net.sh',
        files: ['server.mjs'],
        uses: ['nft', 'curl'],
        file: 'net.txt',
      },
    ];
    runNative(registry, { record: true });
    expect(read('net.txt')).toBe(
      [
        'from 203.0.113.1',
        '1',
        'ipv4 2 tcp 6 T STATE src=10.0.0.1 dst=203.0.113.80 sport=E1 dport=80 src=203.0.113.80 dst=203.0.113.1 sport=80 dport=E1 [ASSURED] mark=0 zone=0',
        '',
      ].join('\n'),
    );
    expect(runNative(registry).drift).toEqual([
      { file: 'net.txt', status: 'same' },
    ]);
  }, 60_000);

  it('announces an address and shapes a link, and says when netem is missing', () => {
    const registry = networkLab(
      'ip link add v0 address 02:00:00:00:00:01 type veth peer name v1',
      'ip address add 10.0.0.1/24 dev v0',
      'ip link set v0 up; ip link set v1 up',
      'tc qdisc add dev v0 root tbf rate 1mbit burst 1600 limit 3000',
      'tc qdisc show dev v0 | grep -o "rate [^ ]*"',
      'capture_start arp v1 1 arp',
      'arping -q -c 1 -A -I v0 10.0.0.1',
      'capture_wait arp',
      'capture_print arp -e',
    );
    registry.artifacts = [
      {
        kind: 'netns',
        script: 'net.sh',
        uses: ['tcpdump', 'tc', 'arping'],
        file: 'net.txt',
      },
    ];
    runNative(registry, { record: true });
    expect(read('net.txt')).toBe(
      [
        'rate 1Mbit',
        '02:00:00:00:00:01 > ff:ff:ff:ff:ff:ff, ethertype ARP (0x0806), length 42: Reply 10.0.0.1 is-at 02:00:00:00:00:01, length 28',
        '',
      ].join('\n'),
    );
    const { netem } = detectTools(process.env);
    if (netem.status === 'absent')
      expect(netem.reason).toBe(
        'this kernel cannot delay packets: Error: Specified qdisc kind is unknown.',
      );
  }, 60_000);
});

describe.skipIf(
  [...NETWORK, 'ANVAYA_OPENSSL'].some((name) => !process.env[name]),
)('with real openssl in a namespace', () => {
  it('issues a certificate with fixed dates and records a TLS 1.3 handshake', () => {
    const registry = networkLab(
      // A key and a certificate of its own, valid for one fixed day.
      'openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes \\',
      '  -keyout key.pem -out cert.pem -subj /CN=shop.test \\',
      '  -not_before 20260101000000Z -not_after 20260102000000Z 2>/dev/null',
      'openssl x509 -in cert.pem -noout -subject -enddate',
      'openssl s_server -accept 443 -cert cert.pem -key key.pem -quiet &',
      'until [ -n "$(ss -Hltn sport = :443)" ]; do sleep 0.05; done',
      // The machine's own trusted certificates stay out of the result.
      'echo | openssl s_client -connect 127.0.0.1:443 -no-CAfile -no-CApath \\',
      '  -no-CAstore -attime 1767268800 -brief 2>&1 |',
      '  grep -E "^(Protocol|Verification)"',
    );
    registry.artifacts = [
      { kind: 'netns', script: 'net.sh', uses: ['openssl'], file: 'net.txt' },
    ];
    runNative(registry, { record: true });
    expect(read('net.txt')).toBe(
      [
        'subject=CN=shop.test',
        'notAfter=Jan  2 00:00:00 2026 GMT',
        'Protocol version: TLSv1.3',
        'Verification error: self-signed certificate',
        '',
      ].join('\n'),
    );
    expect(runNative(registry).drift).toEqual([
      { file: 'net.txt', status: 'same' },
    ]);
  }, 60_000);
});
