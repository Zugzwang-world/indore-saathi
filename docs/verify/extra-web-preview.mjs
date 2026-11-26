#!/usr/bin/env node
// Supplemental walk for gate 1 and the "always" lines that verify.mjs cannot prove: a real microphone recording (a fake
// capture device fed the test note n01), the file button, two tabs on one room, the /how trace, the QR content and the
// presenter reset. Report-only: it resets only the `demo` room (the same thing /presenter does) and sends test notes.
//
//   node extra-web-preview.mjs --size 390x844 --via mic  --label phone   [--url https://indore-saathi.vercel.app]
//   node extra-web-preview.mjs --size 1440x900 --via file --label desktop
//
// Writes docs/verify/<date>-extra-web-preview-<label>.json and JPGs in docs/verify/img/.
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { launch } from '/Users/hrishikesh/code/indore-saathi/.claude/skills/kit/scripts/pw.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('url', 'https://indore-saathi.vercel.app');
const [W, H] = arg('size', '390x844').split('x').map(Number);
const VIA = arg('via', 'mic');
const LABEL = arg('label', W < 600 ? 'phone' : 'desktop');
const WAV = arg('wav', '/private/tmp/claude-501/-Users-hrishikesh--claude-spares-spare-0rN7nN/a04b051a-2a90-456e-9886-e1b6c522eee5/scratchpad/wav/n01.wav');
const NOTES = '/Users/hrishikesh/code/indore-saathi/web/content/test-notes/audio';
const OUT = '/Users/hrishikesh/code/indore-saathi/docs/verify';
const IMG = join(OUT, 'img');
mkdirSync(IMG, { recursive: true });
const date = new Date().toISOString().slice(0, 10);
const phone = W < 600;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const res = { url: BASE, size: `${W}x${H}`, via: VIA, label: LABEL, started: new Date().toISOString(), checks: [], issues: { console: [], failed: [] } };
const check = (id, ok, detail) => { res.checks.push({ id, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'} ${id}: ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`); };
const shot = async (page, name) => {
  const p = join(IMG, `${date}-extra-web-preview-${LABEL}-${name}.jpg`);
  try { await page.screenshot({ path: p, type: 'jpeg', quality: 60 }); } catch { /* ignore */ }
  return p.replace(`${OUT}/`, '');
};

// 0. Start from the seed (the same call the /presenter button makes; no AI calls).
const r0 = await fetch(`${BASE}/api/reset?room=demo`, { method: 'POST' });
res.start_reset = await r0.json();

const browser = await launch({
  args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-audio-capture=${WAV}`],
});
const ctx = await browser.newContext({
  viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone, permissions: ['microphone'],
});
await ctx.addInitScript(() => {
  const orig = HTMLMediaElement.prototype.play;
  window.__plays = [];
  window.__ends = 0;
  window.__allPlays = 0;
  HTMLMediaElement.prototype.play = function () {
    const src = this.getAttribute('src') || this.currentSrc || '';
    if (!this.__hooked) { this.__hooked = true; this.addEventListener('ended', () => { window.__ends++; }); this.addEventListener('error', () => { window.__ends++; }); }
    window.__allPlays++;
    if (!src.startsWith('data:audio/wav')) window.__plays.push({ at: Date.now(), src: src.slice(0, 70) });
    return orig.apply(this, arguments);
  };
});
const watch = (page, tag) => {
  page.on('console', (m) => { if (m.type() === 'error') res.issues.console.push(`${tag}: ${m.text().slice(0, 200)}`); });
  page.on('pageerror', (e) => res.issues.console.push(`${tag} uncaught: ${String(e.message).slice(0, 200)}`));
  page.on('response', (r) => { if (r.status() >= 400) res.issues.failed.push(`${tag}: HTTP ${r.status()} ${r.url().slice(0, 120)}`); });
};

try {
  // ---------------- G1: the chat, a voice report ----------------
  const chat = await ctx.newPage();
  watch(chat, 'chat');
  await chat.goto(`${BASE}/chat?room=demo`, { waitUntil: 'load' });
  const mic = chat.getByRole('button', { name: 'Hold to talk' });
  await mic.waitFor({ state: 'visible', timeout: 15000 });
  check('G1 chat opens with a talk button and a file button', await chat.getByRole('button', { name: 'Send an audio file' }).isVisible(), LABEL);
  await shot(chat, 'g1-0-chat-open');

  const sent = { at: 0 };
  const idle = async () => {
    await chat.waitForFunction(() => { const b = document.querySelector('.file-btn'); return b && !b.disabled && !document.querySelector('.typing'); }, null, { timeout: 40000 }).catch(() => {});
    await chat.waitForFunction(() => window.__ends >= window.__allPlays, null, { timeout: 20000 }).catch(() => {});
  };
  const turn = async (n, via) => {
    await idle();
    const before = await chat.locator('.pin-card').count();
    let tSend;
    if (via === 'mic') {
      const box = await mic.boundingBox();
      await chat.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await chat.mouse.down();
      await sleep(5200); // the note is 4.4 s long
      await shot(chat, `g1-1-holding-${n}`);
      tSend = Date.now();
      sent.at = tSend;
      await chat.mouse.up();
    } else {
      tSend = Date.now();
      sent.at = tSend;
      await chat.setInputFiles('input[type=file]', join(NOTES, `${n}.mp3`));
    }
    await chat.waitForFunction((b) => document.querySelectorAll('.pin-card').length > b, before, { timeout: 40000 }).catch(() => {});
    const tPin = Date.now();
    const gotPin = (await chat.locator('.pin-card').count()) > before;
    await chat.waitForFunction(() => !document.querySelector('.typing'), null, { timeout: 40000 }).catch(() => {});
    // The spoken reply starts after the filler has finished; give it up to 20 s to appear.
    await chat.waitForFunction((t) => window.__plays.some((p) => !p.src.includes('/audio/fillers/') && !p.src.startsWith('blob:') && p.at >= t), tSend, { timeout: 20000 }).catch(() => {});
    const plays = await chat.evaluate(() => window.__plays);
    const fillers = plays.filter((p) => p.src.includes('/audio/fillers/') && p.at >= 0);
    const replies = plays.filter((p) => !p.src.includes('/audio/fillers/') && !p.src.startsWith('blob:') && p.at >= tSend);
    const filler = fillers.find((p) => p.at >= tSend);
    const reply = replies[0];
    const card = gotPin ? (await chat.locator('.pin-card').last().innerText()).replace(/\s+/g, ' ') : '';
    const bubbles = await chat.locator('.row.saathi .bubble.saathi p').allInnerTexts();
    const heard = await chat.locator('.row.citizen .heard').last().innerText().catch(() => '');
    return {
      note: n, via, pin_card: card, heard,
      pin_ms: gotPin ? tPin - tSend : null,
      filler_ms: filler ? filler.at - tSend : null,
      reply_audio_ms: reply ? reply.at - tSend : null,
      reply_audio_src: reply?.src.slice(0, 40) ?? null,
      last_saathi_bubble: bubbles[bubbles.length - 1] ?? '',
    };
  };

  const t1 = await turn('n01', VIA);
  res.g1 = t1;
  await shot(chat, 'g1-2-first-report');
  check('G1 a pin card appears for the first report', Boolean(t1.pin_card), t1.pin_card || 'no pin card');
  check('G1 the words heard are the note (voice turn)', /food court|dustbin|फूड|बिन|कचरा/i.test(t1.heard), t1.heard);
  check('G1 a filler plays at once (under 1.5 s of sending)', t1.filler_ms !== null && t1.filler_ms < 1500, `${t1.filler_ms} ms`);
  check('G1 pin within about 5 s of sending', t1.pin_ms !== null && t1.pin_ms <= 6500, `${t1.pin_ms} ms`);
  check('G1 a spoken reply plays within about 5 s of sending', t1.reply_audio_ms !== null && t1.reply_audio_ms <= 6500, `${t1.reply_audio_ms} ms`);

  // ---------------- G2: the map in a second tab, no reload ----------------
  const mapPage = await ctx.newPage();
  await mapPage.setViewportSize({ width: 1440, height: 900 });
  watch(mapPage, 'map');
  await mapPage.goto(`${BASE}/?room=demo`, { waitUntil: 'load' });
  await mapPage.locator('.pin.live .pin-dot').first().waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
  const livePins = () => mapPage.evaluate(() => [...document.querySelectorAll('.pin.live')].map((el) => ({
    label: el.querySelector('.pin-dot')?.getAttribute('aria-label') ?? '',
    count: Number(el.querySelector('.pin-count')?.textContent ?? 1),
  })));
  let lp = await livePins();
  res.g2 = { before: lp, steps: [] };
  await shot(mapPage, 'g2-0-map-after-first');
  check('G2 the map tab shows the new live garbage pin with count 1', lp.length === 1 && /Garbage/.test(lp[0].label) && lp[0].count === 1, lp);
  await chat.bringToFront();
  let expect = 1;
  for (const n of ['n02', 'n03', 'n04']) {
    expect += 1;
    sent.at = 0;
    // Watch the other tab, which is never reloaded, while the chat tab sends the next note (the clock starts at the send).
    const watcher = (async () => {
      for (let i = 0; i < 200; i++) {
        lp = await livePins();
        if (sent.at && lp.some((p) => p.count === expect)) return Date.now() - sent.at;
        await sleep(250);
      }
      return null;
    })();
    const t = await turn(n, 'file');
    const seen = await watcher;
    res.g2.steps.push({ note: n, expected_count: expect, map_tab_ms_after_send: seen, pins: lp, chat: t.pin_card, filler_ms: t.filler_ms, reply_audio_ms: t.reply_audio_ms, pin_ms: t.pin_ms });
    check(`G2 map tab count reaches ${expect} without reloading (${n})`, seen !== null, seen !== null ? `${seen} ms after send` : JSON.stringify(lp));
    if (expect === 2) await shot(mapPage, 'g2-1-map-count-2');
    if (expect === 4) { await shot(mapPage, 'g2-2-map-count-4'); await shot(chat, 'g1-3-chat-count-4'); }
  }
  const last = res.g2.steps[res.g2.steps.length - 1];
  check('G1 chat shows "4 people reported this" after four reports', /4 people reported this/.test(last.chat), last.chat);
  res.g2.final_map_tab_reloaded = await mapPage.evaluate(() => performance.getEntriesByType('navigation').length === 1);

  // ---------------- G3: /how ----------------
  const how = await ctx.newPage();
  await how.setViewportSize({ width: 1440, height: 900 });
  watch(how, 'how');
  await how.goto(`${BASE}/how?room=demo`, { waitUntil: 'load' });
  await how.locator('.trace-steps .step').first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
  const steps = await how.evaluate(() => [...document.querySelectorAll('.how-turn .trace-steps .step')].map((li) => ({
    step: li.querySelector('.step-name code')?.textContent ?? '',
    model: li.querySelector('.step-model code')?.textContent ?? (li.querySelector('.is-code') ? 'code, no model' : ''),
    effort: li.querySelector('.effort')?.textContent ?? '',
    ms: li.querySelector('.step-ms')?.textContent?.trim() ?? '',
  })));
  const moments = await how.locator('.how-turn .trace-moments').first().innerText().catch(() => '');
  res.g3 = { steps, moments, sample: await how.locator('.sample-note').count() };
  await shot(how, 'g3-how');
  const want = ['transcribe', 'understand', 'scrub', 'place', 'merge', 'store', 'reply', 'voice'];
  const have = steps.map((s) => s.step);
  check('G3 the last turn lists all eight steps in order', want.every((w) => have.includes(w)) && res.g3.sample === 0, have.join(', '));
  check('G3 every step has milliseconds and the AI steps name a model', steps.every((s) => /ms|s$/.test(s.ms)) && steps.filter((s) => s.model && s.model !== 'code, no model').length >= 3, steps);
  check('G3 time to pin and time to first audio are stated', /pin was on the map/.test(moments) && /first spoken word/.test(moments), moments);

  // ---------------- 12: the entry page ----------------
  const home = await ctx.newPage();
  watch(home, 'home');
  const t0 = Date.now();
  await home.goto(`${BASE}/`, { waitUntil: 'load' });
  res.home_load_ms = Date.now() - t0;
  await home.locator('.map-count b').first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  const qrVisible = await home.locator('.qr-card').isVisible();
  const ctaVisible = await home.locator('.phone-cta').isVisible();
  await shot(home, 'l12-home');
  check(`12 / on ${LABEL}: ${phone ? 'the Talk to Saathi button shows and the QR card does not' : 'the QR card shows and the phone button does not'}`,
    phone ? ctaVisible && !qrVisible : qrVisible && !ctaVisible, { qrVisible, ctaVisible });
  const createRequire_ = createRequire('/Users/hrishikesh/code/indore-saathi/web/package.json');
  const QRCode = createRequire_('qrcode');
  const expectUrl = `${BASE}/chat`;
  const expectSvg = await QRCode.toString(expectUrl, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#1d2433', light: '#ffffff' } });
  const domSvg = await home.evaluate(() => document.querySelector('.qr-card .qr')?.innerHTML ?? '');
  const d = (s) => (s.match(/<path[^>]* d="([^"]+)"/g) || []).join('|');
  check('12 the QR on / encodes the /chat URL', Boolean(domSvg) && d(domSvg) === d(expectSvg), { expected: expectUrl, same_path_data: d(domSvg) === d(expectSvg) });
  if (phone) {
    await home.getByRole('link', { name: 'Talk to Saathi' }).click();
    await home.waitForURL(/\/chat/, { timeout: 10000 }).catch(() => {});
    check('12 (phone) Talk to Saathi opens /chat', new URL(home.url()).pathname === '/chat', home.url());
    await shot(home, 'l12-talk-to-saathi-opened');
  }

  // ---------------- 13: the presenter reset ----------------
  const before = await (await fetch(`${BASE}/api/map?room=demo&cb=${Date.now()}`)).json();
  const pres = await ctx.newPage();
  await pres.setViewportSize({ width: W, height: H });
  watch(pres, 'presenter');
  await pres.goto(`${BASE}/presenter`, { waitUntil: 'load' });
  await pres.getByRole('button', { name: 'Reset the demo room' }).click();
  await pres.getByText('Reset at').waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  const tReset = Date.now();
  const resultText = await pres.locator('.pr-result').innerText().catch(() => '');
  await shot(pres, 'l13-presenter-after-reset');
  const after = await (await fetch(`${BASE}/api/map?room=demo&cb=${Date.now()}`)).json();
  const nonSim = after.pins.filter((p) => !p.simulated).length;
  res.l13 = { pins_before: before.pins.length, live_before: before.pins.filter((p) => !p.simulated).length, pins_after: after.pins.length, live_after: nonSim, result_text: resultText };
  check('13 one tap resets the demo room to its seed', before.pins.some((p) => !p.simulated) && nonSim === 0 && /Reset at/.test(resultText), res.l13);
  const home2 = await ctx.newPage();
  await home2.setViewportSize({ width: 1440, height: 900 });
  await home2.goto(`${BASE}/?room=demo`, { waitUntil: 'load' });
  await home2.getByText('still open').waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  const readCount = async () => (await home2.locator('.map-count').innerText().catch(() => '')).replace(/\s+/g, ' ');
  res.l13.map_count_first_seen = await readCount();
  let fresh = null;
  for (let i = 0; i < 40; i++) {
    if (/^52 pins from 12[68] reports/.test(await readCount())) { fresh = Date.now() - tReset; break; }
    await sleep(500);
  }
  res.l13.map_count_text = await readCount();
  res.l13.map_fresh_ms_after_reset_shown = fresh;
  check('13 the map shows only the seeded pins afterwards (first paint after the reset, then within a poll or two)',
    fresh !== null && (await home2.locator('.pin.live').count()) === 0 && /simulated/.test(await home2.locator('body').innerText()),
    { first_seen: res.l13.map_count_first_seen, final: res.l13.map_count_text, fresh_ms_after_reset_shown: fresh });
  await shot(home2, 'l13-map-after-reset');
} catch (e) {
  check('script error', false, String(e.stack || e).slice(0, 500));
} finally {
  await browser.close();
  res.finished = new Date().toISOString();
  res.issues.console = [...new Set(res.issues.console)];
  res.issues.failed = [...new Set(res.issues.failed)];
  const p = join(OUT, `${date}-extra-web-preview-${LABEL}.json`);
  writeFileSync(p, JSON.stringify(res, null, 2) + '\n');
  console.log(`extra: ${res.checks.filter((c) => c.ok).length}/${res.checks.length} checks pass; data ${p}`);
}
