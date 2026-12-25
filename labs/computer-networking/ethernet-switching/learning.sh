# What a Linux bridge sends out of each port while it learns and forgets:
# a sends datagrams of 1 to 5 bytes to b, which echoes each one; c only
# listens. The ageing time is set to 200 (2 seconds), so the entries of a
# and b age out between datagrams 4 and 5.
. ./bridge.sh
ip -d link show br0 | grep -o 'stp_state [0-9]*'
ip -d link show br0 | grep -o 'ageing_time [0-9]*'
ip link set br0 type bridge ageing_time 200
ip -d link show br0 | grep -o 'ageing_time [0-9]*'
ANVAYA_CAPTURE_SECONDS=30
for h in a b c; do capture_start to$h p$h 100 --immediate-mode -Q out udp; done
in_peer a node send.mjs 1 3
sleep 1
in_peer a node send.mjs 4
sleep 4
in_peer a node send.mjs 5
sleep 0.5
for h in a b c; do
  pid=$(eval "echo \$anvaya_capture_to$h")
  kill "$pid" 2>/dev/null || :
  wait "$pid" 2>/dev/null || :
  echo "# out of port p$h, to $h"
  capture_print to$h -e
done
