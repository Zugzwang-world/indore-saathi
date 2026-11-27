#!/usr/bin/env node
// Gate P control test: can the verifier's Chromium reproduce a judge's autoplay block? Loads a blank localhost page and calls
// new Audio(<0.5 s tone>).play() from a timer (no user gesture) in four launch modes, then again after a real mouse click.
// A real Chrome refuses the first call (NotAllowedError); here it does not, so "audio blocked until a tap" can't be tested by Playwright.
//   node docs/verify/gateP-autoplay-control.mjs
import { createServer } from 'node:http';
import { launch } from '/Users/hrishikesh/code/indore-saathi/.claude/skills/kit/scripts/pw.mjs';
const n = 4000, buf = Buffer.alloc(44 + n * 2);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
buf.writeUInt32LE(8000, 24); buf.writeUInt32LE(16000, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(8000 * Math.sin(i / 8 * 2 * Math.PI)), 44 + i * 2);
const wav = 'data:audio/wav;base64,' + buf.toString('base64');
const srv = createServer((q, r) => { r.setHeader('content-type', 'text/html'); r.end('<html><body>x</body></html>'); }).listen(0);
await new Promise((r) => srv.on('listening', r));
const url = `http://localhost:${srv.address().port}/`;
const tryPlay = (p) => p.evaluate((w) => new Promise((res) => { setTimeout(async () => { try { await new Audio(w).play(); res('played'); } catch (e) { res(String(e).slice(0, 70)); } }, 50); }), wav);
const strict = ['--autoplay-policy=document-user-activation-required'];
for (const [name, opts] of [['headless shell, default', {}], ['headless shell, strict policy flag', { args: strict }], ['new headless Chromium, strict policy flag', { channel: 'chromium', args: strict }], ['headed Chromium, default', { headless: false }]]) {
  try {
    const b = await launch(opts); const p = await (await b.newContext()).newPage(); await p.goto(url);
    const r1 = await tryPlay(p); await p.mouse.click(50, 50); const r2 = await tryPlay(p);
    console.log(`${name} | timer, no gesture: ${r1} | after a real click: ${r2}`); await b.close();
  } catch (e) { console.log(name, 'launch error', String(e).slice(0, 160)); }
}
srv.close();
