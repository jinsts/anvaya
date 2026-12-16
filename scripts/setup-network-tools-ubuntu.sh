#!/bin/sh
# Recreates the network tools that record Computer Networking's captures,
# socket and route tables and DNS answers, without root access: tcpdump
# 4.99.6, ip and ss from iproute2 6.19 and dig 9.20 from Ubuntu 26.04
# packages, with the libraries they need beyond a base Ubuntu install,
# extracted into a local folder, plus wrapper scripts. Usage, from anywhere:
#
#   sh scripts/setup-network-tools-ubuntu.sh /tmp/anvaya-net
#   ANVAYA_UNSHARE=/usr/bin/unshare ANVAYA_TCPDUMP=/tmp/anvaya-net/tcpdump \
#     ANVAYA_IPROUTE2=/tmp/anvaya-net/iproute2 ANVAYA_DIG=/tmp/anvaya-net/dig \
#     pnpm test
#
# On another Ubuntu release, add ANVAYA_UBUNTU_SUITE=resolute
# (scripts/ubuntu-packages.sh). The tools run only inside the network
# namespaces that scripts/native.ts creates with the machine's own util-linux
# unshare (ADR 0010); this script runs none of them there.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
. "$here/ubuntu-packages.sh"
root=${1:-/tmp/anvaya-net}
mkdir -p "$root"
root=$(cd "$root" && pwd)
ubuntu_extract "$root" tcpdump libpcap0.8t64 libibverbs1 libnl-3-200 \
  libnl-route-3-200 iproute2 libbpf1 bind9-dnsutils bind9-libs libssl3t64 \
  libxml2-16 liburcu8t64 libmaxminddb0 liblmdb0
lib=$root/root/usr/lib/x86_64-linux-gnu
# wrap <wrapper> <program>: run an extracted program with its libraries.
wrap() {
  cat >"$1" <<WRAPPER
#!/bin/sh
LD_LIBRARY_PATH=$lib exec $root/root/usr/bin/$2 "\$@"
WRAPPER
  chmod +x "$1"
}
mkdir -p "$root/iproute2"
wrap "$root/tcpdump" tcpdump
wrap "$root/iproute2/ip" ip
wrap "$root/iproute2/ss" ss
wrap "$root/dig" dig
# Each version line, or the loader's error naming a missing library.
"$root/tcpdump" --version | head -n 1
"$root/iproute2/ip" -V
"$root/iproute2/ss" -V
"$root/dig" -v
