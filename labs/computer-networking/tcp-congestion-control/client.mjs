// Sends for some seconds, and asks ss about its connection every 50 ms. Each
// line: ms since the start, congestion window in segments, smoothed round trip
// in ms, segments sent again so far, bytes acknowledged.
import { execFileSync } from 'node:child_process';
import { connect } from 'node:net';
const [seconds, algorithm] = process.argv.slice(2);
const socket = connect(8080, '10.0.1.2', () => {
  const start = performance.now();
  const chunk = Buffer.alloc(1_000_000);
  const send = () => {
    while (socket.write(chunk));
  };
  socket.on('drain', send);
  send();
  const timer = setInterval(() => {
    const at = Math.round(performance.now() - start);
    const info = execFileSync('ss', ['-tinH', 'dport = :8080'], {
      encoding: 'utf8',
    });
    if (!info.includes(` ${algorithm} `)) throw new Error(info);
    const read = (pattern) => info.match(pattern)?.[1] ?? '0';
    console.log(
      at,
      read(/ cwnd:(\d+)/),
      Number(read(/ rtt:([\d.]+)/)).toFixed(1),
      read(/ retrans:\d+\/(\d+)/),
      read(/ bytes_acked:(\d+)/),
    );
    if (at < seconds * 1000) return;
    clearInterval(timer);
    // Otherwise the kernel would go on sending what is still buffered.
    socket.resetAndDestroy();
  }, 50);
});
