#!/usr/bin/env bash
# Owner-run: an OOM kill under a memory limit set by Docker. Runs a throwaway
# Alpine container with --memory 64m and no swap beyond it, whose shell keeps
# appending to a variable until the kernel kills it, then records the
# container's exit status, whether Docker reports it as OOM-killed, and the
# memory limit its cgroup held (memory.max, or v1's memory.limit_in_bytes).
# Nothing here runs
# in the quality gate, and the lesson shows no output from it until the owner
# has recorded and reviewed some.
#
#   bash labs/operating-systems-runtime-internals/memory-limits/docker-oom.sh
#
# Writes one file to docker-output/ next to this script.
set -euo pipefail
if ! command -v docker >/dev/null 2>&1; then
  echo "docker is not installed; install Docker Engine or Docker Desktop and rerun." >&2
  exit 2
fi
if ! docker info >/dev/null 2>&1; then
  echo "docker cannot reach a daemon; start Docker and rerun." >&2
  exit 3
fi
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
out="$here/docker-output"
mkdir -p "$out"
file="$out/$(date -u +%Y-%m-%dT%H%M%SZ)-oom.txt"
name="anvaya-oom-$$"
{
  echo "# $(uname -srm); $(docker --version)"
  docker run --name "$name" --memory 64m --memory-swap 64m --network none \
    --cap-drop ALL --security-opt no-new-privileges alpine:3 sh -c '
      cg=/sys/fs/cgroup
      if [ -f $cg/memory.max ]; then echo "memory.max: $(cat $cg/memory.max)";
      else echo "limit_in_bytes: $(cat $cg/memory/memory.limit_in_bytes)"; fi
      x=a; while :; do x="$x$x"; done' || echo "exit status: $?"
  echo "docker reports OOMKilled: $(docker inspect -f '{{.State.OOMKilled}}' "$name")"
  docker rm "$name" >/dev/null
} >"$file" 2>&1
echo "wrote $file"
