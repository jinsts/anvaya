# Independent practice

Implement `solve(world, viewer)` in `starter.ts` before opening `view.ts`.
`world` describes PID namespaces (each with its parent, `null` for the root),
the hostname of each UTS namespace, the interfaces of each network namespace,
and the processes in the order they were created, each with its PID, UTS and
network namespace.

Return what process `viewer` sees: the processes in its own PID namespace and
in namespaces nested under it, numbered as its namespace numbers them (each
namespace numbers the processes it can see from 1, in creation order), sorted
by PID; and the hostname and interfaces of its UTS and network namespaces.
Throw a `RangeError` for an unknown viewer or namespace, a repeated process
name, or PID namespaces whose parents form a loop.

Run `pnpm lab operating-systems-runtime-internals/namespaces`. The attempt
throws until you implement it; the ordinary quality gate checks the reference
against the same contracts. Before opening the reference, explain why a
container's first process has two PIDs.

## Recorded evidence

`ns.c` makes a user namespace without root, maps its user ID to root inside
it, adds PID, UTS, mount and network namespaces, and forks the first process
of the new PID namespace, which reports its PID, parent PID, user ID,
hostname after setting one, the processes in a freshly mounted `/proc` and its
network interfaces; the original process reports what it still sees. It
prints relations, not the machine's numbers, or one `unavailable` line if the
kernel or its security policy refuses an unprivileged user namespace. The
shared native runner (`../native/registry.ts`) records `ns.json` with its
date, compiler, kernel, CPU and command.

`docker-view.sh` is owner-run: it starts a throwaway Alpine container without
network or capabilities and records what it sees inside and the container's
PID on the host. It refuses with a message when Docker or its daemon is
missing, which `view.test.ts` checks; the lesson shows none of its output.
