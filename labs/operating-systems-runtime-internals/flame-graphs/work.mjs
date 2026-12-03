// work.mjs: the CPU part of a request handler, profiled with
// `node --cpu-prof`. Each request parses a query string, renders a page of
// rows into HTML and computes a checksum of it; after the busy phase the
// program waits on a timer, which a CPU profiler records only as idle time.
//
//   node --cpu-prof --cpu-prof-interval 500 work.mjs [busy ms] [idle ms]
//
// It prints how many requests it handled. The profile, written by Node to
// the current folder, is the evidence.

function parseQuery(query) {
  const out = {};
  for (const part of query.split('&')) {
    const [key, value] = part.split('=');
    out[key] = decodeURIComponent(value ?? '');
  }
  return out;
}

function renderPage(params) {
  let html = `<h1>${params.title}</h1><table>`;
  for (let row = 0; row < 200; row++) {
    html += '<tr>';
    for (let col = 0; col < 8; col++)
      html += `<td>${(row * col) % 97}-${params.user}</td>`;
    html += '</tr>';
  }
  return html + '</table>';
}

function checksum(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return hash;
}

function handle(i) {
  const params = parseQuery(
    `title=Report%20${i}&user=u${i % 50}&page=${i % 7}`,
  );
  const html = renderPage(params);
  return checksum(html);
}

function main(busyMs, idleMs) {
  const end = Date.now() + busyMs;
  let requests = 0;
  let total = 0;
  while (Date.now() < end) total = (total + handle(requests++)) >>> 0;
  setTimeout(() => {
    console.log(`handled ${requests} requests (checksum ${total % 1000})`);
  }, idleMs);
}

main(Number(process.argv[2] ?? 1500), Number(process.argv[3] ?? 500));
