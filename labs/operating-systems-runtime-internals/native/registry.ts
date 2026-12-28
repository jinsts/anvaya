// Native lab for Operating Systems & Runtime Internals, registered with the
// shared native runner (scripts/native.ts, ADR 0010). Lessons add their C
// programs, traces, JVM and Go artifacts and measurements here; README.md
// says how to set up each toolchain. From the repository root:
//
//   node labs/operating-systems-runtime-internals/native/registry.ts
//
// with ANVAYA_CC, ANVAYA_BINUTILS, ANVAYA_STRACE, ANVAYA_JAVA_HOME, ANVAYA_GO
// and ANVAYA_DOCKER set for the tools you have; the rest are skipped.
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  main,
  normalizeTrace,
  type Artifact,
  type CProgram,
  type Check,
  type Measurement,
  type Registry,
} from '../../../scripts/native.ts';

const directory = dirname(fileURLToPath(import.meta.url));
const C17 = ['-std=c17', '-O2'];

// serve, the running example (native/serve.c). After its first openat it
// makes only direct system calls, so its trace from there on does not depend
// on the C library's version, only on strace's.
const SERVE: CProgram = { sources: ['native/serve.c'], flags: C17 };
const REQUEST = { 'request.txt': 'GET /hello\n' };

/** `name,round,ns,calls` lines from system-calls/cost.c. */
function costRecords(csv: string) {
  const records = csv
    .trim()
    .split('\n')
    .map((line) => {
      const [call, round, ns, calls] = line.split(',');
      return {
        call,
        round: Number(round),
        nsPerCall: Number(ns),
        calls: Number(calls),
      };
    });
  if (records.some((r) => !(r.nsPerCall > 0) || !Number.isInteger(r.calls)))
    throw new Error('Invalid call-cost measurement');
  return records;
}

export const CHECKS: Check[] = [
  // system-calls: the cost program's own assertions at both levels.
  {
    sources: ['system-calls/cost.c'],
    levels: ['-O0', '-O2'],
    args: ['1000', '1'],
  },
];

export const ARTIFACTS: Artifact[] = [
  // system-calls: the numbers the call-path figure shows, and serve's own
  // system calls, from its first openat to its exit, when the request file
  // exists and when it does not.
  {
    kind: 'output',
    source: 'system-calls/numbers.c',
    flags: C17,
    file: 'system-calls/numbers.txt',
  },
  {
    kind: 'strace',
    program: SERVE,
    args: ['request.txt'],
    files: REQUEST,
    options: ['-s', '64'],
    from: 'openat(AT_FDCWD, "request.txt"',
    file: 'system-calls/serve-trace.txt',
  },
  {
    kind: 'strace',
    program: SERVE,
    args: ['missing.txt'],
    options: ['-s', '64'],
    from: 'openat(AT_FDCWD, "missing.txt"',
    status: 1,
    file: 'system-calls/serve-missing-trace.txt',
  },
  // processes: launcher.c runs the model's LAUNCHER program for real, with
  // serve built beside it. It prints names, not process IDs.
  {
    kind: 'output',
    source: 'processes/launcher.c',
    flags: C17,
    files: REQUEST,
    programs: { serve: SERVE },
    file: 'processes/launcher-output.txt',
  },
  // threads: share.c compares a thread and a forked child through /proc and
  // a shared global and descriptor. It prints comparisons, not IDs.
  {
    kind: 'output',
    source: 'threads/share.c',
    flags: [...C17, '-pthread'],
    file: 'threads/share-output.txt',
  },
  // deadlock: two JVM threads take two locks in opposite orders, and the
  // program prints the deadlock section of jcmd Thread.print on itself.
  {
    kind: 'java-output',
    sources: ['deadlock/Transfer.java'],
    mainClass: 'Transfer',
    file: 'deadlock/transfer-output.txt',
  },
  // file-descriptors: dup, a second open, fork, exec with close-on-exec and
  // a descriptor limit, printed as descriptor numbers and offsets.
  {
    kind: 'output',
    source: 'file-descriptors/fds.c',
    flags: C17,
    file: 'file-descriptors/fds-output.txt',
  },
  // epoll: 10 KiB in a pipe, read 1 KiB per report, level- and
  // edge-triggered, and edge-triggered with a drain loop.
  {
    kind: 'output',
    source: 'epoll/ready.c',
    flags: C17,
    file: 'epoll/ready-output.txt',
  },
  // fsync: save.c's durable replacement, traced from its first openat.
  {
    kind: 'strace',
    program: { sources: ['fsync/save.c'], flags: C17 },
    options: ['-s', '64'],
    from: 'openat(AT_FDCWD, "config.txt.tmp"',
    file: 'fsync/save-trace.txt',
  },
  // jvm-execution: the bytecode javac produces for Hot.score.
  {
    kind: 'javap',
    sources: ['jvm-execution/Hot.java'],
    className: 'Hot',
    file: 'jvm-execution/hot-javap.txt',
  },
  // go-gc: the compiler's escape-analysis decisions for escape.go.
  { kind: 'go-escape', source: 'go-gc/escape.go', file: 'go-gc/escape.txt' },
];

/** share and wake lines from scheduling/fair.c. */
function fairRecords(csv: string) {
  const shares: {
    round: number;
    nice: number[];
    cpuUs: number[];
    runUs: number;
  }[] = [];
  const wakes: { round: number; neighbour: boolean; lateNs: number }[] = [];
  for (const line of csv.trim().split('\n')) {
    const [kind, ...fields] = line.split(',');
    const n = fields.map(Number);
    if (n.some((x) => !Number.isInteger(x) || x < 0))
      throw new Error(`Invalid scheduling line ${line}`);
    if (kind === 'share')
      shares.push({
        round: n[0]!,
        nice: [n[1]!, n[2]!],
        cpuUs: [n[3]!, n[4]!],
        runUs: n[5]!,
      });
    else if (kind === 'wake')
      wakes.push({ round: n[0]!, neighbour: n[1] === 1, lateNs: n[2]! });
    else throw new Error(`Invalid scheduling line ${line}`);
  }
  return { shares, wakes };
}

