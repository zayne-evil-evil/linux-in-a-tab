// Serves Linux in a Tab plus the /apt proxy (same code as the Netlify edge function).
// Used by GitHub Codespaces; also works locally: node serve.mjs [port]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { Readable } from 'node:stream'; import { fileURLToPath } from 'node:url';
const ROOT = path.dirname(fileURLToPath(import.meta.url)), PORT = +process.argv[2] || 8080;
const { default: apt } = await import('./netlify/edge-functions/apt.js');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.wasm': 'application/wasm', '.txt': 'text/plain' };
http.createServer(async (rq, rs) => {
  const u = new URL(rq.url, 'http://localhost');
  if (u.pathname === '/apt') {
    const r = await apt(new Request(new URL(rq.url, 'http://localhost:' + PORT), { method: rq.method, headers: rq.headers }))
      .catch(e => new Response('Proxy error: ' + e.message + '\n', { status: 502 }));
    rs.writeHead(r.status, Object.fromEntries(r.headers));
    if (r.body) Readable.fromWeb(r.body).on('error', () => rs.destroy()).pipe(rs); else rs.end();
    return;
  }
  const f = path.normalize(path.join(ROOT, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname)));
  if (!f.startsWith(ROOT) || /\/\.|\/node_modules\//.test(f.slice(ROOT.length))) { rs.writeHead(404); rs.end(); return; }
  fs.stat(f, (e, st) => {
    if (e || !st.isFile()) { rs.writeHead(404); rs.end('Not found\n'); return; }
    rs.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'content-length': st.size, 'cache-control': 'no-cache' });
    fs.createReadStream(f).pipe(rs);
  });
}).listen(PORT, '0.0.0.0', () => console.log(`Linux in a Tab on port ${PORT}`));
