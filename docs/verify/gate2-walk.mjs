#!/usr/bin/env node
// Gate 2 walk (DEMO.md G1 to G3 and 1 to 9) on the live production URL, with TYPED turns (the voice day cap is spent).
// Report-only: it resets only the `demo` room (the call the /presenter button makes), types the texts of test notes n01 and
// n02, drives /tour (its own `t-` sandbox), /official?room=demo and /memory?room=demo, and only reads /api/map for `city`.
//
//   node gate2-walk.mjs --size 1440x900 --label desktop --stamp 20261126-2223
//   node gate2-walk.mjs --size 390x844  --label phone   --stamp 20261126-2223   (the map tab for G2 is a desktop window)
//
// Writes docs/verify/gate2-<stamp>-<label>.json and JPGs docs/verify/img/gate2-<stamp>-<label>-*.jpg
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { launch } from '/Users/hrishikesh/code/indore-saathi/.claude/skills/kit/scripts/pw.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('url', 'https://indore-saathi.vercel.app');
const [W, H] = arg('size', '1440x900').split('x').map(Number);
const phone = W < 600;
const LABEL = arg('label', phone ? 'phone' : 'desktop');
const STAMP = arg('stamp', '20261126-2223');
const OUT = '/Users/hrishikesh/code/indore-saathi/docs/verify';
const IMG = join(OUT, 'img');
mkdirSync(IMG, { recursive: true });
const NOTE_TEXT = Object.fromEntries(JSON.parse(readFileSync('/Users/hrishikesh/code/indore-saathi/web/content/test-notes/notes.json', 'utf8')).map((n) => [n.id, n.text]));
const LAST = JSON.parse(readFileSync('/Users/hrishikesh/code/indore-saathi/web/content/seed/last-event.json', 'utf8'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const res = { url: BASE, size: `${W}x${H}`, label: LABEL, started: new Date().toISOString(), checks: [], issues: { console: [], failed: [] }, sampleDataNote: [], overflow: [] };
// status: pass | fail | deferred | info
const check = (line, id, status, detail, owner) => {
  res.checks.push({ line, id, status, detail, owner: owner || null });
  const d = typeof detail === 'string' ? detail : JSON.stringify(detail);
  console.log(`${status.toUpperCase().padEnd(8)} [${line}] ${id}: ${d.slice(0, 400)}`);
};
const ok = (c) => (c ? 'pass' : 'fail');
const shot = async (page, name, opts = {}) => {
  const rel = `img/gate2-${STAMP}-${LABEL}-${name}.jpg`;
  try { await page.screenshot({ path: join(OUT, rel), type: 'jpeg', quality: 70, ...opts }); } catch (e) { console.log('shot failed', name, String(e).slice(0, 100)); }
  return rel;
};
const watch = (page, tag) => {
  page.on('console', (m) => { if (m.type() === 'error') res.issues.console.push(`${tag}: ${m.text().slice(0, 200)}`); });
  page.on('pageerror', (e) => res.issues.console.push(`${tag} uncaught: ${String(e.message).slice(0, 200)}`));
  page.on('response', (r) => { if (r.status() >= 400) res.issues.failed.push(`${tag}: HTTP ${r.status()} ${r.url().slice(0, 140)}`); });
};
const sampleNote = async (page, tag) => {
  const txt = await page.evaluate(() => document.body.innerText).catch(() => '');
  const hit = /Sample data|played from sample data|No turn from this browser yet|sample data/i.exec(txt);
  res.sampleDataNote.push({ page: tag, hit: hit ? hit[0] : null });
  return hit ? hit[0] : null;
};
const overflow = async (page, tag) => {
  const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, bw: document.body.scrollWidth, iw: window.innerWidth })).catch(() => null);
  if (o) res.overflow.push({ page: tag, ...o, over: Math.max(o.sw, o.bw) > o.iw + 1 });
  return o;
};
const spend = async () => {
  try { const j = await (await fetch(`${BASE}/api/health`)).json(); return Object.fromEntries(j.spend.map((s) => [s.provider, s.today_usd])); } catch { return null; }
};
const snap = async (room) => {
  const j = await (await fetch(`${BASE}/api/map?room=${room}&cb=${Date.now()}`)).json();
  const pins = (j.pins || []).map((p) => [p.id, p.count, p.status, p.last_at, p.kind, !!p.simulated]).sort((a, b) => String(a[0]).localeCompare(String(b[0])));
  return { room, pins: pins.length, live: pins.filter((p) => !p[5]).length, sig: createHash('sha1').update(JSON.stringify(pins)).digest('hex').slice(0, 10) };
};
const mapJson = async (room) => (await fetch(`${BASE}/api/map?room=${room}&cb=${Date.now()}`)).json();
const liveFood = (j) => (j.pins || []).filter((p) => !p.simulated && /Food Court/i.test(p.place_name) && p.kind === 'garbage');

// Page-side instrumentation (as gate1-run.mjs): stream events from /api/turn (teed), audio element events, DOM arrivals.
const INSTRUMENT = () => {
  window.__ev = []; window.__aud = []; window.__dom = [];
  const of = window.fetch;
  window.fetch = async function (input, init) {
    const url = typeof input === 'string' ? input : input.url;
    const isTurn = url.includes('/api/turn') && ((init && init.method) || 'GET') === 'POST';
    if (isTurn) window.__ev.push({ t: Date.now(), type: 'fetch-start' });
    const r = await of.apply(this, arguments);
    if (isTurn) {
      window.__ev.push({ t: Date.now(), type: 'fetch-headers', status: r.status });
      const c = r.clone();
      (async () => {
        const rd = c.body.getReader(); const dec = new TextDecoder(); let buf = '';
        for (;;) {
          const { done, value } = await rd.read(); if (done) break;
          buf += dec.decode(value, { stream: true });
          let i;
          while ((i = buf.indexOf('\n')) >= 0) {
            const line = buf.slice(0, i); buf = buf.slice(i + 1);
            if (!line.trim()) continue;
            try {
              const e = JSON.parse(line);
              window.__ev.push({ t: Date.now(), type: e.type, step: e.step && e.step.step, ms: e.step && e.step.ms, model: e.step && e.step.model, timings: e.timings, count: e.pin && e.pin.count, merged: e.merged, audio: e.audio_url && String(e.audio_url).slice(0, 80), text: e.message && e.message.text && e.message.text.slice(0, 160) });
            } catch { /* partial line */ }
          }
        }
        window.__ev.push({ t: Date.now(), type: 'stream-closed' });
      })();
    }
    return r;
  };
  const origPlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    const el = this;
    if (!el.__hooked) {
      el.__hooked = true;
      for (const ev of ['playing', 'ended', 'error', 'loadedmetadata']) {
        el.addEventListener(ev, () => {
          const src = el.getAttribute('src') || el.currentSrc || '';
          if (src.startsWith('data:audio/wav')) return;
          window.__aud.push({ t: Date.now(), ev, src: src.slice(0, 90), dur: isFinite(el.duration) ? Math.round(el.duration * 100) / 100 : null });
        });
      }
    }
    return origPlay.apply(this, arguments);
  };
  new MutationObserver((muts) => {
    for (const m of muts) for (const n of m.addedNodes) {
      if (!(n instanceof Element)) continue;
      const pc = n.matches('.pin-card') ? [n] : [...n.querySelectorAll('.pin-card')];
      pc.forEach((x) => window.__dom.push({ t: Date.now(), kind: 'pin-card', text: x.innerText.replace(/\s+/g, ' ').slice(0, 240) }));
      const bs = n.matches('.bubble.saathi') ? [n] : [...n.querySelectorAll('.bubble.saathi')];
      bs.forEach((x) => window.__dom.push({ t: Date.now(), kind: 'saathi-bubble', text: x.innerText.replace(/\s+/g, ' ').slice(0, 240) }));
      const ts = n.matches('.typing') ? [n] : [...n.querySelectorAll('.typing')];
      ts.forEach(() => window.__dom.push({ t: Date.now(), kind: 'typing' }));
    }
  }).observe(document, { childList: true, subtree: true });
};