/** kind,batch,ns,trips,voluntary,involuntary lines from switch.c. */
function switchRecords(csv: string) {
  const records = csv
    .trim()
    .split('\n')
    .map((line) => {
      const [kind, batch, ns, trips, voluntary, involuntary] = line.split(',');
      return {
        kind,
        batch: Number(batch),
        nsPerRoundTrip: Number(ns),
        roundTrips: Number(trips),
        voluntary: Number(voluntary),
        involuntary: Number(involuntary),
      };
    });
  if (
    records.some(
      (r) =>
        !['pipe', 'processes', 'threads'].includes(r.kind!) ||
        !(r.nsPerRoundTrip > 0) ||
        !Number.isInteger(r.voluntary) ||
        !Number.isInteger(r.involuntary),
    )
  )
    throw new Error('Invalid context-switch measurement');
  return records;
}

/** spacing,round,pages,before,after lines from page-tables/tables.c. */
function tableRecords(csv: string) {
  const records = csv
    .trim()
    .split('\n')
    .map((line) => {
      const [spacing, round, pages, before, after] = line
        .split(',')
        .map(Number);
      return {
        spacing: spacing!,
        round: round!,
        pages: pages!,
        pteKbBefore: before!,
        pteKbAfter: after!,
      };
    });
  if (
    records.some(
      (r) =>
        ![4096, 2 ** 21, 2 ** 30].includes(r.spacing) ||
        r.pages !== 512 ||
        !Number.isInteger(r.pteKbBefore) ||
        !(r.pteKbAfter >= r.pteKbBefore),
    )
  )
    throw new Error('Invalid page-table measurement');
  return records;
}

/** step,round,minor,major lines from page-faults/faults.c. */
function faultRecords(csv: string) {
  const records = csv
    .trim()
    .split('\n')
    .map((line) => {
      const [step, round, minor, major] = line.split(',');
      return {
        step: step!,
        round: Number(round),
        minor: Number(minor),
        major: Number(major),
      };
    });
  if (
    records.some(
      (r) =>
        !/^[a-z-]+$/.test(r.step) ||
        ![r.round, r.minor, r.major].every(
          (n) => Number.isInteger(n) && n >= 0,
        ),
    )
  )
    throw new Error('Invalid page-fault measurement');
  return records;
}

/** The one line of page-faults/overcommit.c. */
function overcommitRecord(csv: string) {
  const [mode, ram, twice, granted, reserved, resident] = csv.trim().split(',');
  const result = {
    mode: Number(mode),
    ramBytes: Number(ram),
    twiceRam: twice!,
    granted: Number(granted),
    reservedBytes: Number(reserved),
    residentBytes: Number(resident),
  };
  if (
    !['granted', 'refused'].includes(result.twiceRam) ||
    !(result.ramBytes > 0) ||
    !(result.residentBytes > 0)
  )
    throw new Error('Invalid overcommit measurement');
  return result;
}

/** process,mapping,rss,pss,... KiB lines from resident-memory/rss.c. */
function rssRecords(csv: string) {
  const keys = [
    'rss',
    'pss',
    'sharedClean',
    'sharedDirty',
    'privateClean',
    'privateDirty',
  ] as const;
  return csv
    .trim()
    .split('\n')
    .map((line) => {
      const [process, mapping, ...values] = line.split(',');
      const numbers = values.map(Number);
      if (
        !/^P\d$/.test(process!) ||
        !['file', 'anon'].includes(mapping!) ||
        numbers.length !== keys.length ||
        numbers.some((n) => !Number.isInteger(n) || n < 0)
      )
        throw new Error(`Invalid resident-memory line ${line}`);
      return {
        process: process!,
        mapping: mapping!,
        ...Object.fromEntries(keys.map((k, i) => [k, numbers[i]!])),
      };
    });
}

/** round,moment,memFree,memAvailable,cached KiB lines from cache.c. */
function cacheRecords(csv: string) {
  return csv
    .trim()
    .split('\n')
    .map((line) => {
      const [round, moment, free, available, cached] = line.split(',');
      const r = {
        round: Number(round),
        moment: moment!,
        memFree: Number(free),
        memAvailable: Number(available),
        cached: Number(cached),
      };
      if (
        !['before', 'read', 'dropped'].includes(r.moment) ||
        ![r.round, r.memFree, r.memAvailable, r.cached].every(
          (n) => Number.isInteger(n) && n >= 0,
        )
      )
        throw new Error(`Invalid page-cache line ${line}`);
      return r;
    });
}

/** The glibc line and step,round,KiB lines of allocators/heap.c. */
function heapRecords(csv: string) {
  const [first, ...lines] = csv.trim().split('\n');
  const [tag, glibc] = first!.split(',');
  if (tag !== 'glibc' || !glibc)
    throw new Error(`Invalid heap header ${first}`);
  const records = lines.map((line) => {
    const [step, round, kib] = line.split(',');
    const r = { step: step!, round: Number(round), residentKiB: Number(kib) };
    if (
      !/^[a-z-0-9]+$/.test(r.step) ||
      !Number.isInteger(r.round) ||
      !(r.residentKiB > 0)
    )
      throw new Error(`Invalid heap line ${line}`);
    return r;
  });
  return { glibc, records };
}

/** variant,round,trials,oversold,single lines of race-conditions/booking.c. */
function bookingRecords(csv: string) {
  return csv
    .trim()
    .split('\n')
    .map((line) => {
      const [variant, round, trials, oversold, single] = line.split(',');
      const r = {
        variant: variant!,
        round: Number(round),
        trials: Number(trials),
        oversold: Number(oversold),
        single: Number(single),
      };
      if (
        !['adjacent', 'work', 'locked'].includes(r.variant) ||
        ![r.round, r.trials, r.oversold, r.single].every(
          (n) => Number.isInteger(n) && n >= 0,
        ) ||
        r.oversold + r.single !== r.trials
      )
        throw new Error(`Invalid booking line ${line}`);
      return r;
    });
}

/** threads,round,pairs,ns,voluntary,involuntary lines of mutexes/contend.c. */
function contendRecords(csv: string) {
  return csv
    .trim()
    .split('\n')
    .map((line) => {
      const [threads, round, pairs, ns, voluntary, involuntary] = line
        .split(',')
        .map(Number);
      const r = {
        threads: threads!,
        round: round!,
        lockPairs: pairs!,
        nsPerPair: ns!,
        voluntary: voluntary!,
        involuntary: involuntary!,
      };
      if (
        ![1, 2, 4, 8].includes(r.threads) ||
        !(r.nsPerPair > 0) ||
        ![r.round, r.lockPairs, r.voluntary, r.involuntary].every(
          (n) => Number.isInteger(n) && n >= 0,
        )
      )
        throw new Error(`Invalid contention line ${line}`);
      return r;
    });
}

