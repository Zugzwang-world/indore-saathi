// F9 helper: `vercel dev` (the API, with SAATHI_FORCE_CAP=all) could not serve the Vite dev page (see the report), so this serves the production build
// (web/dist, SPA fallback) on :3060 and forwards /api/* to `vercel dev` on :3055. Plain node, no secrets, nothing printed but the port.
import http from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
const DIST = '/Users/hrishikesh/code/indore-saathi/.claude/worktrees/b9-verify/web/dist';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.webp': 'image/webp', '.ico': 'image/x-icon' };
http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname.startsWith('/api/')) {
    const p = http.request({ host: '127.0.0.1', port: 3055, path: req.url, method: req.method, headers: { ...req.headers, host: 'localhost:3055' } }, (r) => { res.writeHead(r.statusCode || 502, r.headers); r.pipe(res); });
    p.on('error', () => { res.writeHead(502); res.end('proxy error'); });
    req.pipe(p);
    return;
  }
  let f = normalize(join(DIST, decodeURIComponent(url.pathname)));
  if (!f.startsWith(DIST)) { res.writeHead(403); return res.end(); }
  if (!existsSync(f) || statSync(f).isDirectory()) { const looksLikeFile = /\.[a-z0-9]{2,5}$/i.test(url.pathname); if (looksLikeFile) { res.writeHead(404); return res.end('not found'); } f = join(DIST, 'index.html'); }
  res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' });
  createReadStream(f).pipe(res);
}).listen(3060, () => console.log('serving web/dist on :3060, /api -> :3055'));
