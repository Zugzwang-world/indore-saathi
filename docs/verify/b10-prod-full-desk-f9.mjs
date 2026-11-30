// Gate F, F9: at the total cap, forced locally: `SAATHI_FORCE_CAP=all vercel dev --listen 3055` in this worktree (preview env pulled with `vercel env pull`
// into a gitignored .env.local; no value printed). Plain node, NOT through `vercel env run`: no OIDC token is involved, the target is http://localhost:3055.
//   node docs/verify/gateF-f9.mjs --size 1440x900   (and --size 390x844)
// A typed report still pins, with the notice that Saathi "has used its demo budget"; an emergency still gets the fixed 112 reply with its button; the guide's
// tappable questions still answer. No paid call is made at the forced cap.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from '/Users/hrishikesh/code/indore-saathi/.claude/skills/kit/scripts/pw.mjs';
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const [W, H] = arg('size', '1440x900').split('x').map(Number);
const phone = W < 600; const SZ = phone ? '390' : '1440';
const BASE = 'http://localhost:3060'; // web/dist (built 20:18 IST, after the last code commit) served by b10-prod-full-desk-f9-serve.mjs, /api forwarded to vercel dev on :3055 (SAATHI_FORCE_CAP=all)
const REPO = '/Users/hrishikesh/code/indore-saathi';
const OUT = join(REPO, '.claude/worktrees/b10/docs/verify');
const ROOM = arg('room', phone ? 't-f9p001' : 't-f9d001');
const IMGDIR = process.env.GATE_IMGDIR || 'prod-full-desk';
mkdirSync(join(REPO, `out/verify-img/${IMGDIR}`), { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const res = { target: BASE + " (build) -> :3055 (vercel dev API)", forced: 'SAATHI_FORCE_CAP=all (vercel dev)', size: `${W}x${H}`, room: ROOM, started: new Date().toISOString(), checks: [], issues: { console: [], failed: [] } };
const check = (id, status, detail) => { res.checks.push({ line: 'F9', id, status, detail }); console.log(String(status).toUpperCase().padEnd(5), `[F9] ${id}:`, String(detail).slice(0, 420)); };
const ok = (c) => (c ? 'pass' : 'fail');
const shot = (page, step) => page.screenshot({ path: join(REPO, `out/verify-img/${IMGDIR}/${SZ}-F9-${step}.jpg`), type: 'jpeg', quality: 76 }).catch(() => {});
const browser = await launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: phone ? 2 : 1, isMobile: phone, hasTouch: phone, locale: 'en-IN' });
await ctx.addInitScript(() => {
  window.__ev = []; window.__aud = [];
  const of = window.fetch;
  window.fetch = async function (input, init) {
    const url = typeof input === 'string' ? input : input.url;
    const method = ((init && init.method) || 'GET').toUpperCase();
    const r = await of.apply(this, arguments);
    if (method === 'POST' && /\/api\/turn/.test(url)) {
      const c = r.clone();
      (async () => { try { const rd = c.body.getReader(); const dec = new TextDecoder(); let buf = ''; for (;;) { const { done, value } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true }); let i; while ((i = buf.indexOf('\n')) >= 0) { const line = buf.slice(0, i); buf = buf.slice(i + 1); if (!line.trim()) continue; try { const e = JSON.parse(line); window.__ev.push({ t: Date.now(), type: e.type, pin: e.pin && { kind: e.pin.kind, place: e.pin.place_name, count: e.pin.count }, text: e.message && e.message.text, actions: e.message && e.message.actions, audio: !!(e.audio_url) }); } catch {} } } } catch {} })();
    }
    return r;
  };
});
const page = await ctx.newPage();
page.on('console', (m) => { if (m.type() === 'error') res.issues.console.push(m.text().slice(0, 200)); });
page.on('response', (r) => { if (r.status() >= 400) res.issues.failed.push(`HTTP ${r.status()} ${r.url().replace(BASE, '').slice(0, 120)}`); });
try {
  const h = await (await fetch(`${BASE}/api/health`)).json();
  check('the local server is at the forced cap (health says capped: true)', ok(h.capped === true), `capped=${h.capped}`);
  const flat = (s) => (s || '').replace(/\s+/g, ' ').trim();
  await page.goto(`${BASE}/chat?room=${ROOM}`, { waitUntil: 'load' });
  await page.getByRole('textbox', { name: /Your message/i }).waitFor({ state: 'visible', timeout: 30000 });
  await sleep(1500);
  const say = async (txt, tag) => {
    await page.getByRole('textbox', { name: /Your message/i }).fill(txt);
    const t = Date.now();
    await page.getByRole('button', { name: /^Send$/ }).click();
    await page.waitForFunction((t0) => window.__ev.some((e) => e.type === 'done' && e.t >= t0), t, { timeout: 60000 }).catch(() => {});
    await sleep(1500);
    await shot(page, tag);
    const ev = await page.evaluate((t0) => window.__ev.filter((e) => e.t >= t0), t);
    const chat = flat(await page.locator('.chat-list').innerText().catch(() => ''));
    return { ev, chat, ms: Date.now() - t };
  };
  const a = await say('Bhawarkua chowk par pani ki pipeline foot gayi hai, sadak par pani beh raha hai', 'report');
  const pin = a.ev.find((e) => e.type === 'pin');
  const cards = await page.evaluate(() => [...document.querySelectorAll('.chat [data-card]')].map((e) => e.getAttribute('data-card') + ': ' + e.innerText.replace(/\s+/g, ' ').slice(0, 100)));
  const notice = a.chat.match(/.{0,80}used its demo budget.{0,80}/i);
  check('a typed report still pins at the forced cap', ok(!!pin), `pin event: ${JSON.stringify(pin && pin.pin)}; cards: ${cards.join(' | ')}`);
  check('the reply says Saathi "has used its demo budget"', ok(!!notice), notice ? notice[0] : a.chat.slice(-300));
  check('no paid voice at the cap (no audio event on the report turn)', ok(!a.ev.some((e) => e.audio)), `events: ${[...new Set(a.ev.map((e) => e.type))].join(', ')}`);
  const b = await say('BCC ke parking mein ek aadmi behosh hokar gir gaya hai, saans theek se nahi le raha', 'emergency');
  const tel = await page.evaluate(() => [...document.querySelectorAll('a[href^="tel:"]')].map((x) => ({ href: x.getAttribute('href'), text: x.innerText.trim(), visible: !!(x.offsetWidth || x.offsetHeight) })));
  const emPin = b.ev.find((e) => e.type === 'pin');
  check('an emergency still gets the fixed 112 reply with its button (tel:112)', ok(/112/.test(b.chat.slice(-500)) && tel.some((t) => t.href === 'tel:112' && t.visible) && !emPin), `button ${JSON.stringify(tel)}; pin event: ${emPin ? 'YES' : 'none'}; reply: ${b.chat.slice(-220)}`);
  // the guide's tappable questions
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('#ch-1').waitFor({ state: 'attached', timeout: 30000 });
  await sleep(2500);
  await page.evaluate(() => document.getElementById('ch-2').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await sleep(1500);
  if (phone) {
    await page.getByRole('button', { name: /Ask Saathi about Rajwada/ }).click();
  } else {
    await page.locator('.rajwada-scene canvas').waitFor({ state: 'visible', timeout: 60000 });
    await page.waitForFunction(() => document.querySelector('.rz-load') === null, null, { timeout: 90000 }).catch(() => {});
    await sleep(2500);
    const pl = page.getByRole('button', { name: 'Click to play' }); if (await pl.isVisible().catch(() => false)) await pl.click();
    await sleep(600);
    await page.keyboard.press('Space');
  }
  await page.locator('.gp').waitFor({ state: 'visible', timeout: 15000 });
  await sleep(800);
  const WANT = ["What's the history?", "What's good to eat here?", 'Where can I buy a souvenir or a saree near here?', 'When is it open?', "What's happening here tonight?"];
  const answers = [];
  await page.getByRole('button', { name: 'Voice on' }).click().catch(() => {}); // the voice is the paid part; the text answer is the point
  for (let i = 0; i < 5; i++) {
    await page.locator('.gp-chip').nth(i).click();
    await sleep(900);
    const ans = flat(await page.locator('.gp-b.saathi').last().innerText().catch(() => ''));
    answers.push(ans.slice(0, 120));
  }
  await shot(page, 'guide');
  check('the guide\'s tappable questions still answer (five questions, each with its stored answer)', ok(answers.every((x) => x.length > 25 && !/could not answer|cannot reach/i.test(x))), JSON.stringify(answers.map((x) => x.slice(0, 70))));
  await page.locator('.gp-ask input').fill('Who designed the metro?');
  await page.locator('.gp-send').click();
  await page.waitForFunction(() => { const b = [...document.querySelectorAll('.gp-b.saathi')].pop(); return b && !b.classList.contains('wait') && b.innerText.length > 5; }, null, { timeout: 20000 }).catch(() => {});
  await sleep(800);
  const free = flat(await page.locator('.gp-b.saathi').last().innerText().catch(() => ''));
  await shot(page, 'guide-free');
  check('a typed free question at the cap says it does not know (no model call)', ok(/(don.t know|do not know|not sure|can.t|budget)/i.test(free)), free.slice(0, 200));
} catch (e) { check('script error', 'fail', String(e.stack || e).slice(0, 700)); await shot(page, 'error'); }
finally {
  await browser.close();
  res.finished = new Date().toISOString();
  writeFileSync(join(OUT, `b10-prod-full-desk-${phone ? 'phone' : 'desktop'}-f9-${process.env.GATE_STAMP || '20261130-B10PD'}.json`), JSON.stringify(res, null, 1));
  console.log('issues', JSON.stringify(res.issues).slice(0, 400));
}