/** The futex row of an strace -c summary: calls and errors. */
function futexRow(summary: string) {
  const row = summary
    .split('\n')
    .map((l) => l.trim().split(/\s+/))
    .find((cols) => cols.at(-1) === 'futex');
  if (!row) return { calls: 0, errors: 0 };
  // % time, seconds, usecs/call, calls, [errors,] syscall
  const numbers = row.slice(0, -1).map(Number);
  return {
    calls: numbers[3]!,
    errors: numbers.length > 4 ? numbers[4]! : 0,
  };
}

/** round,items,capacity,emptyWakeups,consumerWaits,producerWaits lines. */
function bufferRecords(csv: string) {
  return csv
    .trim()
    .split('\n')
    .map((line) => {
      const [round, items, capacity, empty, consumer, producer] = line
        .split(',')
        .map(Number);
      const r = {
        round: round!,
        items: items!,
        capacity: capacity!,
        emptyWakeups: empty!,
        consumerWaits: consumer!,
        producerWaits: producer!,
      };
      if (
        !Object.values(r).every((n) => Number.isInteger(n) && n >= 0) ||
        r.emptyWakeups > r.consumerWaits
      )
        throw new Error(`Invalid buffer line ${line}`);
      return r;
    });
}

/** semaphore and rwlock lines of semaphores/permits.c. */
function permitRecords(csv: string) {
  const semaphore: {
    round: number;
    permits: number;
    threads: number;
    entries: number;
    maxInside: number;
  }[] = [];
  const rwlock: {
    round: number;
    kind: string;
    readsWhileWriterWaited: number;
    writerAfterReadersStopped: boolean;
  }[] = [];
  for (const line of csv.trim().split('\n')) {
    const [tag, ...f] = line.split(',');
    if (tag === 'semaphore') {
      const [round, permits, threads, entries, maxInside] = f.map(Number);
      semaphore.push({
        round: round!,
        permits: permits!,
        threads: threads!,
        entries: entries!,
        maxInside: maxInside!,
      });
    } else if (tag === 'rwlock') {
      const [round, kind, reads, after] = f;
      if (!['prefer-reader', 'prefer-writer'].includes(kind!))
        throw new Error(`Invalid rwlock kind in ${line}`);
      rwlock.push({
        round: Number(round),
        kind: kind!,
        readsWhileWriterWaited: Number(reads),
        writerAfterReadersStopped: after === '1',
      });
    } else throw new Error(`Invalid permits line ${line}`);
  }
  return { semaphore, rwlock };
}

/** The lines of io-uring/ring.c, or its "unavailable" line. */
function ringRecords(csv: string) {
  const lines = csv
    .trim()
    .split('\n')
    .map((l) => l.split(','));
  if (lines[0]?.[0] === 'unavailable')
    return { available: false, error: lines[0][1] };
  const one = (tag: string) =>
    lines
      .find((l) => l[0] === tag)!
      .slice(1)
      .map(Number);
  const [sqEntries, cqEntries] = one('setup');
  const [calls, submitted] = one('enter');
  const completions = lines
    .filter((l) => l[0] === 'completion')
    .map(([, position, userData, result]) => ({
      position: Number(position),
      userData: Number(userData),
      result: Number(result),
    }));
  const [sqFull] = one('sq-full');
  if (![sqEntries, cqEntries, calls, submitted, sqFull].every(Number.isInteger))
    throw new Error('Invalid io_uring output');
  return {
    available: true,
    sqEntries,
    cqEntries,
    calls,
    submitted,
    completions,
    sqFull,
  };
}

/** round,kind,writes,ns lines of fsync/save.c --cost. */
function saveCostRecords(csv: string) {
  return csv
    .trim()
    .split('\n')
    .map((line) => {
      const [round, kind, writes, ns] = line.split(',');
      const r = {
        round: Number(round),
        kind: kind!,
        writes: Number(writes),
        nsPerWrite: Number(ns),
      };
      if (
        !['write', 'write+fsync'].includes(r.kind) ||
        !(r.nsPerWrite > 0) ||
        !Number.isInteger(r.writes)
      )
        throw new Error(`Invalid fsync cost line ${line}`);
      return r;
    });
}

/** side,what,value lines of namespaces/ns.c, or its "unavailable" line. */
function namespaceRecords(csv: string) {
  const lines = csv
    .trim()
    .split('\n')
    .map((l) => l.split(','));
  const refused = lines.find((l) => l[0] === 'unavailable');
  if (refused) return { available: false, call: refused[1], error: refused[2] };
  if (
    lines.some((l) => !['inside', 'outside'].includes(l[0]!) || l.length !== 3)
  )
    throw new Error('Invalid namespaces output');
  return {
    available: true,
    seen: lines.map(([side, what, value]) => ({ side, what, value })),
  };
}

function throttleRecords(csv: string) {
  const lines = csv
    .trim()
    .split('\n')
    .map((l) => l.split(','));
  const refused = lines.find((l) => l[0] === 'unavailable');
  if (refused) return { available: false, step: refused[1], error: refused[2] };
  if (lines.some((l) => l[0] !== 'case' || l.length !== 11))
    throw new Error('Invalid throttle output');
  return {
    available: true,
    records: lines.map((l) => {
      const n = l.slice(2).map(Number);
      return {
        name: l[1]!,
        threads: n[0]!,
        quotaMs: n[1]! < 0 ? null : n[1]!,
        periodMs: n[2]!,
        workMs: n[3]!,
        round: n[4]!,
        wallUs: n[5]!,
        periods: n[6]!,
        throttled: n[7]!,
        throttledUs: n[8]!,
      };
    }),
  };
}