// One turn's timings, read from the instrumented page after `send()` started it.
const measure = async (page, tSend, scope = '') => {
  await page.waitForFunction((t) => window.__ev.some((e) => e.type === 'done' && e.t >= t), tSend, { timeout: 45000 }).catch(() => {});
  await sleep(700);
  const d = await page.evaluate(() => ({ ev: window.__ev, aud: window.__aud, dom: window.__dom }));
  const since = (x) => (x == null ? null : x - tSend);
  const evs = d.ev.filter((e) => e.t >= tSend);
  const first = (type) => evs.find((e) => e.type === type);
  const fillerPlay = d.aud.find((a) => a.ev === 'playing' && a.src.includes('/audio/fillers/') && a.t >= tSend);
  const replyPlay = d.aud.find((a) => a.ev === 'playing' && !a.src.includes('/audio/fillers/') && a.t >= tSend);
  const pinCard = d.dom.find((x) => x.kind === 'pin-card' && x.t >= tSend);
  const bubbles = d.dom.filter((x) => x.kind === 'saathi-bubble' && x.t >= tSend);
  const typing = d.dom.find((x) => x.kind === 'typing' && x.t >= tSend);
  const done = first('done');
  const cardText = (await page.locator(`${scope} .pin-card`.trim()).last().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const heard = await page.locator(`${scope} .row.citizen .heard`.trim()).last().innerText().catch(() => '');
  const lastBubble = (await page.locator(`${scope} .bubble.saathi`.trim()).last().innerText().catch(() => '')).replace(/\s+/g, ' ');
  return {
    heard, card: cardText, last_bubble: lastBubble,
    from_send_ms: {
      typing_indicator: since(typing && typing.t), filler_playing: since(fillerPlay && fillerPlay.t),
      pin_event: since(first('pin') && first('pin').t), pin_card_in_dom: since(pinCard && pinCard.t),
      reply_event: since(first('reply') && first('reply').t), reply_text_in_dom: since(bubbles.length ? bubbles[bubbles.length - 1].t : null),
      audio_event_arrives: since(first('audio') && first('audio').t), reply_audio_playing: since(replyPlay && replyPlay.t),
      done_event: since(done && done.t),
    },
    server_timings: done && done.timings,
    stream: evs.map((e) => ({ at: since(e.t), type: e.type, step: e.step, ms: e.ms, model: e.model, count: e.count, merged: e.merged })),
    saathi_bubbles: bubbles.map((b) => b.text),
  };
};

const mk = async (browser, w, h, mobile) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
  await ctx.addInitScript(INSTRUMENT);
  return ctx;
};
const lat2m = 110574, lon2m = (lat) => 111320 * Math.cos((lat * Math.PI) / 180);
const dist = (a, b) => Math.hypot((a.lat - b.lat) * lat2m, (a.lon - b.lon) * lon2m(a.lat));
const FOOD = { lat: 22.76305, lon: 75.88275 };

