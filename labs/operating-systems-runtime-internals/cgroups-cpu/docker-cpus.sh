#!/usr/bin/env bash
# Owner-run: a CPU quota set by Docker. Runs a throwaway Alpine container
# with --cpus 0.5, records the quota and period the container's cgroup
# holds (cpu.max under cgroup v2, or cpu.cfs_quota_us and cpu.cfs_period_us
# under v1), spins one CPU for about two seconds, and records cpu.stat
# before and after. Nothing here runs in the quality gate, and the lesson
# shows no output from it until the owner has recorded and reviewed some.
#
#   bash labs/operating-systems-runtime-internals/cgroups-cpu/docker-cpus.sh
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
file="$out/$(date -u +%Y-%m-%dT%H%M%SZ)-cpus.txt"
{
  echo "# $(uname -srm); $(docker --version)"
  docker run --rm --cpus 0.5 --network none --cap-drop ALL \
    --security-opt no-new-privileges alpine:3 sh -c '
      cg=/sys/fs/cgroup
      if [ -f $cg/cpu.max ]; then echo "cpu.max: $(cat $cg/cpu.max)";
      else echo "quota/period: $(cat $cg/cpu/cpu.cfs_quota_us 2>/dev/null) $(cat $cg/cpu/cpu.cfs_period_us 2>/dev/null)"; fi
      stat=$cg/cpu.stat; [ -f $stat ] || stat=$cg/cpu/cpu.stat
      echo "# cpu.stat before:"; cat $stat
      timeout 2 sh -c "while :; do :; done" || true
      echo "# cpu.stat after about two seconds of spinning:"; cat $stat'
} >"$file"
echo "wrote $file"
