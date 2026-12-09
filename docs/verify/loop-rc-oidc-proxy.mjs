#!/usr/bin/env node
// A local pass-through to a protected Vercel preview, for the verify walk of the loop's frozen build (loop1-rc, 9 Dec 2026).
// It adds the project's own short-lived development OIDC token (header x-vercel-trusted-oidc-idp-token) to every request it
// forwards to that one deployment's host, so the unmodified kit scripts (verify.mjs, scripts/gate/smoke.mjs, scripts/loop/
// check.mjs, scripts/loop/capture.mjs) can walk http://localhost:PORT as if it were the preview. The token is read from the
// environment and never printed. This is the route CLAUDE.md names for protected previews (`vercel env run -- ...`).
//
//   cd /Users/hrishikesh/code/indore-saathi && vercel env run -- node <this file> --target https://indore-saathi-XXXX-hrizzup.vercel.app --port 5811
import http from 'node:http';
import https from 'node:https';

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const target = new URL(opt('target', ''));
const port = Number(opt('port', '5811'));
const TOK = process.env.VERCEL_OIDC_TOKEN || '';
if (!/\.vercel\.app$/.test(target.hostname) || !TOK) { console.error('proxy: need --target https://<deployment>.vercel.app and VERCEL_OIDC_TOKEN (run through `vercel env run --`)'); process.exit(2); }

// A page that navigates away aborts its requests mid-flight; the pass-through must survive that.
process.on('uncaughtException', (e) => console.error('proxy: ignored', String(e && e.code || e).slice(0, 80)));
http.createServer((req, res) => {
  const headers = { ...req.headers, host: target.host, 'x-vercel-trusted-oidc-idp-token': TOK };
  delete headers.origin; delete headers.referer;
  const up = https.request({ host: target.hostname, port: 443, method: req.method, path: req.url, headers }, (r) => {
    if (!res.headersSent) res.writeHead(r.statusCode || 502, r.headers);
    r.on('error', () => res.destroy());
    r.pipe(res);
  });
  up.on('error', (e) => { if (!res.headersSent) { res.writeHead(502); res.end(`proxy: ${e.message}`); } else res.destroy(); });
  res.on('close', () => up.destroy());
  req.on('error', () => up.destroy());
  req.pipe(up);
}).listen(port, '127.0.0.1', () => console.log(`proxy: http://localhost:${port} -> ${target.origin} (token in the environment, never printed)`));
