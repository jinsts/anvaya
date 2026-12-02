# Independent practice

Implement `solve(process, sent)` in `starter.ts` before opening `signals.ts`.
`process` says whether it is the first process ("init") of its PID namespace
and gives a disposition for some signals: `default`, `ignore`, `handle`, or
`exit` (a handler that cleans up and exits with code 0). `sent` lists signals
in order, each from the process's own PID namespace (`inside`) or an
`ancestor`.

Return what the process does with each signal until it ends: `dropped` (an
init without a handler for it), `ignored`, `handled`, `exited` or `killed`;
and the status a shell would report (the exit code, or 128 + the signal's
number), or `null` if it is still running. Default actions: SIGQUIT
terminates with a core dump, SIGCHLD is ignored, the others in the lab
terminate. SIGKILL kills an init only when sent from an ancestor. Throw a
`RangeError` for an unknown signal, disposition or sender, or a disposition
other than `default` for SIGKILL.

Run `pnpm lab operating-systems-runtime-internals/signals`. The attempt
throws until you implement it; the ordinary quality gate checks the reference
against the same contracts. Before opening the reference, explain why
`docker stop` can take seconds for one container and return at once for
another.

## Recorded evidence

`stop.c` sends SIGTERM to an ordinary child; makes a user namespace and a PID
namespace without root and sends SIGTERM, from outside, to the namespace's
first process with no handler (then SIGKILL) and with a handler that cleans
up and exits; and writes to a pipe with no reader, with SIGPIPE's default
action and with SIGPIPE ignored (the program then exits with code 3, its own
choice). It prints relations, not PIDs or times, or `<case>,unavailable,…`
for a namespace case where the kernel refuses an unprivileged user
namespace. The shared native runner (`../native/registry.ts`) records
`stop.json` with its date, compiler, kernel, CPU and command.

`docker-stop.sh` is owner-run: it stops two throwaway Alpine containers with
`docker stop -t 3`, one whose PID 1 has no SIGTERM handler and one that traps
SIGTERM, and records how long each stop took and the exit code. It refuses
with a message when Docker or its daemon is missing, which
`signals.test.ts` checks; the lesson shows none of its output.