function oomRecords(csv: string) {
  const lines = csv
    .trim()
    .split('\n')
    .map((l) => l.split(','));
  const refused = lines.find((l) => l[0] === 'unavailable');
  if (refused) return { available: false, step: refused[1], error: refused[2] };
  if (lines.some((l) => !['cache', 'anon'].includes(l[0]!) || l.length !== 3))
    throw new Error('Invalid oom output');
  const of = (name: string) =>
    Object.fromEntries(
      lines
        .filter((l) => l[0] === name)
        .map(([, what, value]) => [what!, Number(value)]),
    );
  return {
    available: true,
    touched: lines
      .filter((l) => l[0] === 'anon' && l[1] === 'touched mib')
      .map((l) => Number(l[2])),
    cache: of('cache'),
    anon: of('anon'),
  };
}

function stopRecords(csv: string) {
  const lines = csv
    .trim()
    .split('\n')
    .map((l) => l.split(','));
  if (lines.some((l) => l.length !== 3)) throw new Error('Invalid stop output');
  return {
    unavailable: lines.filter((l) => l[1] === 'unavailable').map((l) => l[0]!),
    seen: lines.map(([name, what, value]) => ({ name, what, value })),
  };
}

function useRecords(csv: string) {
  const lines = csv
    .trim()
    .split('\n')
    .map((l) => l.split(','));
  const cpus = Number(lines.find((l) => l[0] === 'cpus')?.[1]);
  const phases = lines.filter((l) => l[0] === 'phase');
  if (!(cpus > 0) || phases.length === 0 || phases.some((l) => l.length !== 5))
    throw new Error('Invalid use output');
  return {
    cpus,
    phases: phases.map((l) => ({
      busyThreads: Number(l[1]),
      utilizationPct: Number(l[2]),
      runnable: Number(l[3]) / 100,
      pressurePct: Number(l[4]) < 0 ? null : Number(l[4]),
    })),
  };
}

function stuckRecords(csv: string) {
  const lines = csv
    .trim()
    .split('\n')
    .map((l) => l.split(','));
  if (lines.some((l) => l.length !== 3))
    throw new Error('Invalid stuck output');
  const cases = [...new Set(lines.map((l) => l[0]!))];
  return {
    cases: cases.map((name) => {
      const of = (what: string) =>
        lines.find((l) => l[0] === name && l[1] === what)?.[2] ?? '';
      return {
        name,
        state: of('state'),
        cpuTicks: Number(of('cpu ticks in 200 ms')),
        wchan: of('wchan'),
        syscall: of('syscall'),
      };
    }),
  };
}

/** Folds a V8 .cpuprofile into stacks of this lesson's own frames, root
 * first, joined by ";", with V8's own entries such as (idle) and (garbage
 * collector) kept and Node's internal frames dropped. */
function foldProfile(files: Record<string, string>, script: string) {
  const name = Object.keys(files).find((f) => f.endsWith('.cpuprofile'));
  if (!name) throw new Error('No .cpuprofile was written');
  const profile = JSON.parse(files[name]!) as {
    nodes: {
      id: number;
      callFrame: { functionName: string; url: string };
      children?: number[];
    }[];
    samples: number[];
  };
  const byId = new Map(profile.nodes.map((n) => [n.id, n]));
  const parent = new Map<number, number>();
  for (const n of profile.nodes)
    for (const child of n.children ?? []) parent.set(child, n.id);
  const counts = new Map<string, number>();
  for (const sample of profile.samples) {
    const frames: string[] = [];
    for (
      let id: number | undefined = sample;
      id !== undefined;
      id = parent.get(id)
    ) {
      const { functionName, url } = byId.get(id)!.callFrame;
      if (functionName === '(root)') continue;
      if (url.endsWith(script)) frames.push(functionName || '(module)');
      else if (functionName.startsWith('(')) frames.push(functionName);
    }
    const stack = frames.reverse().join(';') || '(node internals)';
    counts.set(stack, (counts.get(stack) ?? 0) + 1);
  }
  return {
    samples: profile.samples.length,
    folded: [...counts]
      .map(([stack, count]) => ({ stack, count }))
      .sort((a, b) => b.count - a.count || a.stack.localeCompare(b.stack)),
  };
}

function modelRecords(stdout: string) {
  const lines = stdout
    .trim()
    .split('\n')
    .map((l) => l.split(','));
  if (lines.some((l) => l.length !== 3))
    throw new Error('Invalid models output');
  const models = [...new Set(lines.map((l) => l[0]!))];
  return {
    models: models.map((model) => ({
      model,
      finishes: lines.filter((l) => l[0] === model).map((l) => Number(l[2])),
    })),
  };
}

