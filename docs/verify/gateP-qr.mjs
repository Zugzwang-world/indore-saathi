#!/usr/bin/env node
// Gate P line 12, stronger evidence: screenshot the QR on / (desktop), decode it with macOS Vision (gateP-qr-decode.swift) and
// compare its payload with <BASE>/chat.  node docs/verify/gateP-qr.mjs --size 1440x900 --label desktop --phase qr
import { execFileSync } from 'node:child_process';
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, save, sleep, join, REPO } from './gateP-lib.mjs';
const browser = await startBrowser();
try {
  const ctx = await newCtx(browser);
  const page = await ctx.newPage(); watch(page, 'qr');
  await page.goto(`${BASE}/`, { waitUntil: 'load' });
  await page.locator('.qr-card .qr').waitFor({ state: 'visible', timeout: 15000 });
  await sleep(800);
  const rel = 'out/verify-img/gateP-qr-element.png';
  await page.locator('.qr-card .qr').screenshot({ path: join(REPO, rel) });
  await shot(page, 'home-with-qr');
  const out = execFileSync('swift', [join(REPO, 'docs/verify/gateP-qr-decode.swift'), join(REPO, rel)], { encoding: 'utf8' }).trim();
  check('12', 'the QR on / decodes (macOS Vision) to the chat URL', ok(out === `${BASE}/chat` || out.startsWith(`${BASE}/chat`)), { decoded: out, expected: `${BASE}/chat` });
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 600)); }
finally { await browser.close(); save(); }
