// The shared native runner (docs/adr/0010-shared-native-runner.md).
//
// A subject's native lab registers its checked programs, deterministic
// artifacts and measurements in a registry and calls `main(registry)`. The
// runner builds and runs them in a temporary folder that it always removes,
// with the toolchains these variables name:
//
//   ANVAYA_CC         GCC 15.2 for x86-64; ANVAYA_BINUTILS names the folder
//                     holding its objdump and nm (default: PATH)
//   ANVAYA_CC_ARM64   GCC 15.2 targeting aarch64, for -S listings only
//   ANVAYA_STRACE     strace 6.19
//   ANVAYA_JAVA_HOME  OpenJDK 21, with bin/javac, bin/java and bin/javap
//   ANVAYA_GO         the go command of Go 1.26
//   ANVAYA_DOCKER     a Docker command line whose daemon answers
//   ANVAYA_UNSHARE    util-linux unshare, with nsenter and setsid beside it,
//                     which gives every network script a namespace of its own
//   ANVAYA_IPROUTE2   a folder holding ip, ss and tc from iproute2 6.19; tc
//                     also needs the kernel's netem to delay or lose packets
//   ANVAYA_TCPDUMP    tcpdump 4.99.6
//   ANVAYA_DIG        dig 9.20
//   ANVAYA_NFT        nft 1.1.6 (nftables)
//   ANVAYA_CURL       curl 8.18
//   ANVAYA_ARPING     arping from iputils 20250605
//   ANVAYA_OPENSSL    openssl 3.5
//   ANVAYA_ENVIRONMENT  optional words describing the machine, recorded with
//                     each measurement (for example "WSL2 on the owner's laptop")
//
// A tool that is unset or does not run is absent: everything that needs it is
// reported as skipped, with the reason. An artifact is compared with its
// committed copy only when every tool it needs reports the version recorded
// in the subject's toolchain.json; otherwise it is skipped. Checked programs
// run whenever their tools are present, so their assertions execute.
// Measurements run in quick mode to validate their output; timings are never
// compared or thresholded.
//
// Network scripts run only inside a network namespace created with
// `unshare --map-root-user --net`: root there, never on the host's
// interfaces, even when the runner itself runs as root.
//
//   --record                 rewrite the artifacts and the toolchain record
//   --record-measurements    run measurements in full and rewrite their files
//   --only <text>            limit recorded measurements to files containing text
import {
  execFileSync,
  spawnSync,
  type SpawnSyncReturns,
} from 'node:child_process';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { arch, cpus, platform, tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';

export type Tool =
  | 'cc'
  | 'cc-arm64'
  | 'strace'
  | 'java'
  | 'go'
  | 'docker'
  | 'netns'
  | 'iproute2'
  | NetworkTool;

/**
 * Network tools a script may call besides ip and ss, which it always has.
 * `netem` is tc where the kernel can also delay, lose and reorder packets.
 */
export type NetworkTool =
  'tcpdump' | 'dig' | 'nft' | 'tc' | 'netem' | 'curl' | 'arping' | 'openssl';

/**
 * A shell script run in a network namespace of its own (see NETNS_PRELUDE
 * for the helpers it can call), from a folder holding it and its files.
 */
export interface NetworkScript {
  script: Source;
  /** Other lab files copied beside it, such as a Node.js server. */
  files?: Source[];
  /** The tools it calls besides ip, ss and UTILITIES; any other is refused. */
  uses?: NetworkTool[];
}

/**
 * What a tool reports about itself; drift checks compare these fields, except
 * `runtime`, which is reported but never compared.
 */
export type Identity = Record<string, string | null>;

export interface ToolInfo {
  tool: Tool;
  status: 'present' | 'absent';
  /** The command or folder that was used. */
  path?: string;
  identity?: Identity;
  reason?: string;
}

/** The recorded identities, one per tool, as stored in toolchain.json. */
export type Toolchain = Partial<Record<Tool, Identity>>;

/** A path relative to the subject's lab folder, such as `system-calls/x.c`. */
type Source = string;

interface ArtifactBase {
  /** Where the committed copy lives, relative to the subject's lab folder. */
  file: string;
}
/** A program built with ANVAYA_CC from one or more C sources. */
export interface CProgram {
  sources: Source[];
  flags: string[];
}

export type Artifact = ArtifactBase &
  (
    | {
        // One function's GCC listing, through its .size directive.
        kind: 'asm';
        compiler?: 'arm64';
        source: Source;
        flags: string[];
        symbol: string;
      }
    | { kind: 'undefined-symbols'; source: Source; flags: string[] }
    | { kind: 'vec-report'; source: Source; flags: string[] }
    | {
        kind: 'object-disassembly';
        source: Source;
        flags: string[];
        symbol: string;
      }
    | {
        kind: 'linked-disassembly';
        sources: Source[];
        flags: string[];
        symbols: string[];
      }
    | {
        // A C program's standard output.
        kind: 'output';
        source?: Source;
        sources?: Source[];
        flags: string[];
        args?: string[];
        files?: Record<string, string>;
        /** Other C programs built into its working folder under these names. */
        programs?: Record<string, CProgram>;
      }
    | {
        // A normalized strace of a C program (see normalizeTrace).
        kind: 'strace';
        program: CProgram;
        args?: string[];
        /** Files created in the program's working folder before it runs. */
        files?: Record<string, string>;
        /** strace options before `-o`; `-f` is always given. */
        options?: string[];
        /** Keep the trace from the first line containing this text. */
        from?: string;
        /** The exit status the program must end with (default 0). */
        status?: number;
      }
    | {
        // javap's listing of one compiled class.
        kind: 'javap';
        sources: Source[];
        className: string;
        options?: string[];
      }
    | {
        kind: 'java-output';
        sources: Source[];
        mainClass: string;
        args?: string[];
      }
    | {
        // The compiler's escape-analysis report: go build -gcflags=-m.
        kind: 'go-escape';
        source: Source;
      }
    | { kind: 'go-output'; source: Source; args?: string[] }
    | {
        // A container's standard output; containers always run unprivileged.
        kind: 'docker-output';
        image: string;
        command: string[];
        options?: string[];
      }
    | ({
        // A network script's standard output, normalized by
        // normalizeNetwork: captures, socket tables and DNS answers.
        kind: 'netns';
      } & NetworkScript)
  );

/** Programs whose own assertions must pass; they produce no artifact. */
export type Check =
  | {
      kind?: 'c';
      sources: Source[];
      levels: string[];
      flags?: string[];
      args?: string[];
    }
  | { kind: 'java'; sources: Source[]; mainClass: string; args?: string[] }
  | { kind: 'go'; source: Source; args?: string[] };

/** What an strace measurement hands to its parser. */
export interface StraceRecording {
  /** The trace, with the temporary folder replaced by `.`. */
  trace: string;
  /** strace's summary table, when -C or -c was given. */
  summary: string;
  /** The traced program's standard output. */
  stdout: string;
}
interface MeasurementBase {
  file: string;
  /** Arguments for the quick validating run and for the recorded run. */
  args?: { quick: string[]; full: string[] };
}
export type Measurement = MeasurementBase &
  (
    | {
        kind?: 'c';
        source: Source;
        flags: string[];
        parse(stdout: string): unknown;
      }
    | {
        // One harness linked with several builds of a kernel.
        kind: 'c-variants';
        harness: Source;
        kernel: Source;
        variants: { label: string; flags: string[] }[];
        parse(stdout: string): unknown;
      }
    | {
        // strace of a C program, run with the quick or full arguments.
        kind: 'strace';
        program: CProgram;
        files?: Record<string, string>;
        options: string[];
        parse(recording: StraceRecording): unknown;
      }
    | {
        // A Go program, built with `go build` (and any build flags, such as
        // -race) and run in an empty folder with extra environment, such as
        // GODEBUG=gctrace=1; the parser gets its output, its standard error
        // (where the Go runtime traces) and the files it wrote. A run may end
        // with one of `statuses` (default: only 0).
        kind: 'go';
        source: Source;
        buildFlags?: string[];
        runEnv?: Record<string, string>;
        statuses?: number[];
        parse(recording: GoRecording): unknown;
      }
    | {
        // A Java program, compiled with javac and run with JVM options
        // (such as -Xlog:gc) in an empty folder; the parser gets its output
        // and the files it wrote there.
        kind: 'java';
        sources: Source[];
        mainClass: string;
        options: string[];
        parse(recording: NodeRecording): unknown;
      }
    | {
        // A Node.js script, run by the Node that runs the gate, with
        // options such as --cpu-prof, in an empty folder; the parser gets
        // its output and the files it wrote there.
        kind: 'node';
        source: Source;
        options: string[];
        parse(recording: NodeRecording): unknown;
      }
    | ({
        // A network script whose output varies from run to run, such as a
        // hex dump or a timing; the parser gets its raw standard output.
        kind: 'netns';
        parse(stdout: string): unknown;
      } & NetworkScript)
  );

/** What a go measurement hands to its parser. */
export interface GoRecording {
  stdout: string;
  stderr: string;
  status: number;
  files: Record<string, string>;
}

/** What a node measurement hands to its parser. */
export interface NodeRecording {
  stdout: string;
  /** Files the script or Node wrote in its folder, by name. */
  files: Record<string, string>;
}

export interface Registry {
  /** The subject's lab folder, labs/<subject>, as an absolute path. */
  root: string;
  /** The toolchain record, as an absolute path. */
  toolchainFile: string;
  checks?: Check[];
  artifacts?: Artifact[];
  measurements?: Measurement[];
}

export interface Options {
  record?: boolean;
  recordMeasurements?: boolean;
  only?: string | null;
  env?: NodeJS.ProcessEnv;
}

export interface Report {
  tools: Record<Tool, ToolInfo>;
  toolchain: Toolchain;
  checked: string[];
  skipped: { what: string; reason: string }[];
  drift: {
    file: string;
    status: 'same' | 'changed' | 'skipped' | 'recorded';
    reason?: string;
  }[];
  measurements: ({ file: string } & Record<string, unknown>)[];
}

// netns comes before the tools whose checks need a namespace.
const TOOLS: Tool[] = [
  'cc',
  'cc-arm64',
  'strace',
  'java',
  'go',
  'docker',
  'netns',
  'iproute2',
  'tcpdump',
  'dig',
  'nft',
  'tc',
  'netem',
  'curl',
  'arping',
  'openssl',
];
const VARIABLE: Record<Tool, string> = {
  cc: 'ANVAYA_CC',
  'cc-arm64': 'ANVAYA_CC_ARM64',
  strace: 'ANVAYA_STRACE',
  java: 'ANVAYA_JAVA_HOME',
  go: 'ANVAYA_GO',
  docker: 'ANVAYA_DOCKER',
  netns: 'ANVAYA_UNSHARE',
  iproute2: 'ANVAYA_IPROUTE2',
  tcpdump: 'ANVAYA_TCPDUMP',
  dig: 'ANVAYA_DIG',
  nft: 'ANVAYA_NFT',
  tc: 'ANVAYA_IPROUTE2',
  netem: 'ANVAYA_IPROUTE2',
  curl: 'ANVAYA_CURL',
  arping: 'ANVAYA_ARPING',
  openssl: 'ANVAYA_OPENSSL',
};
/** The command each network tool puts on a script's PATH. */
const COMMAND: Record<NetworkTool, string> = {
  tcpdump: 'tcpdump',
  dig: 'dig',
  nft: 'nft',
  tc: 'tc',
  netem: 'tc',
  curl: 'curl',
  arping: 'arping',
  openssl: 'openssl',
};
/**
 * The machine's own text and process utilities, which every network script
 * and the prelude may call. A script's PATH holds nothing else beyond its
 * tools, so it cannot depend on a command the toolchain does not record.
 */
export const UTILITIES = [
  'awk',
  'cat',
  'cut',
  'env',
  'grep',
  'head',
  'mkdir',
  'readlink',
  'rm',
  'sed',
  'seq',
  'sh',
  'sleep',
  'sort',
  'tail',
  'taskset',
  'timeout',
  'tr',
  'true',
  'uniq',
  'wc',
];
/**
 * How every network script and check enters its namespace: a new user
 * namespace whose root is the caller, so the script is root only there.
 */
const NAMESPACE = ['--map-root-user', '--net'];

/** The tools an artifact, check or measurement needs. */
export function toolsFor(entry: Artifact | Check | Measurement): Tool[] {
  switch (entry.kind) {
    case 'asm':
      return [entry.compiler === 'arm64' ? 'cc-arm64' : 'cc'];
    case 'strace':
      return ['cc', 'strace'];
    case 'javap':
    case 'java-output':
    case 'java':
      return ['java'];
    case 'go-escape':
    case 'go-output':
    case 'go':
      return ['go'];
    case 'docker-output':
      return ['docker'];
    case 'netns':
      return ['netns', 'iproute2', ...(entry.uses ?? [])];
    case 'node':
      return [];
    default:
      return ['cc'];
  }
}

/** Options that change the JVM's behaviour or output, removed for every run. */
const JAVA_NOISE = ['JAVA_TOOL_OPTIONS', '_JAVA_OPTIONS', 'JDK_JAVA_OPTIONS'];
/** Go runtime settings a caller's shell could set; removed for every Go run. */
const GO_NOISE = ['GOGC', 'GOMEMLIMIT', 'GODEBUG', 'GOMAXPROCS'];

function firstLine(text: string): string {
  return text.split('\n')[0]?.trim() ?? '';
}

function lastLine(text: string): string {
  return text.trim().split('\n').at(-1)?.trim() ?? '';
}

/** The running kernel's major and minor version, such as 6.18. */
function kernelSeries(): string {
  const release = execFileSync('uname', ['-r'], { encoding: 'utf8' }).trim();
  return release.match(/^\d+\.\d+/)?.[0] ?? release;
}

function attempt(
  file: string,
  args: string[],
  env: NodeJS.ProcessEnv,
): SpawnSyncReturns<string> {
  return spawnSync(file, args, { encoding: 'utf8', env, timeout: 60_000 });
}

/** Finds each tool from its variable and asks it what it is. */
export function detectTools(
  env: NodeJS.ProcessEnv = process.env,
): Record<Tool, ToolInfo> {
  const found = {} as Record<Tool, ToolInfo>;
  const javaEnv = { ...env };
  for (const name of JAVA_NOISE) delete javaEnv[name];
  for (const tool of TOOLS) {
    const path = env[VARIABLE[tool]];
    const absent = (reason: string): ToolInfo => ({
      tool,
      status: 'absent',
      reason,
      ...(path ? { path } : {}),
    });
    if (!path) {
      found[tool] = absent(`${VARIABLE[tool]} is not set`);
      continue;
    }
    /** Runs a tool's check in a network namespace, never on the host. */
    const inside = (command: string[]) => {
      const netns = found.netns;
      if (netns.status !== 'present')
        throw new Error(
          `${tool} runs only in a network namespace, and netns is absent (${netns.reason})`,
        );
      return attempt(netns.path!, [...NAMESPACE, ...command], env);
    };
    try {
      if (tool === 'cc' || tool === 'cc-arm64') {
        const version = attempt(path, ['--version'], env);
        if (version.status !== 0) throw new Error(`${path} --version failed`);
        const identity: Identity = {
          // Version text without the program name, e.g. "(Ubuntu 15.2.0-16ubuntu1) 15.2.0".
          version: firstLine(version.stdout).replace(/^\S+\s+/, ''),
          target: attempt(path, ['-dumpmachine'], env).stdout.trim(),
        };
        if (tool === 'cc') {
          // objdump and nm come from ANVAYA_BINUTILS, or from PATH.
          const objdump = binutil('objdump', env);
          const result = attempt(objdump, ['--version'], env);
          identity.binutils =
            result.status === 0 ? firstLine(result.stdout) : null;
        }
        found[tool] = { tool, status: 'present', path, identity };
      } else if (tool === 'strace') {
        const version = attempt(path, ['-V'], env);
        if (version.status !== 0) throw new Error(`${path} -V failed`);
        // Tracing needs ptrace, which a container or Yama can forbid.
        const probe = attempt(path, ['-o', '/dev/null', 'true'], env);
        if (probe.status !== 0)
          throw new Error(
            `strace cannot trace here: ${firstLine(probe.stderr)}`,
          );
        found[tool] = {
          tool,
          status: 'present',
          path,
          identity: { version: firstLine(version.stdout) },
        };
      } else if (tool === 'java') {
        const javac = join(path, 'bin', 'javac');
        const version = attempt(javac, ['-version'], javaEnv);
        if (version.status !== 0) throw new Error(`${javac} -version failed`);
        const runtime = attempt(
          join(path, 'bin', 'java'),
          ['-version'],
          javaEnv,
        );
        found[tool] = {
          tool,
          status: 'present',
          path,
          identity: {
            version: firstLine(version.stdout || version.stderr),
            runtime: runtime.status === 0 ? firstLine(runtime.stderr) : null,
          },
        };
      } else if (tool === 'go') {
        const version = attempt(path, ['version'], {
          ...env,
          GOTOOLCHAIN: 'local',
        });
        if (version.status !== 0) throw new Error(`${path} version failed`);
        found[tool] = {
          tool,
          status: 'present',
          path,
          identity: {
            version: firstLine(version.stdout).replace(/^go version /, ''),
          },
        };
      } else if (tool === 'netns') {
        const version = attempt(path, ['--version'], env);
        if (version.status !== 0) throw new Error(`${path} --version failed`);
        for (const name of ['nsenter', 'setsid'])
          if (!existsSync(join(dirname(path), name)))
            throw new Error(`no ${name} beside ${path}`);
        // A container or the kernel's settings can forbid user namespaces.
        const probe = attempt(path, [...NAMESPACE, 'true'], env);
        if (probe.status !== 0)
          throw new Error(
            `cannot create a network namespace here: ${firstLine(probe.stderr)}`,
          );
        found[tool] = {
          tool,
          status: 'present',
          path,
          identity: {
            // Captures depend on the kernel's network stack, so they are
            // compared only on the kernel series they were recorded with.
            kernel: kernelSeries(),
            runtime: firstLine(version.stdout),
          },
        };
      } else if (tool === 'iproute2') {
        const identity: Identity = {};
        for (const name of ['ip', 'ss']) {
          const version = attempt(join(path, name), ['-V'], env);
          if (version.status !== 0)
            throw new Error(`${join(path, name)} -V failed`);
          identity[name] = firstLine(version.stdout);
        }
        found[tool] = { tool, status: 'present', path, identity };
      } else if (tool === 'tcpdump') {
        const version = attempt(path, ['--version'], env);
        if (version.status !== 0) throw new Error(`${path} --version failed`);
        const lines = version.stdout.split('\n');
        // tcpdump never opens the host's interfaces: its check, like every
        // capture, runs inside a namespace, so it needs one.
        const probe = inside([path, '-Z', 'root', '-p', '-i', 'any', '-d']);
        if (probe.status !== 0)
          throw new Error(
            `tcpdump cannot capture here: ${lastLine(probe.stderr)}`,
          );
        found[tool] = {
          tool,
          status: 'present',
          path,
          identity: {
            version: lines[0]!.trim(),
            libpcap: lines.find((line) => line.startsWith('libpcap')) ?? null,
          },
        };
      } else if (tool === 'dig') {
        // dig prints its version to standard error.
        const version = attempt(path, ['-v'], env);
        if (version.status !== 0) throw new Error(`${path} -v failed`);
        found[tool] = {
          tool,
          status: 'present',
          path,
          identity: { version: firstLine(version.stderr || version.stdout) },
        };
      } else if (tool === 'nft') {
        const version = attempt(path, ['--version'], env);
        if (version.status !== 0)
          throw new Error(
            `${path} --version failed: ${lastLine(version.stderr)}`,
          );
        // Rules live in a network namespace; the kernel needs nf_tables.
        const probe = inside([path, 'add', 'table', 'ip', 'anvaya']);
        if (probe.status !== 0)
          throw new Error(
            `nft cannot add a table here: ${firstLine(probe.stderr)}`,
          );
        found[tool] = {
          tool,
          status: 'present',
          path,
          identity: { version: firstLine(version.stdout) },
        };
      } else if (tool === 'tc' || tool === 'netem') {
        const tc = join(path, 'tc');
        const version = attempt(tc, ['-V'], env);
        if (version.status !== 0) throw new Error(`${tc} -V failed`);
        if (tool === 'netem') {
          const probe = inside([
            tc,
            ...'qdisc add dev lo root netem delay 1ms'.split(' '),
          ]);
          if (probe.status !== 0)
            throw new Error(
              `this kernel cannot delay packets: ${firstLine(probe.stderr)}`,
            );
        }
        found[tool] = {
          tool,
          status: 'present',
          path: tc,
          identity: { version: firstLine(version.stdout) },
        };
      } else if (tool === 'curl') {
        const version = attempt(path, ['--version'], env);
        if (version.status !== 0) throw new Error(`${path} --version failed`);
        const line = firstLine(version.stdout);
        found[tool] = {
          tool,
          status: 'present',
          path,
          identity: {
            // The first line also names the machine's own zlib, so only the
            // parts that shape a request are compared.
            version: line.match(/^curl \S+/)?.[0] ?? line,
            tls: line.match(/\bOpenSSL\/\S+/)?.[0] ?? null,
            http2: line.match(/\bnghttp2\/\S+/)?.[0] ?? null,
          },
        };
      } else if (tool === 'arping') {
        const version = attempt(path, ['-V'], env);
        if (version.status !== 0) throw new Error(`${path} -V failed`);
        found[tool] = {
          tool,
          status: 'present',
          path,
          identity: { version: firstLine(version.stdout) },
        };
      } else if (tool === 'openssl') {
        // One line names the program and the library it loaded.
        const version = attempt(path, ['version'], env);
        if (version.status !== 0)
          throw new Error(
            `${path} version failed: ${lastLine(version.stderr)}`,
          );
        found[tool] = {
          tool,
          status: 'present',
          path,
          identity: { version: firstLine(version.stdout) },
        };
      } else {
        const version = attempt(
          path,
          ['version', '--format', '{{.Server.Version}}'],
          env,
        );
        if (version.status !== 0)
          throw new Error(
            `the Docker daemon does not answer: ${firstLine(version.stderr)}`,
          );
        found[tool] = {
          tool,
          status: 'present',
          path,
          identity: { version: version.stdout.trim() },
        };
      }
    } catch (error) {
      found[tool] = absent((error as Error).message);
    }
  }
  return found;
}

function binutil(name: 'objdump' | 'nm', env: NodeJS.ProcessEnv): string {
  return env.ANVAYA_BINUTILS ? join(env.ANVAYA_BINUTILS, name) : name;
}

/** Lines of one function from GCC's assembly output, through its .size directive. */
export function functionListing(assembly: string, symbol: string): string {
  // Both GCC targets end a function with a .size directive.
  const pattern = new RegExp(
    `^${symbol}:\\n[\\s\\S]*?^\\s*\\.size\\s+${symbol}[^\\n]*`,
    'm',
  );
  const match = assembly.match(pattern);
  if (!match)
    throw new Error(
      `Expected a GCC listing for ${symbol}; use the recorded targets.`,
    );
  return match[0] + '\n';
}

/** One function's block from objdump output, through the next blank line. */
export function objdumpBlock(text: string, symbol: string): string {
  const start = text.indexOf(`<${symbol}>:\n`);
  if (start < 0) throw new Error(`objdump shows no ${symbol}`);
  const lineStart = text.lastIndexOf('\n', start) + 1;
  const end = text.indexOf('\n\n', start);
  return text.slice(lineStart, end < 0 ? undefined : end) + '\n';
}

/**
 * Makes an `strace -f -o` trace comparable across runs: each process ID
 * becomes P1, P2 … in order of first appearance, wherever it occurs as a
 * whole number, and the ID column becomes the label and one space whatever
 * the ID's length; the temporary folder becomes `.`; and with `from`, lines
 * before the first one containing that text are dropped.
 */
export function normalizeTrace(
  trace: string,
  folder: string,
  from?: string,
): string {
  let lines = trace.split('\n').filter((line) => line !== '');
  const pids: string[] = [];
  for (const line of lines) {
    const pid = line.match(/^(\d+)\s/)?.[1];
    if (pid && !pids.includes(pid)) pids.push(pid);
  }
  if (from !== undefined) {
    const start = lines.findIndex((line) => line.includes(from));
    if (start < 0) throw new Error(`The trace never shows ${from}`);
    lines = lines.slice(start);
  }
  return (
    lines
      .map((line) => {
        // strace pads the process ID column to five characters, so a
        // shorter ID leaves extra spaces; the label takes exactly one.
        const prefix = line.match(/^(\d+)\s+/);
        let text = prefix
          ? `P${pids.indexOf(prefix[1]!) + 1} ${line.slice(prefix[0].length)}`
          : line;
        text = text.split(folder).join('.');
        pids.forEach((pid, index) => {
          text = text.replace(
            new RegExp(`(?<![\\w.])${pid}(?![\\w.])`, 'g'),
            `P${index + 1}`,
          );
        });
        return text;
      })
      .join('\n') + '\n'
  );
}

/** Splits `strace -C` output into its trace lines and its summary table. */
export function splitSummary(text: string): { trace: string; summary: string } {
  const lines = text.split('\n');
  const start = lines.findIndex((line) => /^% time\s+seconds/.test(line));
  if (start < 0) return { trace: text, summary: '' };
  return {
    trace: lines.slice(0, start).join('\n') + '\n',
    summary: lines.slice(start).join('\n').trimEnd() + '\n',
  };
}

/**
 * Helpers a network script can call, sourced before it in its namespace. The
 * script runs with `sh -eu` from a folder holding it, its files and a `bin`
 * folder, its whole PATH, with ip, ss, node, UTILITIES and the tools it
 * declared.
 */
export const NETNS_PRELUDE = `# Written by scripts/native.ts (ADR 0010) before each network script.
# The script leads a process group of its own. When it ends, everything it
# left running (peers, servers, captures) ends too: a leftover process would
# hold the script's output open and keep its namespace alive.
trap 'trap "" TERM; kill -s TERM 0' EXIT
ip link set lo up

# peer NAME: a second namespace, inside this one, with its loopback up.
peer() {
  unshare --net sleep 300 &
  anvaya_pid=$!
  eval "anvaya_peer_$1=$anvaya_pid"
  anvaya_tries=0
  # Wait until the new process has left this namespace for its own.
  while [ "$(readlink /proc/$anvaya_pid/ns/net)" = "$(readlink /proc/$$/ns/net)" ]; do
    anvaya_tries=$((anvaya_tries + 1))
    if [ "$anvaya_tries" -gt 200 ]; then
      echo "peer $1 never left this namespace" >&2
      return 1
    fi
    sleep 0.01
  done
  in_peer "$1" ip link set lo up
}

# peer_pid NAME: a process in that namespace, as in ip link ... netns PID.
peer_pid() { eval "echo \\$anvaya_peer_$1"; }

# in_peer NAME COMMAND...: run a command in that namespace.
in_peer() {
  anvaya_name=$1
  shift
  nsenter -t "$(peer_pid "$anvaya_name")" -n -- "$@"
}

# capture_start NAME INTERFACE COUNT [FILTER...]: capture COUNT packets on
# one of this namespace's interfaces into NAME.pcap; returns once tcpdump
# is listening.
capture_start() {
  anvaya_name=$1
  anvaya_interface=$2
  anvaya_count=$3
  shift 3
  timeout "\${ANVAYA_CAPTURE_SECONDS:-10}" tcpdump -Z root -p -U -n \\
    -i "$anvaya_interface" -c "$anvaya_count" -w "$anvaya_name.pcap" "$@" \\
    2>"$anvaya_name.err" &
  eval "anvaya_capture_$anvaya_name=$!"
  eval "anvaya_count_$anvaya_name=$anvaya_count"
  anvaya_tries=0
  until grep -q 'listening on' "$anvaya_name.err"; do
    anvaya_tries=$((anvaya_tries + 1))
    if [ "$anvaya_tries" -gt 200 ]; then
      cat "$anvaya_name.err" >&2
      echo "tcpdump never listened on $anvaya_interface" >&2
      return 1
    fi
    sleep 0.05
  done
}

# capture_wait NAME: wait until the capture has all its packets.
capture_wait() {
  anvaya_status=0
  eval "wait \\$anvaya_capture_$1" || anvaya_status=$?
  if [ "$anvaya_status" -eq 124 ]; then
    echo "capture $1 saw fewer than $(eval "echo \\$anvaya_count_$1") packets in \${ANVAYA_CAPTURE_SECONDS:-10} s" >&2
    return 1
  fi
  if [ "$anvaya_status" -ne 0 ]; then
    cat "$1.err" >&2
    return 1
  fi
}

# capture_print NAME [OPTIONS...]: the capture read back, one line per
# packet, without timestamps.
capture_print() {
  anvaya_name=$1
  shift
  tcpdump -Z root -n -t -r "$anvaya_name.pcap" "$@" 2>/dev/null
}
`;

/** The first ephemeral port Linux assigns by default (ip_local_port_range). */
const EPHEMERAL = 32768;

/**
 * Makes a network script's output comparable across runs and machines:
 * ephemeral ports become E1, E2 … in order of first appearance, in tcpdump's
 * `address.port` and ss's `address:port` forms alike; a SYN's sequence
 * number becomes 0 and a SYN-ACK's acknowledgement 1, matching tcpdump's
 * relative numbers for the later segments; receive windows are dropped, and
 * TCP options are kept only for the MSS; with tcpdump -v, IP identifiers
 * become ID and checksums are dropped; dig's query ID becomes ID and its
 * timing and date lines are dropped; in /proc/net/nf_conntrack, the seconds
 * left become T and the reference count is dropped. A hex dump is refused:
 * its bytes vary from run to run, so it belongs in a measurement.
 */
export function normalizeNetwork(text: string): string {
  const ports: string[] = [];
  const label = (port: string) => {
    if (Number(port) < EPHEMERAL) return port;
    if (!ports.includes(port)) ports.push(port);
    return `E${ports.indexOf(port) + 1}`;
  };
  return text
    .split('\n')
    .filter((line) => !/^;; (Query time|WHEN):/.test(line))
    .map((line) => {
      if (/^\s+0x[0-9a-f]{4}:/.test(line))
        throw new Error(
          'A hex dump varies from run to run: record it as a netns measurement, not an artifact.',
        );
      let out = line.replace(
        /((?:\d{1,3}\.){3}\d{1,3}[.:]|\]:|[0-9a-f]*::?[0-9a-f:]*\.)(\d{1,5})\b/gi,
        (_, address: string, port: string) => address + label(port),
      );
      // A tracked connection: ipv4 2 tcp 6 431999 ESTABLISHED src=…
      if (/^ipv[46]\s+\d+\s+\w+\s+\d+\s+\d+\s/.test(out))
        out = out
          .replace(/^(ipv[46])\s+(\d+\s+\w+)\s+(\d+)\s+\d+/, '$1 $2 $3 T')
          .replace(
            /\b([sd]port=)(\d+)/g,
            (_, name: string, port: string) => name + label(port),
          )
          .replace(/ use=\d+/, '');
      const syn = out.match(/Flags \[S([^\]]*)\]/);
      if (syn) {
        out = out.replace(/\bseq \d+/, 'seq 0');
        if (syn[1]!.includes('.')) out = out.replace(/\back \d+/, 'ack 1');
      }
      out = out
        .replace(/, win \d+/, '')
        .replace(/, options \[([^\]]*)\]/, (_, options: string) => {
          const mss = options.match(/\bmss \d+/);
          return mss ? `, options [${mss[0]}]` : '';
        })
        .replace(/(\(tos [^)]*\bid )\d+/, '$1ID')
        .replace(/cksum 0x[0-9a-f]+ \([^)]*\), /, '')
        .replace(/(->>HEADER<<-.*\bid: )\d+/, '$1ID');
      return out;
    })
    .join('\n');
}