// ---------------------------------------------------------------- hand count of last-event.json (item 2 "done when")
const istHour = (iso) => new Date(Date.parse(iso) + 330 * 60_000).getUTCHours();
const hand = (() => {
  const by = (kind, place) => LAST.reports.filter((r) => r.kind === kind && r.place_id === place);
  const g = by('garbage', 'bcc-food-court'), s = by('safety', 'bcc-parking-road'), c = by('crowd', 'bcc-gate-2');
  const win = (arr) => { let best = { h: -1, n: -1 }; for (let h = 0; h < 24; h++) { const n = arr.filter((r) => { const x = istHour(r.at); return x === h || x === h + 1; }).length; if (n > best.n) best = { h, n }; } return best; };
  const peak = (arr) => { const m = {}; arr.forEach((r) => { const h = istHour(r.at); m[h] = (m[h] || 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1])[0]; };
  return {
    garbage_food_court: { n: g.length, sweepers_for_all: Math.ceil(g.length / 6), sweepers: Math.ceil(win(g).n / 6), busiest_2h_from: win(g), after_22_ist: g.filter((r) => istHour(r.at) >= 22).length },
    safety_parking_road: { n: s.length, first_hour_ist: s.length ? Math.min(...s.map((r) => istHour(r.at))) : null },
    crowd_gate_2: { n: c.length, volunteers: Math.ceil(c.length / 5), peak_hour_ist: peak(c) },
  };
})();
res.hand_count = hand;

// ================================================================= the walk
const sp0 = await spend();
res.spend_start = sp0;
res.rooms = {};
const browser = await launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
let ctxChat = null, chat = null, mapPage = null, mapCtx = null;
try {
  // ---- 0. reset demo, snapshot demo and city (read-only) before the tour
  const r0 = await fetch(`${BASE}/api/reset?room=demo`, { method: 'POST' });
  res.reset = { status: r0.status, body: await r0.json().catch(() => null) };
  await sleep(3500);
  const snapA = { demo: await snap('demo'), city: await snap('city') };
  res.snap_before_tour = snapA;
  console.log('reset', JSON.stringify(res.reset), 'snapA', JSON.stringify(snapA));

  // ============================================================== TOUR, lines 1 to 4 (own sandbox)
  try {
    const tctx = await mk(browser, W, H, phone);
    const tp = await tctx.newPage();
    watch(tp, 'tour');
    const reqs = [];
    tp.on('request', (r) => {
      const u = r.url();
      if (!u.startsWith(BASE + '/api/')) return;
      const q = /[?&]room=([^&]+)/.exec(u);
      let room = q ? decodeURIComponent(q[1]) : null;
      let body = null;
      try { const b = r.postDataBuffer(); body = b ? b.toString('latin1') : null; } catch { body = r.postData() || null; }
      if (!room && body) {
        const mm = /name="room"\r?\n\r?\n([^\r\n]+)/.exec(body);   // /api/turn is multipart form data
        if (mm) room = mm[1];
        else { try { room = JSON.parse(body).room || null; } catch { /* not json */ } }
      }
      reqs.push({ method: r.method(), path: u.replace(BASE, '').split('?')[0], room });
    });
    const t0 = Date.now();
    await tp.goto(`${BASE}/tour`, { waitUntil: 'commit' });
    const nextBtn = () => tp.locator('.tc-nav').getByRole('button', { name: /^Next/ }).first();
    await nextBtn().waitFor({ state: 'visible', timeout: 15000 });
    const tCard = Date.now() - t0;
    const wait2 = 2000 - (Date.now() - t0);
    if (wait2 > 0) await sleep(wait2);
    await shot(tp, 't1-card-at-2s');
    const cardText = (await tp.locator('.tour-card').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
    res.tour_room = (reqs.find((r) => r.path === '/api/reset') || {}).room || null;
    res.rooms.tour = res.tour_room;
    check('1', 'card within 2 s, problem in two lines, Next button', ok(tCard <= 2000 && /private/i.test(cardText) && /nobody sees/i.test(cardText) && /nothing is learned/i.test(cardText)), { ms_to_card_and_next: tCard, card: cardText.slice(0, 330) });
    const simAppeared = await tp.locator('.tour-map .pin.sim .pin-dot').first().waitFor({ state: 'attached', timeout: 15000 }).then(() => Date.now() - t0).catch(() => null);
    await sleep(Math.max(0, 5000 - (Date.now() - t0)));
    const hollow = await tp.evaluate(() => { const e = document.querySelector('.tour-map .pin.sim .pin-dot'); if (!e) return null; const cs = getComputedStyle(e); return { bg: cs.backgroundColor, border: cs.borderTopColor + ' ' + cs.borderTopWidth + ' ' + cs.borderTopStyle }; });
    const nSim = await tp.locator('.tour-map .pin.sim').count();
    // The camera's tilt, estimated: the screen spacing per metre north-south against east-west (about 1.0 top-down, about cos(pitch) when tilted), from the pins whose label is unique.
    let tilt = null;
    try {
      const j = await mapJson(res.tour_room);
      const dom = await tp.evaluate(() => [...document.querySelectorAll('.tour-map .pin')].map((el) => { const d = el.querySelector('.pin-dot'); const r = d.getBoundingClientRect(); return { label: d.getAttribute('aria-label'), x: r.x + r.width / 2, y: r.y + r.height / 2 }; }));
      const pts = [];
      for (const p of j.pins) {
        const m = dom.filter((d) => d.label && d.label.includes(p.summary) && d.label.includes(p.place_name));
        if (m.length === 1 && dom.filter((d) => d.label === m[0].label).length === 1) pts.push({ x: (p.lon * lon2m(22.7)), y: -p.lat * lat2m, sx: m[0].x, sy: m[0].y });
      }
      const reg = (k) => { const n = pts.length; if (n < 4) return null; const mx = pts.reduce((a, p) => a + p[k], 0) / n; const ms = pts.reduce((a, p) => a + p['s' + k], 0) / n; let num = 0, den = 0; pts.forEach((p) => { num += (p[k] - mx) * (p['s' + k] - ms); den += (p[k] - mx) ** 2; }); return num / den; };
      const sx = reg('x'), sy = reg('y');
      if (sx && sy) tilt = { matched_pins: pts.length, px_per_m_east: +sx.toFixed(4), px_per_m_south: +sy.toFixed(4), ratio_ns_over_ew: +(sy / sx).toFixed(2), est_pitch_deg: sy / sx < 1 ? Math.round((Math.acos(Math.min(1, sy / sx)) * 180) / Math.PI) : 0 };
    } catch (e) { tilt = { error: String(e).slice(0, 100) }; }
    res.tour_ch1 = { ms_card: tCard, ms_first_sim_pin: simAppeared, sim_pins: nSim, sim_dot_style: hollow, tilt_estimate: tilt };
    await shot(tp, 't1-map-settled-5s');
    check('1', 'map behind the card shows simulated pins drawn hollow', ok(nSim > 0 && hollow && /rgba\(\d+, \d+, \d+, 0\.\d+\)|transparent|rgba\(0, 0, 0, 0\)/.test(hollow.bg) && parseFloat(hollow.border.split(' ')[3]) >= 2), { sim_pins: nSim, first_appeared_ms: simAppeared, dot: hollow });
    check('1', 'map is tilted', tilt && tilt.ratio_ns_over_ew != null ? (tilt.ratio_ns_over_ew < 0.85 ? 'pass' : 'info') : 'info', { note: 'estimated from marker spacing, not read from the camera; judged by the screenshot t1-map-settled-5s', tilt });
    await sampleNote(tp, 'tour-ch1'); await overflow(tp, 'tour-ch1');

    // ---- chapter 2
    await nextBtn().click();
    await tp.getByRole('button', { name: 'Hold to talk' }).waitFor({ state: 'visible', timeout: 8000 });
    await sleep(800);
    const boxes = await tp.evaluate(() => { const f = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), vis: cs.visibility !== 'hidden' && cs.display !== 'none' }; }; return { chat: f('.tour-chat'), map: f('.tour-map') }; });
    await shot(tp, 't2-chat-opens');
    const sugg = await tp.locator('.suggest button').allInnerTexts().catch(() => []);
    res.tour_ch2 = { boxes, suggestions: sugg };
    const beside = !phone ? !!(boxes.chat && boxes.map && boxes.chat.vis && boxes.map.vis && boxes.chat.x >= boxes.map.x + boxes.map.w * 0.5) : !!(boxes.chat && boxes.chat.vis);
    check('2', phone ? 'the Saathi chat opens (phone: full screen until the first pin)' : 'the Saathi chat opens beside the map (phone frame)', ok(beside && (await tp.getByRole('button', { name: 'Hold to talk' }).isVisible())), boxes);
    check('2', 'a suggested line is offered; the first one is the Hinglish n01 text', ok(sugg.length >= 1 && /food court/i.test(sugg[0])), sugg);
    const tSend = Date.now();
    await tp.locator('.suggest button').first().click();
    await tp.locator('.tour-chat .pin-card').first().waitFor({ state: 'attached', timeout: 45000 }).catch(() => {});
    const m2 = await measure(tp, tSend, '.tour-chat');
    await shot(tp, 't2-reply-after-tap');
    res.tour_turn1 = m2;
    check('2', 'tapped line: filler at once ("Haan ji, sun liya...")', 'deferred', `deferred to after 00:00 IST (voice). A tapped line is a typed turn, so no filler: filler_playing=${m2.from_send_ms.filler_playing}`);
    check('2', 'tapped line: the reply plays within about 5 s in the same language', 'deferred', `deferred to after 00:00 IST (voice). Reply text in the chat after ${m2.from_send_ms.reply_text_in_dom} ms; pin card after ${m2.from_send_ms.pin_card_in_dom} ms; reply text: ${m2.last_bubble.slice(0, 200)}`);
    check('2', 'the reply came in text, in the language of the report (Hinglish)', ok(m2.card && m2.last_bubble && !/^\s*$/.test(m2.last_bubble)), { card: m2.card, reply: m2.last_bubble.slice(0, 220) });

    // ---- line 3: the pin
    await sleep(2500);
    const sbMap = await mapJson(res.tour_room);
    const fp = liveFood(sbMap);
    const dotInfo = await tp.evaluate(() => { const d = document.querySelector('.tour-map .pin.live .pin-dot'); if (!d) return null; const cs = getComputedStyle(d); return { label: d.getAttribute('aria-label'), bg: cs.backgroundColor, border: cs.borderTopColor }; });
    await shot(tp, 't3-pin-on-map');
    const garbageRgb = 'rgb(183, 121, 31)';
    const metres = fp[0] ? Math.round(dist(fp[0], FOOD)) : null;
    res.tour_ch2.pin = { api: fp.map((p) => ({ place: p.place_name, lat: p.lat, lon: p.lon, count: p.count, status: p.status })), metres_from_food_court_centre: metres, dom: dotInfo };
    check('3', 'the new pin is on the map at the food court, in the garbage colour', ok(fp.length === 1 && metres !== null && metres <= 120 && dotInfo && (dotInfo.bg.includes('183, 121, 31') || dotInfo.border.includes('183, 121, 31'))), { api_pin: res.tour_ch2.pin.api, metres_from_food_court_centre: metres, dom: dotInfo, expected_colour: garbageRgb });
    await sampleNote(tp, 'tour-ch2'); await overflow(tp, 'tour-ch2');

    // ---- chapter 3: Watch
    await nextBtn().click();
    await sleep(900);
    await shot(tp, 't4-ch3-before-watch');
    await tp.evaluate(() => { window.__mc = []; const f = () => { const e = document.querySelector('.merge-count .mc-n'); const v = e && e.textContent.trim(); const l = window.__mc[window.__mc.length - 1]; if (v && (!l || l.v !== v)) window.__mc.push({ t: Date.now(), v }); }; setInterval(f, 40); });
    const tW = Date.now();
    await tp.locator('.tc-nav button:text-is("Watch")').click();
    await tp.locator('.merge-count .mc-n:text-is("4")').waitFor({ state: 'attached', timeout: 90000 }).catch(() => {});
    await sleep(1200);
    const series = await tp.evaluate(() => window.__mc);
    await shot(tp, 't4-ch3-count-4');
    const cap = (await tp.locator('.tour-card').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
    const sb2 = await mapJson(res.tour_room);
    const fp2 = liveFood(sb2);
    const domPins = await tp.evaluate(() => [...document.querySelectorAll('.tour-map .pin.live')].filter((e) => /Garbage/i.test((e.querySelector('.pin-dot') || {}).getAttribute?.('aria-label') || '')).map((e) => Number((e.querySelector('.pin-count') || {}).textContent || 1)));
    res.tour_ch3 = { count_series: series.map((s) => ({ at_ms: s.t - tW, n: s.v })), api_food_pins: fp2.map((p) => ({ count: p.count, status: p.status })), dom_garbage_pins: domPins, caption: cap.slice(0, 700) };
    const nums = series.map((s) => Number(s.v));
    const strictUp = nums.length >= 4 && nums.slice(-4).every((v, i) => v === i + 1);
    check('4', 'Watch: the pin count goes 1, 2, 3, 4 on one pin', ok(strictUp && fp2.length === 1 && fp2[0].count === 4), { counter_series: nums, live_food_court_garbage_pins_in_sandbox: fp2.length, count: fp2[0] && fp2[0].count, dom_garbage_pin_counts: domPins });
    check('4', 'caption says merging is code: same kind, within 120 metres and 12 hours', ok(/merging is code/i.test(cap) && /120 m/i.test(cap) && /12 hours/i.test(cap)), cap.slice(0, 400));
    await sampleNote(tp, 'tour-ch3'); await overflow(tp, 'tour-ch3');

    // ---- chapter 4 (placeholder?) for the record
    await nextBtn().click().catch(() => {});
    await sleep(700);
    const ch4 = (await tp.locator('.tour-card').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
    await shot(tp, 't5-ch4');
    res.tour_ch4 = ch4.slice(0, 400);
    check('5-9', 'tour chapter 4 (and 5) built inside the tour', /next build/i.test(ch4) ? 'fail' : 'pass', { chapter4_card: ch4.slice(0, 260), note: 'lines 5 to 9 walked on /official and /memory with room=demo as the charter says' }, 'UI-2 (/tour chapters 4 and 5, expected in wave 2)');
    await overflow(tp, 'tour-ch4');

    // ---- the tour wrote nothing to demo or city
    const posts = reqs.filter((r) => r.method !== 'GET');
    const rooms = [...new Set(reqs.map((r) => r.room).filter(Boolean))];
    const snapB = { demo: await snap('demo'), city: await snap('city') };
    res.snap_after_tour = snapB;
    res.tour_requests = { posts: posts.map((p) => `${p.method} ${p.path} room=${p.room}`).slice(0, 40), rooms_touched: rooms, post_count: posts.length };
    check('always', 'the tour never wrote to demo or city', ok(posts.every((p) => p.room && p.room.startsWith('t-')) && snapA.demo.sig === snapB.demo.sig && snapA.city.sig === snapB.city.sig), { post_rooms: [...new Set(posts.map((p) => p.room))], all_rooms_seen_in_requests: rooms, demo_before_after: [snapA.demo.sig, snapB.demo.sig], city_before_after: [snapA.city.sig, snapB.city.sig], post_count: posts.length });
    await tctx.close();
  } catch (e) {
    check('1-4', 'tour walk error', 'fail', String(e.stack || e).slice(0, 600));
  }

  // ============================================================== G1 to G3 on /chat?room=demo (typed)
  ctxChat = await mk(browser, W, H, phone);
  chat = await ctxChat.newPage();
  watch(chat, 'chat');
  const tLoad = Date.now();
  await chat.goto(`${BASE}/chat?room=demo`, { waitUntil: 'load' });
  await chat.getByPlaceholder('Type what you see').waitFor({ state: 'visible', timeout: 15000 });
  res.chat_load_ms = Date.now() - tLoad;
  await shot(chat, 'g1-0-chat-open');
  await sampleNote(chat, 'chat-open'); await overflow(chat, 'chat-open');
  const typed = async (note) => {
    const tSend = Date.now();
    const box = chat.getByPlaceholder('Type what you see');
    await box.fill(NOTE_TEXT[note]); await box.press('Enter');
    await sleep(500);
    await shot(chat, `g1-${note}-a-just-sent`);
    const m = await measure(chat, tSend);
    await shot(chat, `g1-${note}-b-reply`);
    return { tSend, m };
  };
  const t1 = await typed('n01');
  res.n01 = t1.m;
  res.map_after_n01 = await mapJson('demo');
  const f1 = liveFood(res.map_after_n01);
  check('G1', 'n01 typed: pin card says first to report, garbage at BCC Food Court', ok(/Garbage/i.test(t1.m.card) && /Food Court/i.test(t1.m.card) && /first to report/i.test(t1.m.card)), t1.m.card);
  check('G1', 'n01 typed: server holds one live food-court garbage pin, count 1', ok(f1.length === 1 && f1[0].count === 1), f1.map((p) => ({ place: p.place_name, count: p.count })));
  check('G1', 'n01: a Hindi filler plays at once', 'deferred', `deferred to after 00:00 IST (voice). Typed turn, filler_playing=${t1.m.from_send_ms.filler_playing}`);
  check('G1', 'n01: the spoken reply starts within about 5 s', 'deferred', `deferred to after 00:00 IST (voice). Typed: pin card after ${t1.m.from_send_ms.pin_card_in_dom} ms, reply text after ${t1.m.from_send_ms.reply_text_in_dom} ms, done after ${t1.m.from_send_ms.done_event} ms`);

  // G2: second tab before n02 (a desktop window on the phone run)
  mapCtx = phone ? await mk(browser, 1440, 900, false) : ctxChat;
  mapPage = await mapCtx.newPage();
  await mapPage.setViewportSize({ width: 1440, height: 900 });
  watch(mapPage, 'map');
  await mapPage.goto(`${BASE}/?room=demo`, { waitUntil: 'load' });
  await mapPage.locator('.pin.live .pin-dot').first().waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
  await sleep(2500);
  const pinInfo = () => mapPage.evaluate(() => ({
    header: (document.querySelector('.map-count') || {}).innerText,
    live: [...document.querySelectorAll('.pin.live')].map((el) => {
      const dot = el.querySelector('.pin-dot'); const cs = getComputedStyle(dot); const r = dot.getBoundingClientRect();
      return { cls: el.className, label: dot.getAttribute('aria-label'), count: Number((el.querySelector('.pin-count') || {}).textContent || 1), bg: cs.backgroundColor, border: cs.borderTopColor + ' ' + cs.borderTopWidth + ' ' + cs.borderTopStyle, hasSimTag: !!el.querySelector('.pin-sim'), box: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
    }),
    sim: (() => { const e = document.querySelector('.pin.sim .pin-dot'); if (!e) return null; const cs = getComputedStyle(e); return { cls: e.parentElement.className, bg: cs.backgroundColor, border: cs.borderTopColor + ' ' + cs.borderTopWidth + ' ' + cs.borderTopStyle }; })(),
  }));
  res.map_before_n02 = await pinInfo();
  await mapPage.evaluate(() => { window.__noReloadToken = Math.random().toString(36).slice(2); window.__g2 = { seen: [], status: [] }; setInterval(() => { const live = [...document.querySelectorAll('.pin.live')].filter((e) => /Food Court/i.test((e.querySelector('.pin-dot') || {}).getAttribute?.('aria-label') || '')); const c = live.length ? Number((live[0].querySelector('.pin-count') || {}).textContent || 1) : 0; const last = window.__g2.seen[window.__g2.seen.length - 1]; if (!last || last.c !== c) window.__g2.seen.push({ t: Date.now(), c, n: live.length }); const st = live.length ? ['s-open', 's-assigned', 's-closed'].find((k) => live[0].classList.contains(k)) || 'unknown' : 'none'; const ls = window.__g2.status[window.__g2.status.length - 1]; if (!ls || ls.s !== st) window.__g2.status.push({ t: Date.now(), s: st }); }, 40); });
  await shot(mapPage, 'g2-0-map-before-n02-count1');
  const bb = res.map_before_n02.live.find((l) => /Food Court/i.test(l.label || ''));
  const tokenBefore = await mapPage.evaluate(() => window.__noReloadToken);
  check('G2', 'second tab, opened before n02, shows the live food-court garbage pin at count 1', ok(!!bb && bb.count === 1), bb ? { label: bb.label, count: bb.count, cls: bb.cls } : res.map_before_n02.live);

  await chat.bringToFront();
  const t2 = await typed('n02');
  res.n02 = t2.m;
  res.map_after_n02 = await mapJson('demo');
  const f2 = liveFood(res.map_after_n02);
  check('G1', 'n02 typed: the card says 2 people reported this', ok(/2 people reported this/.test(t2.m.card)), t2.m.card);
  check('G1', 'n02 typed: one live food-court garbage pin, count 2 (merged, not a second pin)', ok(f2.length === 1 && f2[0].count === 2 && (res.map_after_n02.pins || []).filter((p) => !p.simulated).length === 1), { food: f2.map((p) => p.count), live_total: (res.map_after_n02.pins || []).filter((p) => !p.simulated).length });
  await mapPage.waitForFunction(() => window.__g2.seen.some((s) => s.c === 2), null, { timeout: 15000 }).catch(() => {});
  const g2 = await mapPage.evaluate(() => ({ seen: window.__g2.seen, token: window.__noReloadToken, navEntries: performance.getEntriesByType('navigation').length }));
  const sawTwo = g2.seen.find((s) => s.c === 2);
  res.g2 = { token_same: g2.token === tokenBefore, navEntries: g2.navEntries, seen: g2.seen.map((s) => ({ at_ms_after_n02_send: s.t - t2.tSend, count: s.c, pins: s.n })), count2_ms_after_send: sawTwo ? sawTwo.t - t2.tSend : null };
  await sleep(300);
  res.map_after_n02_dom = await pinInfo();
  await shot(mapPage, 'g2-1-map-after-n02-count2');
  const ba = res.map_after_n02_dom.live.find((l) => /Food Court/i.test(l.label || ''));
  if (ba) await shot(mapPage, 'g2-1b-pin-crop-after', { clip: { x: Math.max(0, ba.box.x - 140), y: Math.max(0, ba.box.y - 110), width: 320, height: 240 } });
  check('G2', 'the badge goes 1 to 2 on the second tab within a few seconds, without a reload', ok(!!sawTwo && g2.token === tokenBefore && g2.navEntries === 1 && sawTwo.t - t2.tSend <= 12000), { count2_ms_after_send: res.g2.count2_ms_after_send, token_same: res.g2.token_same });
  check('G2', 'the live pin is filled (not a hollow simulated ring), topmost, readable', ok(!!ba && /live/.test(ba.cls) && !/sim/.test(ba.cls) && !ba.hasSimTag && !/rgba\(0, 0, 0, 0\)/.test(ba.bg)), { live: ba && { cls: ba.cls, bg: ba.bg, border: ba.border }, simulated_for_contrast: res.map_after_n02_dom.sim });
  // topmost: nothing else covers the dot's centre
  const top = ba ? await mapPage.evaluate((b) => { const el = document.elementFromPoint(b.x + b.w / 2, b.y + b.h / 2); return el ? { tag: el.tagName, cls: el.className && String(el.className).slice(0, 60), inPin: !!el.closest('.pin.live'), label: (el.closest('.pin-dot, .pin') || {}).getAttribute?.('aria-label') || null } : null; }, ba.box) : null;
  check('G2', 'the pin dot is the element on top at its centre (not covered by another marker)', ok(!!top && top.inPin), top);
  await sampleNote(mapPage, 'map'); await overflow(mapPage, 'map');

  // G3
  const how = await ctxChat.newPage();
  await how.setViewportSize({ width: W, height: H });
  watch(how, 'how');
  await how.goto(`${BASE}/how?room=demo`, { waitUntil: 'load' });
  await how.locator('.trace-steps .step').first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
  const steps = await how.evaluate(() => [...document.querySelectorAll('.how-turn .trace-steps .step')].map((li) => ({
    step: (li.querySelector('.step-name code') || {}).textContent || '',
    model: (li.querySelector('.step-model code') || {}).textContent || (li.querySelector('.is-code') ? 'code, no model' : ''),
    effort: (li.querySelector('.effort') || {}).textContent || '',
    ms: ((li.querySelector('.step-ms') || {}).textContent || '').trim(),
  })));
  const moments = (await how.locator('.how-turn .trace-moments').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const head = (await how.locator('.turn-card').first().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 500);
  const sampleNoteCount = await how.locator('.sample-note').count();
  res.g3 = { steps, moments, card_head: head, sample_note: sampleNoteCount };
  await shot(how, 'g3-how');
  await sampleNote(how, 'how'); await overflow(how, 'how');
  const have = steps.map((s) => s.step);
  const typedWant = ['understand', 'scrub', 'place', 'merge', 'store', 'reply'];
  const missingTyped = typedWant.filter((w) => !have.includes(w));
  check('G3', '/how: the last turn lists understand, scrub, place, merge, store, reply, each with model and ms', ok(missingTyped.length === 0 && steps.every((s) => /\d/.test(s.ms)) && sampleNoteCount === 0), { steps: steps.map((s) => `${s.step}:${s.model}:${s.effort}:${s.ms}`).join(' | '), missing: missingTyped });
  check('G3', '/how: transcribe and voice steps', have.includes('transcribe') && have.includes('voice') ? 'pass' : 'deferred', `deferred to after 00:00 IST (voice). Steps present: ${have.join(', ')}`);
  check('G3', '/how: time to pin shown', ok(/pin was on the map/i.test(moments)), moments);

  // ============================================================== OFFICIAL, lines 5 to 7 (room demo)
  const octx = await mk(browser, W, H, phone);
  const op = await octx.newPage();
  watch(op, 'official');
  const sp1 = await spend();
  const tOff = Date.now();
  await op.goto(`${BASE}/official?room=demo`, { waitUntil: 'load' });
  await op.locator('.queue-list .qc-li').first().waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
  const qLoad = Date.now() - tOff;
  await sleep(1500);
  const qTop = await op.evaluate(() => [...document.querySelectorAll('.queue-list')].map((ol) => [...ol.querySelectorAll('.qc-li')].slice(0, 4).map((li) => li.innerText.replace(/\s+/g, ' ').slice(0, 160)))).catch(() => []);
  const firstText = (await op.locator('.queue-list .qc-li').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const planOnTop = (await op.locator('.plan').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  await shot(op, 'l5-0-queue');
  res.official = { queue_load_ms: qLoad, queue_top4: qTop[0], first_card: firstText, plan_card_text: planOnTop.slice(0, 400) };
  check('5', 'the dashboard opens with the queue, the merged garbage pin (2 reports, live) at the top', ok(/Food Court/i.test(firstText) && !/simulated/i.test(firstText) && /2 reports/.test(firstText)), { first_card: firstText, top4: qTop[0] });
  check('5', 'the plan card sits at the top of the queue, unasked', ok(/Ready before anyone asked/i.test(planOnTop)), planOnTop.slice(0, 200));
  await sampleNote(op, 'official'); await overflow(op, 'official');
  // open the pin: wide = open already, narrow = tap the card
  if (!(await op.locator('.pd-assign').first().isVisible().catch(() => false))) await op.locator('.queue-list .qc-li:first-child .qc').first().click();
  await op.locator('.pd-assign').first().waitFor({ state: 'visible', timeout: 10000 });
  const teamVal = await op.locator('.pd-select').first().inputValue().catch(() => null);
  await op.locator('.pd-assign').first().scrollIntoViewIfNeeded().catch(() => {});
  await shot(op, 'l5-1-detail-before-assign');
  const tAssign = Date.now();
  await op.locator('.pd-assign').first().click();
  await op.getByText('Assigned to', { exact: false }).first().waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
  const assignedMs = Date.now() - tAssign;
  await op.locator('.rm-pin.s-assigned .rm-dot').first().waitFor({ state: 'attached', timeout: 15000 }).catch(() => {});
  await sleep(600);
  await shot(op, 'l5-2-assigned');
  await mapPage.waitForFunction(() => window.__g2.status.some((s) => s.s === 's-assigned'), null, { timeout: 15000 }).catch(() => {});
  const st1 = await mapPage.evaluate(() => window.__g2.status);
  await shot(mapPage, 'l5-3-public-map-assigned');
  const dashAssigned = await op.locator('.rm-pin.s-assigned').count();
  const assignedMsg = (await op.locator('.pd-state').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  res.l5 = { team_prefilled: teamVal, assign_ms: assignedMs, state_text: assignedMsg, public_map_status_series: st1.map((s) => ({ at_ms_after_assign: s.t - tAssign, s: s.s })), dashboard_assigned_markers: dashAssigned };
  const mapSawAssigned = st1.find((s) => s.s === 's-assigned');
  check('5', 'Assign: the team is prefilled (Sanitation) and pressing it assigns', ok(teamVal === 'Sanitation' && /Assigned to/i.test(assignedMsg)), { team: teamVal, state: assignedMsg });
  check('5', 'the pin turns "assigned" on the map (dashboard map and /?room=demo, never reloaded)', ok(dashAssigned > 0 && !!mapSawAssigned), { dashboard_markers: dashAssigned, public_map_ms_after_press: mapSawAssigned ? mapSawAssigned.t - tAssign : null });

  // line 6: close with the sample photo
  await op.getByRole('button', { name: 'Use sample photo' }).scrollIntoViewIfNeeded().catch(() => {});
  await op.getByRole('button', { name: 'Use sample photo' }).click();
  await op.locator('img[alt="Sample close photo"]').first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  await op.getByPlaceholder('Bins emptied and the area swept').fill('Bins emptied and the area swept');
  await shot(op, 'l6-0-close-form');
  const tClose = Date.now();
  await op.locator('.pd-close').first().click();
  await op.getByText('Closed as fixed', { exact: false }).first().waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
  await op.locator('img[alt="The official’s close photo"]').first().waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
  await op.locator('.rm-pin.s-closed .rm-dot').first().waitFor({ state: 'attached', timeout: 15000 }).catch(() => {});
  await sleep(600);
  const closedState = (await op.locator('.pd-state').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const doneNote = (await op.locator('.pd-done').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  await shot(op, 'l6-1-closed');
  await mapPage.waitForFunction(() => window.__g2.status.some((s) => s.s === 's-closed'), null, { timeout: 15000 }).catch(() => {});
  const st2 = await mapPage.evaluate(() => window.__g2.status);
  await shot(mapPage, 'l6-2-public-map-closed');
  const sawClosed = st2.find((s) => s.s === 's-closed');
  const dashPhoto = await op.locator('img[alt="The official’s close photo"]').count();
  // the citizen's thread (the chat page from G1, never reloaded)
  await chat.bringToFront();
  const threadSeen = await chat.waitForFunction(() => !!document.querySelector('img[alt="Photo of the fix"]'), null, { timeout: 25000 }).then(() => true).catch(() => false);
  let reloaded = false;
  if (!threadSeen) { await chat.reload({ waitUntil: 'load' }); reloaded = true; await chat.locator('img[alt="Photo of the fix"]').first().waitFor({ state: 'attached', timeout: 10000 }).catch(() => {}); }
  const tThread = Date.now() - tClose;
  const thread = await chat.evaluate(() => [...document.querySelectorAll('.row.official')].map((r) => { const im = r.querySelector('img[alt="Photo of the fix"]'); const a = r.querySelector('.bubble-img'); const cs = im ? getComputedStyle(im) : null; const ca = a ? getComputedStyle(a) : null; const rc = im ? im.getBoundingClientRect() : null; return { text: r.innerText.replace(/\s+/g, ' '), img: im ? { w: Math.round(rc.width), h: Math.round(rc.height), radius_img: cs.borderRadius, radius_wrap: ca && ca.borderRadius, natural: [im.naturalWidth, im.naturalHeight], isDataOrUrl: im.src.slice(0, 30) } : null }; }));
  await chat.evaluate(() => { const i = document.querySelector('img[alt="Photo of the fix"]'); if (i) i.scrollIntoView({ block: 'center' }); });
  await sleep(500);
  await shot(chat, 'l6-3-citizen-thread-fixed');
  res.l6 = { close_state: closedState, done_note: doneNote, public_map_status_series: st2.map((s) => ({ at_ms_after_close: s.t - tClose, s: s.s })), dashboard_close_photo_imgs: dashPhoto, thread, thread_seen_without_reload: threadSeen, reloaded, ms_close_to_thread: tThread };
  check('6', 'Close with "Use sample photo" and a note: the pin turns closed (dashboard and public map)', ok(/Closed as fixed|Closed/i.test(closedState) && !!sawClosed), { state: closedState, notified: doneNote, public_map_ms_after_press: sawClosed ? sawClosed.t - tClose : null });
  check('6', 'the photo shows on the dashboard', ok(dashPhoto >= 1), { close_photo_imgs: dashPhoto });
  const fixedMsg = thread.find((t) => t.img);
  const hasFixedWord = !!fixedMsg && /\bFixed\b/i.test(fixedMsg.text);
  const hasHindiFixed = !!fixedMsg && /ठीक/.test(fixedMsg.text);
  check('6', 'that user\'s chat thread shows the closing notice with the official\'s photo (within one poll)', ok(!!fixedMsg && tThread <= 25000 && !reloaded), { seen_in_open_chat_without_reload: threadSeen, ms_after_close: tThread, notice: fixedMsg && fixedMsg.text.slice(0, 200) });
  check('6', 'the notice reads "Fixed" (the word the DEMO line names)', ok(hasFixedWord), { notice: fixedMsg && fixedMsg.text.slice(0, 200), hindi_notice_instead: hasHindiFixed, why: 'the notice language follows the latest report on the pin: n02 is Hindi, so the notice is Hindi (web/server/officials/notices.ts, noticeLang: en is English, everything else Hindi)' }, 'DEMO.md wording (Coordinator) or API-1 (notices)');
  check('6', 'the photo in the thread is a rounded thumbnail', ok(!!fixedMsg && fixedMsg.img && (parseFloat(fixedMsg.img.radius_img) > 0 || parseFloat(fixedMsg.img.radius_wrap) > 0) && fixedMsg.img.w <= 360), fixedMsg && fixedMsg.img);
  // the public map carries no photo, reporter or raw text
  const mapRaw = await (await fetch(`${BASE}/api/map?room=demo&cb=${Date.now()}`)).text();
  const mj = JSON.parse(mapRaw);
  const pinKeys = [...new Set((mj.pins || []).flatMap((p) => Object.keys(p)))].sort();
  const leaks = [...mapRaw.matchAll(/photo|reporter|"user"|"text"|"raw|image|data:image|transcript|thread:/gi)].map((m) => m[0]);
  const liveClosed = (mj.pins || []).filter((p) => !p.simulated);
  res.l6.public_map = { pin_keys: pinKeys, leak_grep_hits: [...new Set(leaks)], live_pins: liveClosed.map((p) => ({ kind: p.kind, place: p.place_name, status: p.status, count: p.count })), bytes: mapRaw.length };
  const rawHit = [NOTE_TEXT.n01, NOTE_TEXT.n02].some((t) => mapRaw.includes(t) || mapRaw.includes(t.slice(0, 30)));
  res.l6.public_map.raw_note_text_present = rawHit;
  check('6', '/api/map?room=demo carries no photo, reporter or raw text (fetched and grepped; the pin summary is the AI summary, public by design)', ok(!rawHit && leaks.length === 0 && !pinKeys.some((k) => /photo|user|reporter|text|image/i.test(k))), { pin_keys: pinKeys, grep_hits: [...new Set(leaks)] });

  // line 7: ask
  await op.bringToFront();
  const ask = op.locator('.ask-input').first();
  await ask.scrollIntoViewIfNeeded().catch(() => {});
  await ask.fill('What is urgent near the venue?');
  const tAsk = Date.now();
  await ask.press('Enter');
  await op.locator('.ask-tools').first().waitFor({ state: 'visible', timeout: 90000 }).catch(() => {});
  const askMs = Date.now() - tAsk;
  await sleep(500);
  await op.locator('.ask-answer').first().scrollIntoViewIfNeeded().catch(() => {});
  await sleep(300);
  await shot(op, 'l7-ask-answer');
  const askData = await op.evaluate(() => ({
    answer: (document.querySelector('.ask-a') || {}).innerText || '',
    tools: [...document.querySelectorAll('.ask-tool')].map((li) => ({ name: (li.querySelector('.ask-tool-name') || {}).textContent, input: (li.querySelector('.ask-tool-in') || {}).textContent, out: (li.querySelector('.ask-tool-out') || {}).innerText })),
    meta: (document.querySelector('.ask-meta') || {}).innerText || '',
  }));
  res.l7 = { ms: askMs, ...askData };
  check('7', 'Ask "What is urgent near the venue?": the answer names open pins near the venue with counts', ok(askData.answer.length > 20 && /\d/.test(askData.answer)), { answer: askData.answer.slice(0, 500) });
  check('7', 'the tool calls are shown as chips (name, input, result summary)', ok(askData.tools.length >= 1 && askData.tools.every((t) => t.name && t.out)), askData.tools.map((t) => `${t.name}(${(t.input || '').slice(0, 60)}) -> ${(t.out || '').replace(/\s+/g, ' ').slice(0, 100)}`));
  check('7', 'the model and effort are shown', ok(/sonnet|claude/i.test(askData.meta)), askData.meta.replace(/\s+/g, ' '));
  await sampleNote(op, 'official-after-ask'); await overflow(op, 'official-after-ask');
  await octx.close();

  // ============================================================== MEMORY, lines 8 and 9 (room demo)
  const mctx = await mk(browser, W, H, phone);
  const mp = await mctx.newPage();
  watch(mp, 'memory');
  await mp.goto(`${BASE}/memory?room=demo`, { waitUntil: 'load' });
  await mp.locator('.mv-clock .mv-time').first().waitFor({ state: 'attached', timeout: 25000 }).catch(() => {});
  const series8 = [];
  const marks = { m1: false, m2: false, m3: false };
  const hm = (s) => { const m = /(\d\d):(\d\d)/.exec(s || ''); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
  const tMem = Date.now();
  let lastT = null;
  for (let i = 0; i < 130; i++) {
    const clock = await mp.locator('.mv-time').first().innerText().catch(() => null);
    const tally = (await mp.locator('.mv-tally').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
    const pins = await mp.locator('.mv-stage .rm-pin').count().catch(() => 0);
    const replayBtn = await mp.getByRole('button', { name: 'Replay' }).isVisible().catch(() => false);
    series8.push({ at_ms: Date.now() - tMem, clock, pins, tally: tally.slice(0, 200), replayBtn });
    const mins = hm(clock);
    if (mins != null) {
      if (!marks.m1 && mins >= 19 * 60 + 30) { marks.m1 = true; await shot(mp, 'l8-0-replay-1930'); }
      if (!marks.m2 && mins >= 22 * 60 + 10) { marks.m2 = true; await shot(mp, 'l8-1-replay-2210'); }
      lastT = mins;
    }
    if (replayBtn && series8.length > 25) break;
    await sleep(250);
  }
  await sleep(500);
  await shot(mp, 'l8-2-replay-end');
  const clocks = series8.map((s) => hm(s.clock)).filter((x) => x != null);
  const monotone = clocks.every((c, i) => i === 0 || c >= clocks[i - 1]);
  const pinsGrow = series8.map((s) => s.pins);
  // the food court garbage tally at the last sample before 22:00 and the last sample overall
  const tallyNum = (s) => { const m = /Garbage at BCC Food Court\s*(\d+)/i.exec(s.tally || ''); return m ? Number(m[1]) : null; };
  const before22 = [...series8].reverse().find((s) => hm(s.clock) != null && hm(s.clock) < 22 * 60 && tallyNum(s) != null);
  const after = [...series8].reverse().find((s) => tallyNum(s) != null);
  const at22 = series8.find((s) => hm(s.clock) != null && hm(s.clock) >= 22 * 60 && tallyNum(s) != null);
  res.l8 = { clock_start: clocks[0], clock_end: clocks[clocks.length - 1], samples: series8.length, clock_monotone: monotone, markers_over_time: pinsGrow.filter((_, i) => i % 6 === 0), food_court_garbage_tally: { last_before_22_00: before22 && { clock: before22.clock, n: tallyNum(before22) }, first_at_or_after_22_00: at22 && { clock: at22.clock, n: tallyNum(at22) }, end: after && { clock: after.clock, n: tallyNum(after) } }, final_tally_text: (series8[series8.length - 1] || {}).tally };
  const mem = await (await fetch(`${BASE}/api/memory?room=demo`)).json();
  const rp = mem.replay || [];
  res.l8.api = { replay_reports: rp.length, ordered: rp.every((r, i) => i === 0 || Date.parse(r.at) >= Date.parse(rp[i - 1].at)), first_at: rp[0] && rp[0].at, last_at: rp[rp.length - 1] && rp[rp.length - 1].at, keys: rp[0] && Object.keys(rp[0]) };
  check('8', 'Replay: the past event\'s reports appear in time order with a clock', ok(rp.length > 20 && res.l8.api.ordered && monotone && clocks.length > 20 && Math.max(...pinsGrow) > Math.min(...pinsGrow)), { clock: `${clocks[0]} to ${clocks[clocks.length - 1]} minutes of day`, replay_reports: rp.length, markers_min_max: [Math.min(...pinsGrow), Math.max(...pinsGrow)], samples: series8.length });
  const bunch = hand.garbage_food_court;
  check('8', 'garbage bunches at the food court after 22:00', ok(!!before22 && !!after && tallyNum(after) > tallyNum(before22) * 2 || (!!after && tallyNum(after) >= 20)), { tally_last_sample_before_22: before22 && { clock: before22.clock, n: tallyNum(before22) }, tally_at_end: after && { clock: after.clock, n: tallyNum(after) }, hand_count_of_last_event_json: bunch });
  await sampleNote(mp, 'memory'); await overflow(mp, 'memory');
  // plan card
  await mp.getByText('Ready before anyone asked').first().waitFor({ state: 'visible', timeout: 30000 }).catch(async () => { await mp.getByRole('button', { name: 'Skip to the plan' }).click().catch(() => {}); });
  await mp.locator('.plan').first().scrollIntoViewIfNeeded().catch(() => {});
  await sleep(600);
  await shot(mp, 'l9-0-plan');
  const plan = await mp.evaluate(() => ({
    title: (document.querySelector('.plan-title') || {}).innerText,
    when: (document.querySelector('.plan-when') || {}).innerText,
    kicker: (document.querySelector('.plan-kicker') || {}).innerText,
    items: [...document.querySelectorAll('.plan-item')].map((li) => ({ num: (li.querySelector('.plan-num') || {}).innerText, line: (li.querySelector('.plan-line') || {}).innerText, evidence: (li.querySelector('.plan-evidence') || {}).innerText, rule: (li.querySelector('.plan-rule') || {}).innerText })),
    wording: (document.querySelector('.plan-wording p') || {}).innerText,
    tag: (document.querySelector('.plan-tag') || {}).innerText,
    model: (document.querySelector('.plan-model') || {}).innerText,
  }));
  res.l9 = { plan, api_items: ((mem.plan || {}).items || []).map((it) => ({ number: it.number, text: it.text, basis: it.basis })), api_wording_source: (mem.plan || {}).wording_source };
  const txt = (it) => `${it.num} ${it.line}`.replace(/\s+/g, ' ');
  const lines = plan.items.map(txt);
  const has = (re) => lines.some((l) => re.test(l));
  check('9', 'plan item: 4 extra sweepers at BCC Food Court from 22:00', ok(has(/4.*sweepers?.*BCC Food Court.*22:00/i)), lines);
  check('9', 'plan item: lights checked on BCC Parking Road, 1 patrol from 21:00', ok(has(/lights.*BCC Parking Road/i) && has(/1.*patrol.*21:00/i) || has(/lights.*BCC Parking Road.*1 patrol.*21:00/i)), lines);
  check('9', 'plan item: 2 volunteers at BCC Gate 2 from 18:00', ok(has(/2.*volunteers?.*BCC Gate 2.*18:00/i)), lines);
  check('9', 'each item shows the count it rests on and its rule', ok(plan.items.length >= 3 && plan.items.every((it) => it.evidence && /\d/.test(it.evidence) && it.rule)), plan.items.map((it) => `${it.num}: ${it.evidence} | Rule: ${it.rule}`));
  check('9', 'the AI wording is shown with its tag ("worded by AI, numbers counted in code" or "template")', ok(!!plan.wording && /Worded by AI|Plain template/i.test(plan.tag || '')), { tag: plan.tag, model: plan.model, wording: (plan.wording || '').slice(0, 400) });
  check('9', 'plan numbers match a hand count of last-event.json (23 garbage in the busiest 2 hours from 22:00 -> 4, 6 safety -> lights plus 1 patrol, 10 crowd -> 2)', ok(hand.garbage_food_court.busiest_2h_from.n === 23 && hand.garbage_food_court.busiest_2h_from.h === 22 && hand.garbage_food_court.sweepers === 4 && hand.safety_parking_road.n === 6 && hand.crowd_gate_2.n === 10 && hand.crowd_gate_2.volunteers === 2), hand);
  // accept
  const tAcc = Date.now();
  await mp.getByRole('button', { name: 'Accept the plan' }).click();
  await mp.getByText('Accepted at', { exact: false }).first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  await sleep(400);
  const accText = (await mp.locator('.plan-accepted').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const okTags = await mp.locator('.plan-ok').count();
  await mp.locator('.plan').first().scrollIntoViewIfNeeded().catch(() => {});
  await shot(mp, 'l9-1-accepted');
  res.l9.accepted = { text: accText, per_item_accepted_tags: okTags, ms: Date.now() - tAcc, now_ist: new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }) };
  check('9', 'Accept: the plan shows accepted with the time, each item tagged accepted', ok(/Accepted at/i.test(accText) && okTags === plan.items.length), res.l9.accepted);
  await sampleNote(mp, 'memory-after'); await overflow(mp, 'memory-after');
  await mctx.close();
} catch (e) {
  check('script', 'script error', 'fail', String(e.stack || e).slice(0, 800));
} finally {
  res.spend_end = await spend();
  await browser.close().catch(() => {});
  res.finished = new Date().toISOString();
  res.issues.console = [...new Set(res.issues.console)];
  res.issues.failed = [...new Set(res.issues.failed)];
  const p = join(OUT, `gate2-${STAMP}-${LABEL}.json`);
  writeFileSync(p, JSON.stringify(res, null, 2) + '\n');
  const c = (s) => res.checks.filter((x) => x.status === s).length;
  console.log(`gate2 ${LABEL}: pass ${c('pass')}, fail ${c('fail')}, deferred ${c('deferred')}, info ${c('info')}; data ${p}`);
  console.log('console errors:', JSON.stringify(res.issues.console), '| failed:', JSON.stringify(res.issues.failed));
  console.log('sample-data notes:', JSON.stringify(res.sampleDataNote.filter((s) => s.hit)), '| overflow:', JSON.stringify(res.overflow.filter((o) => o.over)));
  console.log('spend start/end:', JSON.stringify(res.spend_start), JSON.stringify(res.spend_end));
}
