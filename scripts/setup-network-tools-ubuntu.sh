#!/bin/sh
# Recreates the network tools that record Computer Networking's captures,
# socket and route tables, DNS answers, NAT state, HTTP fetches and TLS
# handshakes, without root access: tcpdump 4.99.6, ip, ss and tc from iproute2
# 6.19, dig 9.20, nft 1.1.6, curl 8.18, arping from iputils 20250605 and
# openssl 3.5.5, from Ubuntu 26.04 packages, with the libraries they need beyond a base Ubuntu install,
# extracted into a local folder, plus wrapper scripts. Usage, from anywhere:
#
#   sh scripts/setup-network-tools-ubuntu.sh /tmp/anvaya-net
#   ANVAYA_UNSHARE=/usr/bin/unshare ANVAYA_TCPDUMP=/tmp/anvaya-net/tcpdump \
#     ANVAYA_IPROUTE2=/tmp/anvaya-net/iproute2 ANVAYA_DIG=/tmp/anvaya-net/dig \
#     ANVAYA_NFT=/tmp/anvaya-net/nft ANVAYA_CURL=/tmp/anvaya-net/curl \
#     ANVAYA_ARPING=/tmp/anvaya-net/arping \
#     ANVAYA_OPENSSL=/tmp/anvaya-net/openssl pnpm test
#
# On another Ubuntu release, add ANVAYA_UBUNTU_SUITE=resolute
# (scripts/ubuntu-packages.sh). nft also needs libedit2, used only by its
# interactive mode; Ubuntu 26.04's build of it needs glibc 2.42, so it is
# this machine's own (installed by default). The tools run only inside the
# network namespaces that scripts/native.ts creates with the machine's own
# util-linux unshare (ADR 0010); this script runs none of them there.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
. "$here/ubuntu-packages.sh"
root=${1:-/tmp/anvaya-net}
mkdir -p "$root"
root=$(cd "$root" && pwd)
ubuntu_extract "$root" tcpdump libpcap0.8t64 libibverbs1 libnl-3-200 \
  libnl-route-3-200 iproute2 libbpf1 bind9-dnsutils bind9-libs libssl3t64 \
  libxml2-16 liburcu8t64 libmaxminddb0 liblmdb0 \
  nftables libnftables1 libnftnl11 libmnl0 libjansson4 libxtables12 \
  iputils-arping libcap2 openssl \
  curl libcurl4t64 libnghttp2-14 libssh2-1t64 librtmp1 libpsl5t64 libldap2 \
  libsasl2-2 libbrotli1 libidn2-0 libzstd1 libgssapi-krb5-2 libkrb5-3 \
  libk5crypto3 libkrb5support0 libhogweed6t64 libnettle8t64
lib=$root/root/usr/lib/x86_64-linux-gnu
# wrap <wrapper> <program>: run an extracted program, named by its path
# under usr, with its libraries.
wrap() {
  cat >"$1" <<WRAPPER
#!/bin/sh
LD_LIBRARY_PATH=$lib exec $root/root/usr/$2 "\$@"
WRAPPER
  chmod +x "$1"
}
mkdir -p "$root/iproute2"
wrap "$root/tcpdump" bin/tcpdump
wrap "$root/iproute2/ip" bin/ip
wrap "$root/iproute2/ss" bin/ss
wrap "$root/iproute2/tc" sbin/tc
wrap "$root/dig" bin/dig
wrap "$root/nft" sbin/nft
wrap "$root/curl" bin/curl
wrap "$root/arping" bin/arping
# openssl reads its own package's configuration, not this machine's.
cat >"$root/openssl" <<WRAPPER
#!/bin/sh
OPENSSL_CONF=$root/root/etc/ssl/openssl.cnf \\
  LD_LIBRARY_PATH=$lib exec $root/root/usr/bin/openssl "\$@"
WRAPPER
chmod +x "$root/openssl"
# Each version line, or the loader's error naming a missing library.
"$root/tcpdump" --version | head -n 1
"$root/iproute2/ip" -V
"$root/iproute2/ss" -V
"$root/iproute2/tc" -V
"$root/dig" -v
"$root/nft" --version
"$root/curl" --version | head -n 1
"$root/arping" -V | head -n 1
"$root/openssl" version
