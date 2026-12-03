#!/usr/bin/env bash
# Owner-run: what a real container sees, with Docker. Runs a throwaway
# Alpine container without network or capabilities and records, from inside,
# its own PID, its processes, its hostname and its network interfaces, and,
# from the host, the container's process as the host numbers it. Nothing here
# runs in the quality gate, and the lesson shows no output from it until the
# owner has recorded and reviewed some.
#
#   bash labs/operating-systems-runtime-internals/namespaces/docker-view.sh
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
file="$out/$(date -u +%Y-%m-%dT%H%M%SZ)-view.txt"
name="anvaya-ns-$$"
{
  echo "# $(uname -srm); $(docker --version)"
  echo "# inside the container:"
  docker run -d --rm --name "$name" --network none --cap-drop ALL \
    --security-opt no-new-privileges alpine:3 sleep 30 >/dev/null
  docker exec "$name" sh -c 'echo "pid of sleep: $(pidof sleep)"; echo "hostname: $(hostname)"; echo "processes:"; ps -o pid,comm; echo "interfaces: $(ls /sys/class/net | tr "\n" " ")"'
  echo "# from the host:"
  echo "host pid of the container's sleep: $(docker inspect -f '{{.State.Pid}}' "$name")"
  docker stop -t 1 "$name" >/dev/null
} >"$file"
echo "wrote $file"