function gcRecords(stdout: string) {
  const lines = stdout.trim().split('\n');
  const output = lines.filter((l) => !l.startsWith('[')).join('\n');
  const collections = lines
    .map((l) =>
      /\d+ ms: (Scavenge|Mark-Compact|Mark-Sweep)\S* ([\d.]+) \(([\d.]+)\) -> ([\d.]+) \(([\d.]+)\) MB, (?:pooled: [\d.]+ MB, )?([\d.]+) \/ [\d.]+ ms(?: +\(\+ ([\d.]+) ms in (\d+) steps)?/.exec(
        l,
      ),
    )
    .filter((m) => m !== null)
    .map((m) => ({
      kind: m[1]!,
      beforeMb: Number(m[2]),
      afterMb: Number(m[4]),
      pauseMs: Number(m[6]),
      ...(m[7]
        ? { incrementalMs: Number(m[7]), incrementalSteps: Number(m[8]) }
        : {}),
    }));
  if (!collections.length) throw new Error('No collections in the GC trace');
  return { output, collections };
}

/** loop.mjs's report. The orders Node documents as fixed are asserted here,
 * so every gate run checks them against the real Node it runs on. */
function loopRecords(stdout: string) {
  const lines = stdout
    .trim()
    .split('\n')
    .map((l) => l.split(','));
  const of = (name: string, what: string) =>
    lines.find((l) => l[0] === name && l[1] === what)?.[2] ?? '';
  const fixed: Record<string, string> = {
    'in-io': 'immediate timeout',
    nested: 'A C B',
    timers: '1ms 5ms 10ms',
  };
  for (const [name, expected] of Object.entries(fixed))
    if (of(name, 'order') !== expected)
      throw new Error(
        `Node ran ${name} as "${of(name, 'order')}", not "${expected}"`,
      );
  return {
    orders: fixed,
    mainRace: {
      timeoutFirst: Number(of('main-race', 'timeout first')),
      immediateFirst: Number(of('main-race', 'immediate first')),
    },
    pool: [4, 8].map((size) => ({
      size,
      finishes: of(`pool-${size}`, 'finishes').split(' ').map(Number),
    })),
  };
}

function blockingRecords(stdout: string) {
  const lines = stdout.trim().split('\n');
  const phases: {
    phase: string;
    p50Ms: number;
    p99Ms: number;
    maxMs: number;
    gc: { isolate: string; kind: string; pauseMs: number }[];
  }[] = [];
  let current: (typeof phases)[number] | null = null;
  for (const line of lines) {
    const start = /^start,(\w+)$/.exec(line);
    const done = /^(\w+),([\d.]+),([\d.]+),([\d.]+)$/.exec(line);
    const gc =
      /^\[\d+:(0x[0-9a-f]+)\]\s+\d+ ms: (Scavenge|Mark-Compact|Mark-Sweep)\S* .*?MB, (?:pooled: [\d.]+ MB, )?([\d.]+) \//.exec(
        line,
      );
    if (start) {
      current = { phase: start[1]!, p50Ms: 0, p99Ms: 0, maxMs: 0, gc: [] };
      phases.push(current);
    } else if (done && current && done[1] === current.phase) {
      current.p50Ms = Number(done[2]);
      current.p99Ms = Number(done[3]);
      current.maxMs = Number(done[4]);
    } else if (gc && current)
      current.gc.push({
        isolate: gc[1]!,
        kind: gc[2]!,
        pauseMs: Number(gc[3]),
      });
  }
  if (phases.map((p) => p.phase).join() !== 'idle,inline,worker')
    throw new Error('Invalid blocking output');
  // The main thread's isolate is the one collecting during the inline phase.
  const counts = new Map<string, number>();
  for (const g of phases[1]!.gc)
    counts.set(g.isolate, (counts.get(g.isolate) ?? 0) + 1);
  const main = [...counts].sort((a, b) => b[1] - a[1])[0]?.[0];
  return {
    phases: phases.map((p) => ({
      phase: p.phase,
      p50Ms: p.p50Ms,
      p99Ms: p.p99Ms,
      maxMs: p.maxMs,
      mainCollections: p.gc.filter((g) => g.isolate === main).length,
      workerCollections: p.gc.filter((g) => g.isolate !== main).length,
      longestMainPauseMs: Math.max(
        0,
        ...p.gc.filter((g) => g.isolate === main).map((g) => g.pauseMs),
      ),
    })),
  };
}

/** Hot.java's batches, and the JIT's compile events for Hot.score. */
function hotRecords(stdout: string) {
  const batches = [...stdout.matchAll(/batch,(\d+),(\d+)/g)].map((m) => ({
    batch: Number(m[1]),
    nsPerCall: Number(m[2]),
  }));
  const compiles = stdout
    .split('\n')
    .map((l) =>
      /^\s*(\d+)\s+\d+\s+([%sbn!]*)\s*(\d)\s+Hot::score \(\d+ bytes\)(.*)$/.exec(
        l,
      ),
    )
    .filter((m) => m !== null)
    .map((m) => ({
      ms: Number(m[1]),
      tier: Number(m[3]),
      osr: m[2]!.includes('%'),
      madeNotEntrant: m[4]!.includes('made not entrant'),
    }));
  if (!batches.length) throw new Error('Invalid Hot output');
  return { batches, compiles };
}

/** Work.java's run under a collector: request latency and the GC lines. */
function workRecords(stdout: string) {
  const lines = stdout.trim().split('\n');
  const requests = Number(/requests,(\d+)/.exec(stdout)?.[1]);
  const latency = /latency,(\d+),(\d+),(\d+)/.exec(stdout);
  if (!requests || !latency) throw new Error('Invalid Work output');
  return {
    requests,
    latencyUs: {
      p50: Number(latency[1]),
      p99: Number(latency[2]),
      max: Number(latency[3]),
    },
    gc: lines.filter((l) => /\]\[gc[\],\s]/.test(l)),
  };
}

