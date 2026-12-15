// Same-origin proxy for the emulated Ubuntu's package manager.
// Only Ubuntu's archive servers are reachable through it; everything else is refused.
const ALLOWED_HOST = /^(?:[a-z]{2}\.)?archive\.ubuntu\.com$|^security\.ubuntu\.com$|^ports\.ubuntu\.com$/;
const PASS_REQ = ['range', 'if-range', 'if-modified-since', 'if-none-match', 'cache-control'];
const PASS_RES = ['content-type', 'content-length', 'content-range', 'accept-ranges', 'last-modified', 'etag', 'date'];

function allowed(u) {
  return (u.protocol === 'http:' || u.protocol === 'https:') && ALLOWED_HOST.test(u.hostname) &&
    (u.port === '' || u.port === '80' || u.port === '443') && u.pathname.startsWith('/ubuntu');
}

export default async function handler(req) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Only GET and HEAD are allowed.\n', { status: 405 });
  let target;
  try { target = new URL(new URL(req.url).searchParams.get('url') || ''); } catch { return new Response('Bad url.\n', { status: 400 }); }
  if (!allowed(target)) return new Response('This proxy only reaches Ubuntu package servers.\n', { status: 403 });
  target.protocol = 'http:'; target.port = ''; // apt checks signatures itself; plain HTTP avoids TLS overhead

  const headers = new Headers({ 'user-agent': 'Debian APT-HTTP/1.3 (linux-in-a-tab)' });
  for (const h of PASS_REQ) { const v = req.headers.get(h); if (v) headers.set(h, v); }

  let res;
  for (let hop = 0; ; hop++) {
    res = await fetch(target, { method: req.method, headers, redirect: 'manual' });
    if (res.status < 300 || res.status >= 400 || !res.headers.get('location')) break;
    const next = new URL(res.headers.get('location'), target);
    if (hop >= 4 || !allowed(next)) return new Response('Redirect outside Ubuntu package servers refused.\n', { status: 502 });
    next.protocol = 'http:'; next.port = ''; target = next;
  }
  const out = new Headers({ 'cache-control': 'no-store' });
  for (const h of PASS_RES) { const v = res.headers.get(h); if (v) out.set(h, v); }
  return new Response(req.method === 'HEAD' ? null : res.body, { status: res.status, headers: out });
}

export const config = { path: '/apt' };