function caches(): string | null {
  try {
    return execFileSync('lscpu', ['--caches'], { encoding: 'utf8' });
  } catch {
    return null;
  }
}

/** Where a measurement ran, beyond the tools: E4 and E5 provenance. */
function machine(env: NodeJS.ProcessEnv) {
  const read = (file: string) =>
    existsSync(file) ? readFileSync(file, 'utf8') : '';
  const lscpu = (() => {
    try {
      return execFileSync('lscpu', [], { encoding: 'utf8' });
    } catch {
      return '';
    }
  })();
  return {
    kernel: execFileSync('uname', ['-r'], { encoding: 'utf8' }).trim(),
    os:
      read('/etc/os-release').match(/^PRETTY_NAME="?([^"\n]*)"?$/m)?.[1] ??
      null,
    hypervisor:
      lscpu.match(/^Hypervisor vendor:\s*(.+)$/m)?.[1]?.trim() ?? null,
    wsl: /microsoft/i.test(read('/proc/version')),
    cpus: cpus().length,
    root: process.getuid?.() === 0,
    environment: env.ANVAYA_ENVIRONMENT ?? null,
  };
}

export function runNative(registry: Registry, options: Options = {}): Report {
  const env = options.env ?? process.env;
  const tools = detectTools(env);
  const toolchain: Toolchain = {};
  for (const info of Object.values(tools))
    if (info.status === 'present' && info.identity)
      toolchain[info.tool] = info.identity;
  const recorded: Toolchain = existsSync(registry.toolchainFile)
    ? JSON.parse(readFileSync(registry.toolchainFile, 'utf8'))
    : {};
  const report: Report = {
    tools,
    toolchain,
    checked: [],
    skipped: [],
    drift: [],
    measurements: [],
  };
  const root = registry.root;
  const missing = (needed: Tool[]) =>
    needed.filter((tool) => tools[tool].status !== 'present');
  const why = (needed: Tool[]) =>
    missing(needed)
      .map((tool) => `${tool} is absent (${tools[tool].reason})`)
      .join('; ');
  const differs = (needed: Tool[]) =>
    needed
      .filter((tool) => {
        const now = toolchain[tool];
        const then = recorded[tool];
        return (
          !then ||
          !now ||
          Object.keys(then).some(
            (key) => key !== 'runtime' && then[key] !== now[key],
          )
        );
      })
      .map(
        (tool) =>
          `${tool} ${JSON.stringify(toolchain[tool])} is not the recorded ${JSON.stringify(recorded[tool] ?? null)}`,
      )
      .join('; ');

  const temporary = mkdtempSync(join(tmpdir(), 'anvaya-native-'));
  let count = 0;
  const scratch = (name: string) => join(temporary, `${count++}-${name}`);
  const run = (
    file: string,
    args: string[],
    extra: { cwd?: string; env?: NodeJS.ProcessEnv } = {},
  ) =>
    execFileSync(file, args, {
      encoding: 'utf8',
      maxBuffer: 64 << 20,
      env,
      ...extra,
    });
  const cc = () => tools.cc.path!;
  const javaEnv = () => {
    const clean = { ...env };
    for (const name of JAVA_NOISE) delete clean[name];
    return clean;
  };
  const goEnv = () => {
    const clean: NodeJS.ProcessEnv = {
      ...env,
      GOTOOLCHAIN: 'local',
      GOFLAGS: '',
    };
    for (const name of GO_NOISE) delete clean[name];
    return clean;
  };
  const at = (source: Source) => join(root, source);

  /** Builds a C program and returns the executable's path. */
  const buildC = (program: CProgram, name: string) => {
    const executable = scratch(name);
    run(cc(), [...program.flags, ...program.sources.map(at), '-o', executable]);
    return executable;
  };
  /** A folder holding the given files, for a program to run in. */
  const workspace = (files: Record<string, string> = {}) => {
    const folder = scratch('work');
    mkdirSync(folder);
    for (const [name, text] of Object.entries(files))
      writeFileSync(join(folder, name), text);
    return folder;
  };
  /**
   * Runs a C program under `strace -f -o` in a fresh folder holding `files`,
   * as ./<name of its first source>, and returns the trace and its output.
   */
  const traced = (
    program: CProgram,
    args: string[],
    files: Record<string, string> | undefined,
    extra: string[],
    status = 0,
  ) => {
    const folder = workspace(files);
    const name = basename(program.sources[0]!, '.c');
    const local = join(folder, name);
    writeFileSync(local, readFileSync(buildC(program, name)));
    chmodSync(local, 0o755);
    const out = join(folder, 'strace.txt');
    const result = spawnSync(
      tools.strace.path!,
      ['-f', ...extra, '-o', out, `./${name}`, ...args],
      {
        cwd: folder,
        encoding: 'utf8',
        env,
      },
    );
    // strace exits with the traced program's status.
    if (result.status !== status)
      throw new Error(
        `strace of ${program.sources[0]} exited with ${result.status}, not ${status}: ${result.stderr}`,
      );
    const text = readFileSync(out, 'utf8');
    rmSync(out);
    return { folder, text, stdout: result.stdout };
  };
  /**
   * Runs a network script in a namespace of its own and returns its output.
   * Its PATH is a bin folder alone, holding ip and ss, node, unshare and
   * nsenter, UTILITIES and the tools it declared. An undeclared tool the
   * runner knows is a stand-in that refuses to run; any other command is not
   * found.
   */
  const inNamespace = (entry: NetworkScript, args: string[] = []) => {
    const folder = workspace();
    for (const source of [entry.script, ...(entry.files ?? [])])
      writeFileSync(join(folder, basename(source)), readFileSync(at(source)));
    const bin = join(folder, 'bin');
    mkdirSync(bin);
    const links: Record<string, string> = {
      ip: join(tools.iproute2.path!, 'ip'),
      ss: join(tools.iproute2.path!, 'ss'),
      node: process.execPath,
      unshare: tools.netns.path!,
      // util-linux installs nsenter beside unshare.
      nsenter: join(dirname(tools.netns.path!), 'nsenter'),
    };
    for (const [name, target] of Object.entries(links))
      symlinkSync(target, join(bin, name));
    for (const name of UTILITIES) {
      const target = (env.PATH ?? '')
        .split(':')
        .map((path) => join(path, name))
        .find((path) => existsSync(path));
      if (target) symlinkSync(target, join(bin, name));
    }
    for (const name of entry.uses ?? [])
      if (!existsSync(join(bin, COMMAND[name])))
        symlinkSync(tools[name].path!, join(bin, COMMAND[name]));
    for (const command of new Set(Object.values(COMMAND)))
      if (!existsSync(join(bin, command))) {
        writeFileSync(
          join(bin, command),
          `#!/bin/sh\necho "${command} is not in the uses of ${entry.script}" >&2\nexit 127\n`,
        );
        chmodSync(join(bin, command), 0o755);
      }
    writeFileSync(join(folder, 'anvaya-net.sh'), NETNS_PRELUDE);
    writeFileSync(
      join(folder, 'anvaya-run.sh'),
      `. ./anvaya-net.sh\n. ./${basename(entry.script)}\n`,
    );
    const result = spawnSync(
      tools.netns.path!,
      [
        ...NAMESPACE,
        // The script leads a session, and so a process group, of its own,
        // which the prelude's cleanup signals.
        join(dirname(tools.netns.path!), 'setsid'),
        '--wait',
        '/bin/sh',
        '-eu',
        'anvaya-run.sh',
        ...args,
      ],
      {
        cwd: folder,
        encoding: 'utf8',
        env: { ...env, PATH: bin },
        maxBuffer: 64 << 20,
        timeout: 120_000,
      },
    );
    // After a timeout the cleanup never ran: end what is left of the group.
    if (result.error)
      try {
        process.kill(-result.pid, 'SIGKILL');
      } catch {
        // Nothing was left.
      }
    if (result.status !== 0)
      throw new Error(
        `${entry.script} failed in its network namespace with status ${result.status}: ${result.stderr}`,
      );
    return result.stdout;
  };
  const javaBuild = (sources: Source[]) => {
    const classes = scratch('classes');
    mkdirSync(classes);
    run(
      join(tools.java.path!, 'bin', 'javac'),
      ['-d', classes, ...sources.map(at)],
      { env: javaEnv() },
    );
    return classes;
  };

  function generate(artifact: Artifact): string {
    switch (artifact.kind) {
      case 'asm': {
        const output = scratch('listing.s');
        const compiler =
          artifact.compiler === 'arm64' ? tools['cc-arm64'].path! : cc();
        run(compiler, [
          ...artifact.flags,
          '-S',
          at(artifact.source),
          '-o',
          output,
        ]);
        return functionListing(readFileSync(output, 'utf8'), artifact.symbol);
      }
      case 'undefined-symbols': {
        const output = scratch('object.o');
        run(cc(), [...artifact.flags, '-c', at(artifact.source), '-o', output]);
        return run(binutil('nm', env), ['-u', output]);
      }
      case 'vec-report': {
        // GCC's own account of which loops it vectorized. Run from the
        // subject folder so the report names the source by a relative path.
        const result = spawnSync(
          cc(),
          [
            ...artifact.flags,
            '-fopt-info-vec-optimized',
            '-c',
            artifact.source,
            '-o',
            scratch('object.o'),
          ],
          { cwd: root, encoding: 'utf8', env },
        );
        if (result.status !== 0) throw new Error(result.stderr);
        return result.stderr;
      }
      case 'object-disassembly': {
        const output = scratch('object.o');
        run(cc(), [...artifact.flags, '-c', at(artifact.source), '-o', output]);
        return objdumpBlock(
          run(binutil('objdump', env), ['-dr', output]),
          artifact.symbol,
        );
      }
      case 'linked-disassembly': {
        const output = scratch('linked');
        run(cc(), [
          ...artifact.flags,
          ...artifact.sources.map(at),
          '-o',
          output,
        ]);
        run(output, []);
        const disassembly = run(binutil('objdump', env), ['-d', output]);
        const symbols = run(binutil('nm', env), [output])
          .split('\n')
          .filter((line) =>
            artifact.symbols.some((s) => line.endsWith(` ${s}`)),
          )
          .sort();
        return (
          symbols.join('\n') +
          '\n\n' +
          artifact.symbols.map((s) => objdumpBlock(disassembly, s)).join('\n')
        );
      }
      case 'output': {
        const executable = buildC(
          {
            sources: artifact.sources ?? [artifact.source!],
            flags: artifact.flags,
          },
          'program',
        );
        const folder = workspace(artifact.files);
        for (const [name, program] of Object.entries(artifact.programs ?? {})) {
          const installed = join(folder, name);
          writeFileSync(installed, readFileSync(buildC(program, name)));
          chmodSync(installed, 0o755);
        }
        return run(executable, artifact.args ?? [], { cwd: folder });
      }
      case 'strace': {
        const { folder, text } = traced(
          artifact.program,
          artifact.args ?? [],
          artifact.files,
          artifact.options ?? [],
          artifact.status,
        );
        return normalizeTrace(text, folder, artifact.from);
      }
      case 'javap': {
        const classes = javaBuild(artifact.sources);
        const listing = run(
          join(tools.java.path!, 'bin', 'javap'),
          [...(artifact.options ?? ['-c']), '-cp', classes, artifact.className],
          { env: javaEnv() },
        );
        // javap names the source file without its folder.
        return listing;
      }
      case 'java-output': {
        const classes = javaBuild(artifact.sources);
        return run(
          join(tools.java.path!, 'bin', 'java'),
          ['-cp', classes, artifact.mainClass, ...(artifact.args ?? [])],
          {
            env: javaEnv(),
          },
        );
      }
      case 'go-escape': {
        const folder = workspace();
        const source = join(folder, basename(artifact.source));
        writeFileSync(source, readFileSync(at(artifact.source)));
        const result = spawnSync(
          tools.go.path!,
          ['build', '-gcflags=-m', '-o', scratch('go'), basename(source)],
          {
            cwd: folder,
            encoding: 'utf8',
            env: goEnv(),
          },
        );
        if (result.status !== 0) throw new Error(result.stderr);
        // The report starts with the package path and names files relatively.
        return result.stderr.split(folder).join('.');
      }
      case 'go-output': {
        const folder = workspace();
        writeFileSync(
          join(folder, basename(artifact.source)),
          readFileSync(at(artifact.source)),
        );
        return run(
          tools.go.path!,
          ['run', basename(artifact.source), ...(artifact.args ?? [])],
          {
            cwd: folder,
            env: goEnv(),
          },
        );
      }
      case 'docker-output':
        return run(tools.docker.path!, [
          'run',
          '--rm',
          '--network',
          'none',
          '--security-opt',
          'no-new-privileges',
          '--cap-drop',
          'ALL',
          ...(artifact.options ?? []),
          artifact.image,
          ...artifact.command,
        ]);
      case 'netns':
        return normalizeNetwork(inNamespace(artifact));
    }
  }

  try {
    for (const check of registry.checks ?? []) {
      const needed = toolsFor(check);
      const label =
        check.kind === 'go' ? check.source : check.sources.join(' + ');
      if (missing(needed).length) {
        report.skipped.push({ what: `check ${label}`, reason: why(needed) });
        continue;
      }
      if (check.kind === 'java') {
        const classes = javaBuild(check.sources);
        run(
          join(tools.java.path!, 'bin', 'java'),
          ['-cp', classes, check.mainClass, ...(check.args ?? [])],
          {
            env: javaEnv(),
          },
        );
        report.checked.push(`${label} (java)`);
      } else if (check.kind === 'go') {
        const folder = workspace();
        writeFileSync(
          join(folder, basename(check.source)),
          readFileSync(at(check.source)),
        );
        run(
          tools.go.path!,
          ['run', basename(check.source), ...(check.args ?? [])],
          { cwd: folder, env: goEnv() },
        );
        report.checked.push(`${label} (go)`);
      } else
        for (const level of check.levels) {
          const executable = scratch('checked');
          run(cc(), [
            level,
            '-fno-inline',
            ...(check.flags ?? []),
            ...check.sources.map(at),
            '-o',
            executable,
          ]);
          run(executable, check.args ?? []);
          report.checked.push(`${label} ${level}`);
        }
    }

    for (const artifact of registry.artifacts ?? []) {
      const needed = toolsFor(artifact);
      if (missing(needed).length) {
        report.drift.push({
          file: artifact.file,
          status: 'skipped',
          reason: why(needed),
        });
        continue;
      }
      const text = generate(artifact);
      const file = join(root, artifact.file);
      const mismatch = differs(needed);
      if (options.record) {
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, text);
        report.drift.push({ file: artifact.file, status: 'recorded' });
      } else if (mismatch)
        report.drift.push({
          file: artifact.file,
          status: 'skipped',
          reason: mismatch,
        });
      else
        report.drift.push({
          file: artifact.file,
          status:
            existsSync(file) && readFileSync(file, 'utf8') === text
              ? 'same'
              : 'changed',
        });
    }

    for (const measurement of registry.measurements ?? []) {
      const needed = toolsFor(measurement);
      if (missing(needed).length) {
        report.skipped.push({
          what: `measurement ${measurement.file}`,
          reason: why(needed),
        });
        continue;
      }
      const recordThis =
        !!options.recordMeasurements &&
        (!options.only || measurement.file.includes(options.only));
      const args = measurement.args
        ? recordThis
          ? measurement.args.full
          : measurement.args.quick
        : [];
      let data: unknown;
      let command: string;
      let flags: string[];
      if (measurement.kind === 'c-variants') {
        // The harness is built at -O2; only the kernel's flags vary.
        const harness = scratch('harness.o');
        run(cc(), ['-O2', '-c', at(measurement.harness), '-o', harness]);
        const variants = [];
        for (const variant of measurement.variants) {
          const kernel = scratch(`kernel-${variant.label}.o`);
          const executable = scratch('measurement');
          run(cc(), [
            ...variant.flags,
            '-c',
            at(measurement.kernel),
            '-o',
            kernel,
          ]);
          run(cc(), [harness, kernel, '-o', executable]);
          variants.push({
            ...variant,
            records: measurement.parse(run(executable, args)),
          });
        }
        data = { variants };
        command = ['./measurement', ...args].join(' ');
        flags = ['-O2 (harness)'];
      } else if (measurement.kind === 'strace') {
        const { folder, text, stdout } = traced(
          measurement.program,
          args,
          measurement.files,
          measurement.options,
        );
        const { trace, summary } = splitSummary(text);
        data = measurement.parse({
          trace: trace.split(folder).join('.'),
          summary,
          stdout,
        });
        const name = basename(measurement.program.sources[0]!, '.c');
        command = [
          'strace',
          '-f',
          ...measurement.options,
          '-o',
          'strace.txt',
          `./${name}`,
          ...args,
        ].join(' ');
        flags = measurement.program.flags;
      } else if (measurement.kind === 'go') {
        const folder = workspace();
        const name = basename(measurement.source);
        writeFileSync(join(folder, name), readFileSync(at(measurement.source)));
        run(
          tools.go.path!,
          ['build', ...(measurement.buildFlags ?? []), '-o', 'program', name],
          { cwd: folder, env: goEnv() },
        );
        const result = spawnSync(join(folder, 'program'), args, {
          cwd: folder,
          encoding: 'utf8',
          env: { ...goEnv(), ...(measurement.runEnv ?? {}) },
          maxBuffer: 64 << 20,
          timeout: 120_000,
        });
        const status = result.status ?? -1;
        if (!(measurement.statuses ?? [0]).includes(status))
          throw new Error(
            `${name} exited with ${status}: ${firstLine(result.stderr ?? '')}`,
          );
        const files = Object.fromEntries(
          readdirSync(folder)
            .filter((file) => file !== name && file !== 'program')
            .sort()
            .map((file) => [file, readFileSync(join(folder, file), 'utf8')]),
        );
        data = measurement.parse({
          stdout: result.stdout,
          stderr: result.stderr,
          status,
          files,
        });
        command = [
          ...Object.entries(measurement.runEnv ?? {}).map(
            ([k, v]) => `${k}=${v}`,
          ),
          `go build ${[...(measurement.buildFlags ?? []), name].join(' ')} &&`,
          './program',
          ...args,
        ].join(' ');
        flags = measurement.buildFlags ?? [];
      } else if (measurement.kind === 'java') {
        const classes = javaBuild(measurement.sources);
        const folder = workspace();
        const stdout = run(
          join(tools.java.path!, 'bin', 'java'),
          [
            ...measurement.options,
            '-cp',
            classes,
            measurement.mainClass,
            ...args,
          ],
          { cwd: folder, env: javaEnv() },
        );
        const files = Object.fromEntries(
          readdirSync(folder)
            .sort()
            .map((file) => [file, readFileSync(join(folder, file), 'utf8')]),
        );
        data = measurement.parse({ stdout, files });
        command = [
          'java',
          ...measurement.options,
          measurement.mainClass,
          ...args,
        ].join(' ');
        flags = measurement.options;
      } else if (measurement.kind === 'netns') {
        data = measurement.parse(inNamespace(measurement, args));
        command = [
          'unshare',
          ...NAMESPACE,
          'sh',
          basename(measurement.script),
          ...args,
        ].join(' ');
        flags = [];
      } else if (measurement.kind === 'node') {
        const folder = workspace();
        const name = basename(measurement.source);
        const stdout = run(
          process.execPath,
          [...measurement.options, at(measurement.source), ...args],
          { cwd: folder },
        );
        const files = Object.fromEntries(
          readdirSync(folder)
            .sort()
            .map((file) => [file, readFileSync(join(folder, file), 'utf8')]),
        );
        data = measurement.parse({ stdout, files });
        command = ['node', ...measurement.options, name, ...args].join(' ');
        flags = measurement.options;
      } else {
        const name = basename(measurement.source, '.c');
        const executable = scratch(name);
        run(cc(), [
          ...measurement.flags,
          at(measurement.source),
          '-o',
          executable,
        ]);
        data = measurement.parse(run(executable, args));
        command = [`./${name}`, ...args].join(' ');
        flags = measurement.flags;
      }
      const result = {
        date: new Date().toISOString(),
        ...(measurement.kind === 'node'
          ? { runtime: `node ${process.version}` }
          : measurement.kind === 'netns'
            ? { runtime: `Linux ${toolchain.netns?.kernel ?? ''}`.trim() }
            : measurement.kind === 'java'
              ? { runtime: toolchain.java?.runtime ?? null }
              : measurement.kind === 'go'
                ? { runtime: toolchain.go?.version ?? null }
                : {
                    compiler: firstLine(run(cc(), ['--version'])),
                    target: toolchain.cc?.target ?? null,
                  }),
        platform: platform(),
        arch: arch(),
        cpu: cpus()[0]?.model ?? null,
        caches: caches(),
        flags,
        ...(recordThis
          ? {
              ...machine(env),
              command,
              tools: Object.fromEntries(
                needed.map((tool) => [tool, toolchain[tool]]),
              ),
            }
          : {}),
        ...(data as object),
      };
      if (recordThis) {
        const file = join(root, measurement.file);
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, JSON.stringify(result, null, 2) + '\n');
      }
      report.measurements.push({ file: measurement.file, ...result });
    }

    if (options.record) {
      // Keep the recorded identity of any tool that was absent this time,
      // and add only the tools this registry uses.
      const merged: Toolchain = { ...recorded };
      const used = [
        ...(registry.checks ?? []),
        ...(registry.artifacts ?? []),
        ...(registry.measurements ?? []),
      ].flatMap(toolsFor);
      for (const tool of TOOLS)
        if (used.includes(tool) && toolchain[tool])
          merged[tool] = toolchain[tool];
      writeFileSync(
        registry.toolchainFile,
        JSON.stringify(merged, null, 2) + '\n',
      );
    }
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
  return report;
}

/** Runs a subject's registry from the command line and prints the report. */
export function main(
  registry: Registry,
  argv: string[] = process.argv.slice(2),
): void {
  const onlyIndex = argv.indexOf('--only');
  const report = runNative(registry, {
    record: argv.includes('--record'),
    recordMeasurements: argv.includes('--record-measurements'),
    only: onlyIndex >= 0 ? (argv[onlyIndex + 1] ?? null) : null,
  });
  console.log(JSON.stringify(report, null, 2));
  const changed = report.drift.filter((d) => d.status === 'changed');
  if (changed.length) {
    console.error(
      `Regenerated artifacts differ from the committed copies: ${changed
        .map((d) => d.file)
        .join(', ')}. Review the change, then rerun with --record.`,
    );
    process.exitCode = 1;
  }
}
