#!/usr/bin/env node
// Gate P line 12, stronger evidence: screenshot the QR on / (desktop), decode it with macOS Vision (b10-prod-full-desk-qr-decode.swift) and
// compare its payload with <BASE>/chat.  node docs/verify/gateS-qr.mjs --size 1440x900 --label desktop --phase qr
import { execFileSync } from 'node:child_process';
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, save, sleep, join, REPO, WT } from './b10-prod-full-desk-lib.mjs';
const browser = await startBrowser();
try {
  const ctx = await newCtx(browser);
  const page = await ctx.newPage(); watch(page, 'qr');
  await page.goto(`${BASE}/map`, { waitUntil: 'load' });
  await page.locator('.qr-card .qr').waitFor({ state: 'visible', timeout: 15000 });
  await sleep(800);
  const rel = 'out/verify-img/prod-full-desk/qr-element.png';
  await page.locator('.qr-card .qr').screenshot({ path: join(REPO, rel) });
  await shot(page, 'map-with-qr');
  const out = execFileSync('swift', [join(WT, 'docs/verify/b10-prod-full-desk-qr-decode.swift'), join(REPO, rel)], { encoding: 'utf8' }).trim();
  check('12', 'the QR on /map decodes (macOS Vision) to the chat URL', ok(out === `${BASE}/chat` || out.startsWith(`${BASE}/chat`)), { decoded: out, expected: `${BASE}/chat` });
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 600)); }
finally { await browser.close(); save(); }
