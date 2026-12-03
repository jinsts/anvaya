#!/usr/bin/env bash
# Owner-run: what docker stop does to two kinds of PID 1. Runs two throwaway
# Alpine containers: one whose PID 1 is `sleep`, which has no SIGTERM
# handler, and one whose PID 1 is a shell that traps SIGTERM and exits 0.
# Stops each with `docker stop -t 3` and records how long the stop took and
# the container's exit code. Nothing here runs in the quality gate, and the
# lesson shows no output from it until the owner has recorded and reviewed
# some.
#
#   bash labs/operating-systems-runtime-internals/signals/docker-stop.sh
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
file="$out/$(date -u +%Y-%m-%dT%H%M%SZ)-stop.txt"
run() {
  local label="$1"
  shift
  local name="anvaya-stop-$label-$$"
  docker run -d --name "$name" --network none --cap-drop ALL \
    --security-opt no-new-privileges alpine:3 "$@" >/dev/null
  sleep 1
  local start end
  start=$(date +%s.%N)
  docker stop -t 3 "$name" >/dev/null
  end=$(date +%s.%N)
  echo "$label: stop took $(echo "$end - $start" | bc) s; exit code $(docker inspect -f '{{.State.ExitCode}}' "$name")"
  docker rm "$name" >/dev/null
}
{
  echo "# $(uname -srm); $(docker --version)"
  run no-handler sleep 600
  run handler sh -c 'trap "echo cleaning up; exit 0" TERM; while :; do sleep 1; done'
} >"$file" 2>&1
echo "wrote $file"
