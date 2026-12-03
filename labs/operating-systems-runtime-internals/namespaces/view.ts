// What a process sees through its namespaces.
//
// Assumptions, from namespaces(7) and pid_namespaces(7): PID namespaces nest;
// a process is a member of one PID namespace and is visible, with a PID of
// that namespace's own numbering, in it and in every ancestor namespace, but
// not in descendants' siblings or anywhere above its view. Each namespace
// numbers the processes visible in it from 1, in the order they were
// created, so the first process created in a new namespace is its PID 1.
// The UTS namespace decides the hostname a process sees and the network
// namespace its interfaces. User, mount, IPC and cgroup namespaces, and PID
// reuse, are left out.

export interface World {
  /** Each PID namespace and its parent; the root namespace's parent is null. */
  pidNamespaces: Record<string, string | null>;
  hostnames: Record<string, string>;
  networks: Record<string, string[]>;
  /** Processes in the order they were created. */
  processes: { name: string; pid: string; uts: string; net: string }[];
}

export interface View {
  /** The processes the viewer can see, as its namespace numbers them. */
  processes: { name: string; pid: number }[];
  hostname: string;
  interfaces: string[];
}

function ancestors(world: World, ns: string): string[] {
  const chain: string[] = [];
  let at: string | null = ns;
  while (at !== null) {
    if (!(at in world.pidNamespaces))
      throw new RangeError(`No PID namespace ${at}`);
    if (chain.includes(at))
      throw new RangeError(`PID namespaces loop at ${at}`);
    chain.push(at);
    at = world.pidNamespaces[at]!;
  }
  return chain;
}

export function view(world: World, viewer: string): View {
  const names = new Set<string>();
  for (const p of world.processes) {
    if (names.has(p.name)) throw new RangeError(`Process ${p.name} repeats`);
    names.add(p.name);
    if (!(p.uts in world.hostnames))
      throw new RangeError(`No UTS namespace ${p.uts}`);
    if (!(p.net in world.networks))
      throw new RangeError(`No network namespace ${p.net}`);
    ancestors(world, p.pid);
  }
  const me = world.processes.find((p) => p.name === viewer);
  if (!me) throw new RangeError(`No process ${viewer}`);
  // Number every process in every namespace that can see it.
  const counters = new Map<string, number>();
  const numbers = new Map<string, Map<string, number>>();
  for (const p of world.processes)
    for (const ns of ancestors(world, p.pid)) {
      const n = (counters.get(ns) ?? 0) + 1;
      counters.set(ns, n);
      if (!numbers.has(ns)) numbers.set(ns, new Map());
      numbers.get(ns)!.set(p.name, n);
    }
  const mine = numbers.get(me.pid)!;
  return {
    processes: [...mine]
      .map(([name, pid]) => ({ name, pid }))
      .sort((a, b) => a.pid - b.pid),
    hostname: world.hostnames[me.uts]!,
    interfaces: [...world.networks[me.net]!],
  };
}

/** A host running a shell and a container whose entrypoint forked a worker. */
export const EXAMPLE: World = {
  pidNamespaces: { host: null, box: 'host' },
  hostnames: { host: 'build-01', box: 'web' },
  networks: { host: ['lo', 'eth0', 'docker0'], box: ['lo', 'eth0'] },
  processes: [
    { name: 'init', pid: 'host', uts: 'host', net: 'host' },
    { name: 'shell', pid: 'host', uts: 'host', net: 'host' },
    { name: 'entrypoint', pid: 'box', uts: 'box', net: 'box' },
    { name: 'worker', pid: 'box', uts: 'box', net: 'box' },
  ],
};

export function viewExample(): string {
  const show = (who: string) => {
    const v = view(EXAMPLE, who);
    return `${who} sees ${v.processes.map((p) => `${p.name}=${p.pid}`).join(' ')}; hostname ${v.hostname}; interfaces ${v.interfaces.join(' ')}`;
  };
  return [show('shell'), show('worker')].join('\n');
}