/** Threads.java's timings, and the thread dump jcmd wrote, by container. */
function threadsRecords({
  stdout,
  files,
}: {
  stdout: string;
  files: Record<string, string>;
}) {
  const of = (name: string, what: string) =>
    stdout
      .split('\n')
      .find((l) => l.startsWith(`${name},${what},`))
      ?.split(',')[2];
  const ms = (name: string, what: string) => Number(of(name, what));
  if (!files['threads.json']) throw new Error('jcmd wrote no thread dump');
  const dump = JSON.parse(files['threads.json']) as {
    threadDump: {
      runtimeVersion: string;
      threadContainers: {
        container: string;
        threads: { stack: string[] }[];
      }[];
    };
  };
  return {
    sleepersMs: {
      platform100: ms('sleepers', 'platform 100'),
      virtual: ms('sleepers', 'virtual'),
    },
    pinningMs: {
      synchronized: ms('pinning', 'synchronized'),
      reentrantLock: ms('pinning', 'ReentrantLock'),
    },
    jcmdExit: ms('dump', 'jcmd exit'),
    dump: dump.threadDump.threadContainers.map((c) => ({
      container: c.container.replace(/@[0-9a-f]+$/, ''),
      threads: c.threads.length,
      topFrame: c.threads[0]?.stack[0]?.replace(/^java\.base\//, '') ?? null,
    })),
  };
}

/** sched.go's "<case>,<what>,<value>" lines as numbers. */
function schedRecords(stdout: string) {
  const lines = stdout
    .trim()
    .split('\n')
    .map((l) => l.split(','));
  const of = (name: string, what: string) => {
    const v = lines.find((l) => l[0] === name && l[1] === what)?.[2];
    if (v === undefined) throw new Error(`sched.go printed no ${name} ${what}`);
    return Number(v);
  };
  return {
    oneWorkMs: of('single', 'one work ms'),
    eightWorksMs: [1, 2, 4].map((procs) => ({
      procs,
      ms: of('cpu', String(procs)),
    })),
    handoff: {
      workDoneMs: of('handoff', 'work done ms'),
      callDoneMs: of('handoff', 'system call done ms'),
      threads: of('handoff', 'os threads during the call'),
    },
  };
}

// go-gc: one line per GC cycle from GODEBUG=gctrace=1, on standard error:
// "gc N @Ts P%: ... A->B->C MB, G MB goal, S MB stacks, L MB globals, K P".
function gctraceRecords({
  stdout,
  stderr,
}: {
  stdout: string;
  stderr: string;
}) {
  const cycles = stderr
    .split('\n')
    .filter((line) => line.startsWith('gc '))
    .map((line) => {
      const m =
        /^gc (\d+) @[\d.]+s \d+%: .* (\d+)->(\d+)->(\d+) MB, (\d+) MB goal, (\d+) MB stacks, (\d+) MB globals, (\d+) P/.exec(
          line,
        );
      if (!m) throw new Error(`unexpected gctrace line: ${line}`);
      const [, n, start, end, live, goal, stacks, globals, procs] =
        m.map(Number);
      return { n, start, end, live, goal, stacks, globals, procs };
    });
  const reported = /^cycles,(\d+)$/m.exec(stdout);
  if (!reported || !cycles.length)
    throw new Error('alloc.go printed no cycles');
  // alloc.go lets its last cycle finish, so every counted cycle has its line.
  if (cycles.length !== Number(reported[1]))
    throw new Error(
      `alloc.go counted ${reported[1]} cycles but traced ${cycles.length}`,
    );
  return { reportedCycles: Number(reported[1]), cycles };
}

// go-concurrency: the race detector's reports on standard error, with file
// paths reduced to file:line, and each version's final count.
function raceRecords({
  stdout,
  stderr,
  status,
}: {
  stdout: string;
  stderr: string;
  status: number;
}) {
  const races = stderr
    .split('==================')
    .filter((block) => block.includes('WARNING: DATA RACE'))
    .map((block) => ({
      accesses: [
        ...block.matchAll(
          /^(Read|Write|Previous read|Previous write) at \S+ by goroutine (\d+):\n\s+(\S+)\n\s+\S*?([\w.]+\.go:\d+)/gm,
        ),
      ].map((m) => ({
        kind: m[1]!,
        goroutine: Number(m[2]),
        function: m[3]!,
        at: m[4]!,
      })),
    }));
  const found = /^Found (\d+) data race/m.exec(stderr);
  const counts = Object.fromEntries(
    [...stdout.matchAll(/^(\w+),(\d+)$/gm)].map((m) => [m[1]!, Number(m[2])]),
  );
  if (!found || !races.length) throw new Error('race.go reported no race');
  return { status, found: Number(found[1]), races, counts };
}

// choosing-a-runtime: the eight requests' finish times as goroutines.
function workGoRecords(stdout: string) {
  const finishes = [...stdout.matchAll(/^finish,(\d+)$/gm)].map((m) =>
    Number(m[1]),
  );
  const steps = /^steps,(\d+)$/m.exec(stdout);
  if (finishes.length !== 8 || !steps)
    throw new Error('work.go printed no finish times');
  return { steps: Number(steps[1]), finishes };
}

export const MEASUREMENTS: Measurement[] = [
  // system-calls: serve's whole run, with strace's own summary of it.
  {
    kind: 'strace',
    program: SERVE,
    files: REQUEST,
    args: { quick: ['request.txt'], full: ['request.txt'] },
    options: ['-C', '-s', '64'],
    file: 'system-calls/serve-strace.json',
    parse: ({ trace, summary, stdout }) => {
      if (stdout !== 'serve: ok, 11 bytes\n')
        throw new Error(`serve printed ${stdout}`);
      return {
        request: REQUEST['request.txt'],
        stdout,
        // Process IDs become P1; the runner already replaced the folder.
        trace: normalizeTrace(trace, '\0').trimEnd().split('\n'),
        summary: summary.trimEnd().split('\n'),
      };
    },
  },
  // system-calls: getpid against clock_gettime, alternated, then the same
  // program under strace, which stops it at every system call.
  {
    source: 'system-calls/cost.c',
    flags: C17,
    args: { quick: ['1000', '1'], full: ['1000000', '15'] },
    file: 'system-calls/cost.json',
    parse: (csv) => ({ records: costRecords(csv) }),
  },
  {
    kind: 'strace',
    program: { sources: ['system-calls/cost.c'], flags: C17 },
    options: ['-e', 'trace=getpid'],
    args: { quick: ['100', '1'], full: ['10000', '15'] },
    file: 'system-calls/cost-traced.json',
    parse: ({ stdout }) => ({
      traced: 'strace -f -e trace=getpid',
      records: costRecords(stdout),
    }),
  },
  // scheduling: two busy processes at nice 0/0 and 0/5 on one CPU, and a
  // process that sleeps 10 ms at a time, without and with a busy neighbour.
  {
    source: 'scheduling/fair.c',
    flags: C17,
    args: { quick: ['100', '10', '1'], full: ['2000', '100', '5'] },
    file: 'scheduling/fair.json',
    parse: (csv) => fairRecords(csv),
  },
  // context-switches: a byte passed back and forth through two pipes by two
  // processes and by two threads on one CPU, and the same pipe work done by
  // one process without switching, in rotating order.
  {
    source: 'context-switches/switch.c',
    flags: [...C17, '-pthread'],
    args: { quick: ['1000', '2'], full: ['100000', '15'] },
    file: 'context-switches/switch.json',
    parse: (csv) => ({ records: switchRecords(csv) }),
  },
  // page-tables: the page-table memory (VmPTE) that writing 512 pages 4 KiB,
  // 2 MiB and 1 GiB apart adds, in rotating order. It reads, never times.
  {
    source: 'page-tables/tables.c',
    flags: C17,
    args: { quick: ['1'], full: ['5'] },
    file: 'page-tables/tables.json',
    parse: (csv) => ({ records: tableRecords(csv) }),
  },
  // page-faults: faults.c counts its own minor and major faults with
  // getrusage for the model's steps; overcommit.c reserves more than the RAM
  // without touching it. Both read counters and time nothing.
  {
    source: 'page-faults/faults.c',
    flags: C17,
    args: { quick: ['1'], full: ['3'] },
    file: 'page-faults/faults.json',
    parse: (csv) => ({ records: faultRecords(csv) }),
  },
  {
    source: 'page-faults/overcommit.c',
    flags: C17,
    args: { quick: [], full: [] },
    file: 'page-faults/overcommit.json',
    parse: (csv) => ({ result: overcommitRecord(csv) }),
  },
  // resident-memory: rss.c reads RSS and PSS of a shared file mapping and a
  // shared, partly copied anonymous mapping from four processes' smaps;
  // cache.c reads /proc/meminfo around reading and dropping a 64 MiB file.
  {
    source: 'resident-memory/rss.c',
    flags: C17,
    args: { quick: [], full: [] },
    file: 'resident-memory/rss.json',
    parse: (csv) => ({ records: rssRecords(csv) }),
  },
  {
    source: 'resident-memory/cache.c',
    flags: C17,
    args: { quick: ['1'], full: ['5'] },
    file: 'resident-memory/cache.json',
    parse: (csv) => ({ records: cacheRecords(csv) }),
  },
  // allocators: heap.c reads its resident size around glibc malloc and free
  // of many small blocks and one large one. It reads counters and times
  // nothing; the C library's version is part of the result.
  {
    source: 'allocators/heap.c',
    flags: C17,
    args: { quick: ['1'], full: ['5'] },
    file: 'allocators/heap.json',
    parse: (csv) => heapRecords(csv),
  },
  // race-conditions: two threads pinned to two CPUs book one seat with
  // check-then-act, with no work, some work or a mutex between check and
  // act, in rotating blocks. It counts outcomes and times nothing.
  {
    source: 'race-conditions/booking.c',
    flags: [...C17, '-pthread'],
    args: { quick: ['1000', '1'], full: ['20000', '5'] },
    file: 'race-conditions/booking.json',
    parse: (csv) => ({ records: bookingRecords(csv) }),
  },
  // mutexes: 1, 2, 4 and 8 threads, started together, take one mutex around
  // a counter; rotated each round. Then the futex calls strace counts for one
  // thread and for four, which strace slows down.
  {
    source: 'mutexes/contend.c',
    flags: [...C17, '-pthread'],
    args: { quick: ['1000', '1'], full: ['200000', '15'] },
    file: 'mutexes/contend.json',
    parse: (csv) => ({ records: contendRecords(csv) }),
  },
  ...[1, 4].map((threads): Measurement => ({
    kind: 'strace',
    program: { sources: ['mutexes/contend.c'], flags: [...C17, '-pthread'] },
    options: ['-c', '-e', 'trace=futex'],
    args: {
      quick: ['1000', '1', String(threads)],
      full: ['20000', '1', String(threads)],
    },
    file: `mutexes/futex-${threads}.json`,
    parse: ({ summary, stdout }) => ({
      threads,
      traced: 'strace -f -c -e trace=futex',
      run: contendRecords(stdout),
      futex: futexRow(summary),
      summary: summary.trimEnd().split('\n'),
    }),
  })),
  // condition-variables: one producer and three consumers share a bounded
  // queue of four; consumers count wakeups that found the queue empty.
  {
    source: 'condition-variables/buffer.c',
    flags: [...C17, '-pthread'],
    args: { quick: ['1000', '1'], full: ['200000', '5'] },
    file: 'condition-variables/buffer.json',
    parse: (csv) => ({ records: bufferRecords(csv) }),
  },
  // semaphores: six threads share a semaphore of two permits; three readers
  // keep a reader-writer lock busy while one writer asks for it, under
  // glibc's default (prefer readers) and prefer-writer kinds.
  {
    source: 'semaphores/permits.c',
    flags: [...C17, '-pthread'],
    args: { quick: ['1'], full: ['5'] },
    file: 'semaphores/permits.json',
    parse: (csv) => permitRecords(csv),
  },
  // io-uring: one io_uring_enter submits four reads and a no-op; the order
  // of completions is whatever this kernel produced.
  {
    source: 'io-uring/ring.c',
    flags: C17,
    args: { quick: [], full: [] },
    file: 'io-uring/ring.json',
    parse: (csv) => ringRecords(csv),
  },
  // fsync: 4 KiB writes with and without fsync after each, alternating.
  {
    source: 'fsync/save.c',
    flags: C17,
    args: { quick: ['--cost', '5', '1'], full: ['--cost', '200', '15'] },
    file: 'fsync/cost.json',
    parse: (csv) => ({ records: saveCostRecords(csv) }),
  },
  // namespaces: a user namespace (no root needed) with PID, UTS, mount and
  // network namespaces; what the first process inside sees, and outside.
  {
    source: 'namespaces/ns.c',
    flags: C17,
    args: { quick: [], full: [] },
    file: 'namespaces/ns.json',
    parse: (csv) => namespaceRecords(csv),
  },
  // cgroups-cpu: CPU-bound threads under cgroup v1 CFS quotas, with the
  // change in cpu.stat; needs root to make a cgroup, else "unavailable".
  {
    source: 'cgroups-cpu/throttle.c',
    flags: [...C17, '-pthread'],
    args: { quick: ['1'], full: ['5'] },
    file: 'cgroups-cpu/throttle.json',
    parse: (csv) => throttleRecords(csv),
  },
  // memory-limits: page cache and anonymous memory under a 64 MiB cgroup v1
  // memory limit; needs root to make a cgroup, else "unavailable".
  {
    source: 'memory-limits/oom.c',
    flags: C17,
    args: { quick: [], full: [] },
    file: 'memory-limits/oom.json',
    parse: (csv) => oomRecords(csv),
  },
  // signals: SIGTERM to an ordinary process and to a PID namespace's first
  // process with and without a handler (user namespace, no root), and
  // writes to a pipe with no reader.
  {
    source: 'signals/stop.c',
    flags: C17,
    args: { quick: [], full: [] },
    file: 'signals/stop.json',
    parse: (csv) => stopRecords(csv),
  },
  // use-method: CPU utilization, run queue and CPU pressure at idle, with
  // half as many spinning threads as CPUs, and with twice as many.
  {
    source: 'use-method/use.c',
    flags: [...C17, '-pthread'],
    args: { quick: ['100'], full: ['2000'] },
    file: 'use-method/use.json',
    parse: (csv) => useRecords(csv),
  },
  // stuck-processes: five processes stuck in different ways, read from
  // /proc: state, CPU over 200 ms, wchan and the blocked system call.
  {
    source: 'stuck-processes/stuck.c',
    flags: [...C17, '-pthread'],
    args: { quick: [], full: [] },
    file: 'stuck-processes/stuck.json',
    parse: (csv) => stuckRecords(csv),
  },
  // flame-graphs: work.mjs profiled by V8's sampling profiler every 0.5 ms,
  // with its optimizing tiers as usual and with only the interpreter.
  ...[
    { label: 'default', options: [] as string[] },
    {
      label: 'interpreted',
      options: ['--no-opt', '--no-sparkplug', '--no-maglev'],
    },
  ].map(({ label, options }): Measurement => ({
    kind: 'node',
    source: 'flame-graphs/work.mjs',
    options: ['--cpu-prof', '--cpu-prof-interval', '500', ...options],
    args: { quick: ['200', '100'], full: ['1500', '500'] },
    file: `flame-graphs/profile-${label}.json`,
    parse: ({ stdout, files }) => ({
      output: stdout.trim(),
      ...foldProfile(files, 'work.mjs'),
    }),
  })),
  // concurrency-models: eight requests (CPU, then a wait) on one event loop
  // with timer waits, with blocking waits, and on four worker threads.
  {
    kind: 'node',
    source: 'concurrency-models/models.mjs',
    options: [],
    args: { quick: ['1', '5'], full: ['5', '50'] },
    file: 'concurrency-models/models.json',
    parse: ({ stdout }) => modelRecords(stdout),
  },
  // gc-designs: many short-lived allocations and a few kept, under
  // --trace-gc: young-generation scavenges and whole-heap mark-compacts.
  {
    kind: 'node',
    source: 'gc-designs/gc.mjs',
    options: ['--trace-gc'],
    args: { quick: ['200000'], full: ['2000000'] },
    file: 'gc-designs/gc.json',
    parse: ({ stdout }) => gcRecords(stdout),
  },
  // event-loop: callback orders Node documents as fixed (asserted on every
  // run), the main-module timeout/immediate race in fresh processes, and
  // eight pbkdf2 hashes with thread pools of 4 and 8.
  {
    kind: 'node',
    source: 'event-loop/loop.mjs',
    options: [],
    args: { quick: ['3', '20000'], full: ['50', '400000'] },
    file: 'event-loop/loop.json',
    parse: ({ stdout }) => loopRecords(stdout),
  },
  // blocking-the-loop: event-loop delay idle, with 30 ms of work every
  // 100 ms on the main thread, and with it on a worker, under --trace-gc.
  {
    kind: 'node',
    source: 'blocking-the-loop/blocking.mjs',
    options: ['--trace-gc'],
    args: { quick: ['0.3', '5'], full: ['2', '30'] },
    file: 'blocking-the-loop/blocking.json',
    parse: ({ stdout }) => blockingRecords(stdout),
  },
  // jvm-execution: Hot.score called in batches, with the JIT logging its
  // compilations, and in the interpreter only.
  ...[
    { label: 'jit', options: ['-XX:+PrintCompilation'] },
    { label: 'interpreted', options: ['-Xint'] },
  ].map(({ label, options }): Measurement => ({
    kind: 'java',
    sources: ['jvm-execution/Hot.java'],
    mainClass: 'Hot',
    options,
    args: { quick: ['3', '100'], full: ['40', '1000'] },
    file: `jvm-execution/hot-${label}.json`,
    parse: ({ stdout }) => hotRecords(stdout),
  })),
  // jvm-g1: the work service's request handling for six seconds in a
  // 64 MB heap under G1, with one log line per collection.
  {
    kind: 'java',
    sources: ['jvm-g1/Work.java'],
    mainClass: 'Work',
    options: ['-Xmx64m', '-Xlog:gc'],
    args: { quick: ['1'], full: ['6'] },
    file: 'jvm-g1/work-g1.json',
    parse: ({ stdout }) => workRecords(stdout),
  },
  // jvm-zgc: the same work service run, under generational ZGC, with its
  // phase log.
  {
    kind: 'java',
    sources: ['jvm-g1/Work.java'],
    mainClass: 'Work',
    options: [
      '-Xmx64m',
      '-XX:+UseZGC',
      '-XX:+ZGenerational',
      '-Xlog:gc,gc+phases',
    ],
    args: { quick: ['1'], full: ['6'] },
    file: 'jvm-zgc/work-zgc.json',
    parse: ({ stdout }) => workRecords(stdout),
  },
  // jvm-threads: sleeping tasks on platform and virtual threads, pinning
  // on two carriers, and a jcmd thread dump of the JVM itself.
  {
    kind: 'java',
    sources: ['jvm-threads/Threads.java'],
    mainClass: 'Threads',
    options: ['-Djdk.virtualThreadScheduler.parallelism=2'],
    file: 'jvm-threads/threads.json',
    parse: (recording) => threadsRecords(recording),
  },
  // go-scheduler: fixed CPU work on 1, 2 and 4 Ps, and a blocking system
  // call handing off the only P.
  {
    kind: 'go',
    source: 'go-scheduler/sched.go',
    file: 'go-scheduler/sched.json',
    parse: ({ stdout }) => schedRecords(stdout),
  },
  // go-gc: the same allocation under GOGC=100, GOGC=200, and GOGC=off with
  // a 40 MiB memory limit, one gctrace line per cycle.
  ...(
    [
      ['gogc100', { GOGC: '100' }],
      ['gogc200', { GOGC: '200' }],
      ['limit40', { GOGC: 'off', GOMEMLIMIT: '40MiB' }],
    ] as const
  ).map(([name, settings]): Measurement => ({
    kind: 'go',
    source: 'go-gc/alloc.go',
    runEnv: { ...settings, GODEBUG: 'gctrace=1' },
    file: `go-gc/${name}.json`,
    parse: gctraceRecords,
  })),
  // go-concurrency: a counter updated three ways, built with -race; the
  // race detector exits with 66 when it reports a race.
  {
    kind: 'go',
    source: 'go-concurrency/race.go',
    buildFlags: ['-race'],
    statuses: [66],
    file: 'go-concurrency/race.json',
    parse: raceRecords,
  },
  // choosing-a-runtime: the concurrency-models load as goroutines on 4 Ps.
  {
    kind: 'go',
    source: 'choosing-a-runtime/work.go',
    file: 'choosing-a-runtime/work-go.json',
    parse: ({ stdout }) => workGoRecords(stdout),
  },
];

export const REGISTRY: Registry = {
  root: resolve(directory, '..'),
  toolchainFile: join(directory, 'toolchain.json'),
  checks: CHECKS,
  artifacts: ARTIFACTS,
  measurements: MEASUREMENTS,
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main(REGISTRY);
