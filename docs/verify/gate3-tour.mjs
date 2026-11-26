#!/usr/bin/env node
// Gate 3 walk of the judges' tour (DEMO.md lines 1 to 11) on the live production URL, WITH VOICE in chapter 2.
// Report-only. The tour makes its own `t-` sandbox room, so this never writes to `demo` or `city` (it proves that too).
// Chapter 2 uses the real hold-to-talk button: Chromium runs with a fake microphone that plays the test note n01
// (0.5 s of silence first); the script holds the button for the length of the note and lets go. The clock for every
// "from send" number starts when the finger lets go.
//
//   node gate3-tour.mjs --size 1440x900 --label desktop --wav /path/n01.wav --dur 4.9
//   node gate3-tour.mjs --size 390x844  --label phone   --wav /path/n01.wav --dur 4.9
//
// Writes docs/verify/gate3-tour-<stamp>-<label>.json and JPGs docs/verify/img/gate3-tour-<stamp>-<label>-*.jpg
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { launch } from '/Users/hrishikesh/code/indore-saathi/.claude/skills/kit/scripts/pw.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('url', 'https://indore-saathi.vercel.app');
const [W, H] = arg('size', '1440x900').split('x').map(Number);
const phone = W < 600;
const LABEL = arg('label', phone ? 'phone' : 'desktop');
const STAMP = arg('stamp', '20261127-0300');
const WAV = arg('wav', '');
const DUR = Number(arg('dur', '4.9'));
const OUT = '/Users/hrishikesh/code/indore-saathi/docs/verify';
const IMG = join(OUT, 'img');
mkdirSync(IMG, { recursive: true });
const NUMBERS = JSON.parse(readFileSync('/Users/hrishikesh/code/indore-saathi/web/content/numbers.json', 'utf8'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const res = { url: BASE, size: `${W}x${H}`, label: LABEL, started: new Date().toISOString(), checks: [], issues: { console: [], failed: [] }, sampleDataNote: [], overflow: [] };
const check = (line, id, status, detail, owner) => {
  res.checks.push({ line, id, status, detail, owner: owner || null });
  const d = typeof detail === 'string' ? detail : JSON.stringify(detail);
  console.log(`${status.toUpperCase().padEnd(5)} [${line}] ${id}: ${d.slice(0, 380)}`);
};
const ok = (c) => (c ? 'pass' : 'fail');
const shot = async (page, name, opts = {}) => {
  const rel = `img/gate3-tour-${STAMP}-${LABEL}-${name}.jpg`;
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

const measure = async (page, tSend, scope = '') => {
  await page.waitForFunction((t) => window.__ev.some((e) => e.type === 'done' && e.t >= t), tSend, { timeout: 45000 }).catch(() => {});
  await page.waitForFunction((t) => window.__aud.some((a) => a.ev === 'playing' && !a.src.includes('/audio/fillers/') && a.t >= t), tSend, { timeout: 15000 }).catch(() => {});
  await sleep(700);
  const d = await page.evaluate(() => ({ ev: window.__ev, aud: window.__aud, dom: window.__dom }));
  const since = (x) => (x == null ? null : x - tSend);
  const evs = d.ev.filter((e) => e.t >= tSend);
  const first = (type) => evs.find((e) => e.type === type);
  const fillerPlay = d.aud.find((a) => a.ev === 'playing' && a.src.includes('/audio/fillers/') && a.t >= tSend);
  const replyPlay = d.aud.find((a) => a.ev === 'playing' && !a.src.includes('/audio/fillers/') && a.t >= tSend);
  const audErr = d.aud.filter((a) => a.ev === 'error' && a.t >= tSend);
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
      typing_indicator: since(typing && typing.t), filler_playing: since(fillerPlay && fillerPlay.t), heard_event: since(first('heard') && first('heard').t),
      pin_event: since(first('pin') && first('pin').t), pin_card_in_dom: since(pinCard && pinCard.t),
      reply_event: since(first('reply') && first('reply').t), reply_text_in_dom: since(bubbles.length ? bubbles[bubbles.length - 1].t : null),
      audio_event_arrives: since(first('audio') && first('audio').t), reply_audio_playing: since(replyPlay && replyPlay.t), done_event: since(done && done.t),
    },
    filler_src: fillerPlay && fillerPlay.src, reply_audio: replyPlay && { src: replyPlay.src, errors: audErr.length },
    server_timings: done && done.timings,
    stream: evs.map((e) => ({ at: since(e.t), type: e.type, step: e.step, ms: e.ms, model: e.model, count: e.count, merged: e.merged })),
    saathi_bubbles: bubbles.map((b) => b.text),
  };
};

const lat2m = 110574, lon2m = (lat) => 111320 * Math.cos((lat * Math.PI) / 180);
const dist = (a, b) => Math.hypot((a.lat - b.lat) * lat2m, (a.lon - b.lon) * lon2m(a.lat));
const FOOD = { lat: 22.76305, lon: 75.88275 };
const inView = (r, vw, vh) => !!r && r.w > 0 && r.h > 0 && r.top >= -1 && r.bottom <= vh + 1 && r.left >= -1 && r.right <= vw + 1;

// ================================================================= the walk
res.spend_start = await spend();
res.rooms = {};
const browser = await launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-audio-capture=${WAV}%noloop`] });
try {
  const snapA = { demo: await snap('demo'), city: await snap('city') };
  res.snap_before_tour = snapA;
  const tctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: phone ? 2 : 1, isMobile: phone, hasTouch: phone, permissions: ['microphone'] });
  await tctx.addInitScript(INSTRUMENT);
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
      const mm = /name="room"\r?\n\r?\n([^\r\n]+)/.exec(body);
      if (mm) room = mm[1]; else { try { room = JSON.parse(body).room || null; } catch { /* not json */ } }
    }
    reqs.push({ method: r.method(), path: u.replace(BASE, '').split('?')[0], room });
  });
  const nextBtn = () => tp.locator('.tc-nav').getByRole('button', { name: /^Next/ }).first();
  const stageNext = () => tp.locator('.sb-actions').getByRole('button', { name: 'Next' }).first();

  // ---------------------------------------------------------------- line 1
  const t0 = Date.now();
  await tp.goto(`${BASE}/tour`, { waitUntil: 'commit' });
  await nextBtn().waitFor({ state: 'visible', timeout: 15000 });
  const tCard = Date.now() - t0;
  const wait2 = 2000 - (Date.now() - t0);
  if (wait2 > 0) await sleep(wait2);
  await shot(tp, '1-card-at-2s');
  const cardText = (await tp.locator('.tour-card').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  res.rooms.tour = (reqs.find((r) => r.path === '/api/reset') || {}).room || null;
  check('1', 'within 2 s: a card states the problem in two lines and shows a Next button', ok(tCard <= 2000 && /private/i.test(cardText) && /nobody sees/i.test(cardText) && /nothing is learned/i.test(cardText)), { ms_to_card_and_next: tCard, card: cardText.slice(0, 300) });
  await tp.locator('.tour-map .pin.sim .pin-dot').first().waitFor({ state: 'attached', timeout: 15000 }).catch(() => {});
  await sleep(Math.max(0, 5000 - (Date.now() - t0)));
  const hollow = await tp.evaluate(() => { const e = document.querySelector('.tour-map .pin.sim .pin-dot'); if (!e) return null; const cs = getComputedStyle(e); return { bg: cs.backgroundColor, border: cs.borderTopColor + ' ' + cs.borderTopWidth + ' ' + cs.borderTopStyle }; });
  const nSim = await tp.locator('.tour-map .pin.sim').count();
  await shot(tp, '1-map-settled-5s');
  check('1', 'the map of Indore is behind the card, with simulated pins drawn hollow (pale fill, coloured ring)', ok(nSim > 0 && hollow && /rgba\(\d+, \d+, \d+, 0\.\d+\)|rgba\(0, 0, 0, 0\)/.test(hollow.bg) && parseFloat(hollow.border.split(' ')[3]) >= 2), { sim_pins: nSim, dot: hollow });
  await sampleNote(tp, 'tour-ch1'); await overflow(tp, 'tour-ch1');

  // ---------------------------------------------------------------- line 2: voice
  await nextBtn().click();
  await tp.getByRole('button', { name: 'Hold to talk' }).waitFor({ state: 'visible', timeout: 8000 });
  await sleep(800);
  const boxes = await tp.evaluate(() => { const f = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), vis: cs.visibility !== 'hidden' && cs.display !== 'none' }; }; return { chat: f('.tour-chat'), map: f('.tour-map') }; });
  await shot(tp, '2-chat-opens');
  const sugg = await tp.locator('.suggest button').allInnerTexts().catch(() => []);
  const beside = !phone ? !!(boxes.chat && boxes.map && boxes.chat.vis && boxes.map.vis && boxes.chat.x >= boxes.map.x + boxes.map.w * 0.5) : !!(boxes.chat && boxes.chat.vis);
  check('2', phone ? 'the Saathi chat opens (on a phone it fills the screen until the first pin)' : 'the Saathi chat opens beside the map (a phone frame at the right)', ok(beside), boxes);
  check('2', 'suggested lines are offered under the chat', ok(sugg.length >= 1), sugg);
  const talk = tp.getByRole('button', { name: 'Hold to talk' });
  const bb = await talk.boundingBox();
  await tp.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
  await tp.mouse.down();
  await sleep(900);
  await shot(tp, '2-holding-the-talk-button');
  await sleep(DUR * 1000 + 300);
  const tSend = Date.now();
  await tp.mouse.up();
  await tp.locator('.tour-chat .pin-card').first().waitFor({ state: 'attached', timeout: 45000 }).catch(() => {});
  const m2 = await measure(tp, tSend, '.tour-chat');
  await shot(tp, '2-reply-after-voice');
  res.tour_turn1 = m2;
  const fl = m2.from_send_ms.filler_playing, ra = m2.from_send_ms.reply_audio_playing;
  check('2', 'a Hindi filler plays at once ("Haan ji, sun liya...") after the finger lets go', ok(fl !== null && fl < 1500), { filler_playing_ms: fl, filler: m2.filler_src, heard: m2.heard });
  check('2', 'the spoken reply starts within about 5 s (checked here: at most 6.5 s)', ok(ra !== null && ra <= 6500), { reply_audio_playing_ms: ra, over_5s: ra !== null && ra > 5000, audio_event_ms: m2.from_send_ms.audio_event_arrives, reply_text_ms: m2.from_send_ms.reply_text_in_dom, done_ms: m2.from_send_ms.done_event, reply_text: m2.last_bubble.slice(0, 220), card: m2.card.slice(0, 200) });
  check('2', 'the reply text is in the same language as the report (Hinglish: Roman letters, Hindi words)', ok(m2.last_bubble && /[A-Za-z]/.test(m2.last_bubble) && !/[ऀ-ॿ]{12,}/.test(m2.last_bubble)), m2.last_bubble.slice(0, 220));

  // ---------------------------------------------------------------- line 3
  await sleep(2600);
  const sbMap = await mapJson(res.rooms.tour);
  const fp = liveFood(sbMap);
  const dotInfo = await tp.evaluate(() => { const d = document.querySelector('.tour-map .pin.live .pin-dot'); if (!d) return null; const cs = getComputedStyle(d); return { label: d.getAttribute('aria-label'), bg: cs.backgroundColor, border: cs.borderTopColor }; });
  await shot(tp, '3-pin-on-map');
  const metres = fp[0] ? Math.round(dist(fp[0], FOOD)) : null;
  check('3', 'the new pin is on the map at the food court (within 120 m of its centre), in the garbage colour', ok(fp.length === 1 && metres !== null && metres <= 120 && dotInfo && (dotInfo.bg.includes('183, 121, 31') || dotInfo.border.includes('183, 121, 31'))), { api_pin: fp.map((p) => ({ place: p.place_name, count: p.count, status: p.status })), metres_from_food_court_centre: metres, dot: dotInfo, kind_colour: 'rgb(183, 121, 31)' });
  await sampleNote(tp, 'tour-ch2'); await overflow(tp, 'tour-ch2');

  // ---------------------------------------------------------------- line 4
  await nextBtn().click();
  await sleep(900);
  await shot(tp, '4-before-watch');
  await tp.evaluate(() => { window.__mc = []; const f = () => { const e = document.querySelector('.merge-count .mc-n'); const v = e && e.textContent.trim(); const l = window.__mc[window.__mc.length - 1]; if (v && (!l || l.v !== v)) window.__mc.push({ t: Date.now(), v }); }; setInterval(f, 40); });
  const tW = Date.now();
  await tp.locator('.tc-nav button:text-is("Watch")').click();
  await tp.locator('.merge-count .mc-n:text-is("4")').waitFor({ state: 'attached', timeout: 90000 }).catch(() => {});
  await sleep(1200);
  const series = await tp.evaluate(() => window.__mc);
  await shot(tp, '4-count-4');
  const cap = (await tp.locator('.tour-card').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const sb2 = await mapJson(res.rooms.tour);
  const fp2 = liveFood(sb2);
  const feed = await tp.locator('.tour-card .feed li, .tour-card .mc-feed li').allInnerTexts().catch(() => []);
  const nums = series.map((s) => Number(s.v));
  res.tour_ch3 = { counter: series.map((s) => ({ at_ms: s.t - tW, n: s.v })), api_food_pins: fp2.map((p) => ({ count: p.count, status: p.status })), caption: cap.slice(0, 700), feed: feed.slice(0, 6) };
  check('4', 'Watch: three more reports about the same bins; the pin count goes 1, 2, 3, 4 on one pin (not four pins)', ok(nums.length >= 4 && nums.slice(-4).every((v, i) => v === i + 1) && fp2.length === 1 && fp2[0].count === 4), { counter_series: nums, live_food_court_garbage_pins: fp2.length, count: fp2[0] && fp2[0].count });
  check('4', 'a caption says merging is code: same kind, within 120 metres and 12 hours', ok(/merging is code/i.test(cap) && /120 m/i.test(cap) && /12 hours/i.test(cap)), cap.slice(0, 400));
  await sampleNote(tp, 'tour-ch3'); await overflow(tp, 'tour-ch3');

  // ---------------------------------------------------------------- chapter 4: line 5
  await nextBtn().click();
  await tp.locator('.tour-stage .qc-li').first().waitFor({ state: 'visible', timeout: 30000 }).catch(() => {});
  await tp.locator('.pd-assign').first().waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
  await sleep(1500);
  const firstCard = (await tp.locator('.tour-stage .queue-list .qc-li').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const top4 = await tp.evaluate(() => [...document.querySelectorAll('.tour-stage .queue-list')].map((ol) => [...ol.querySelectorAll('.qc-li')].slice(0, 4).map((li) => li.innerText.replace(/\s+/g, ' ').slice(0, 150)))[0] || []);
  const selText = (await tp.locator('.tour-stage .qc-li.sel').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const hint4 = (await tp.locator('.sb-hint').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  await shot(tp, '5-0-dashboard-opens');
  check('5', 'the dashboard opens with the queue, the merged garbage pin (4 reports) on top', ok(/Food Court/i.test(firstCard) && /4 reports/.test(firstCard) && !/simulated/i.test(firstCard)), { first_card: firstCard.slice(0, 220), selected: selText.slice(0, 120), top4 });
  const teamVal = await tp.locator('.pd-select').first().inputValue().catch(() => null);
  const tAssign = Date.now();
  await tp.locator('.pd-assign').first().scrollIntoViewIfNeeded().catch(() => {});
  await shot(tp, '5-1-before-assign');
  await tp.locator('.pd-assign').first().click();
  await tp.getByText('Assigned to', { exact: false }).first().waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
  const assignedMs = Date.now() - tAssign;
  await tp.locator('.rm-pin.s-assigned .rm-dot').first().waitFor({ state: 'attached', timeout: 15000 }).catch(() => {});
  await sleep(600);
  const assignedMsg = (await tp.locator('.pd-state').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const dashAssigned = await tp.locator('.rm-pin.s-assigned').count();
  // the map in the stage: is the assigned marker in view on the phone?
  const markerRect = await tp.evaluate(() => { const e = document.querySelector('.rm-pin.s-assigned .rm-dot'); if (!e) return null; const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, w: r.width, h: r.height, vh: window.innerHeight, vw: window.innerWidth }; });
  await shot(tp, '5-2-assigned');
  res.l5 = { top4, first_card: firstCard, team_prefilled: teamVal, assign_ms: assignedMs, state_text: assignedMsg, hint: hint4, dashboard_assigned_markers: dashAssigned, assigned_marker_rect: markerRect };
  check('5', 'Assign (Sanitation prefilled): the pin turns "assigned" on the map', ok(teamVal === 'Sanitation' && /Assigned to/i.test(assignedMsg) && dashAssigned > 0), { team: teamVal, state: assignedMsg, assigned_markers: dashAssigned, ms: assignedMs, marker_in_view: markerRect ? inView({ ...markerRect }, markerRect.vw, markerRect.vh) : null });
  await overflow(tp, 'tour-ch4-assigned');

  // ---------------------------------------------------------------- line 7 (right after Assign, before Close)
  const ask = tp.locator('.ask-input').first();
  await ask.scrollIntoViewIfNeeded().catch(() => {});
  await ask.fill('What is urgent near the venue?');
  const tAsk = Date.now();
  await ask.press('Enter');
  await tp.locator('.ask-tools').first().waitFor({ state: 'visible', timeout: 90000 }).catch(() => {});
  const askMs = Date.now() - tAsk;
  await sleep(500);
  await tp.locator('.ask-answer').first().scrollIntoViewIfNeeded().catch(() => {});
  await sleep(300);
  await shot(tp, '7-ask-answer');
  const askData = await tp.evaluate(() => ({
    answer: (document.querySelector('.ask-a') || {}).innerText || '',
    listItems: [...document.querySelectorAll('.ask-a li')].length,
    tools: [...document.querySelectorAll('.ask-tool')].map((li) => ({ name: (li.querySelector('.ask-tool-name') || {}).textContent, input: (li.querySelector('.ask-tool-in') || {}).textContent, out: (li.querySelector('.ask-tool-out') || {}).innerText })),
    meta: (document.querySelector('.ask-meta') || {}).innerText || '',
  }));
  res.l7 = { ms: askMs, ...askData };
  check('7', 'Ask "What is urgent near the venue?" right after Assign: the answer lists the active pins near the venue with counts', ok(/Food Court|garbage|bins|waste/i.test(askData.answer) && /\b4\b|four/i.test(askData.answer)), { answer: askData.answer.slice(0, 600), list_items: askData.listItems });
  check('7', 'the tool calls are shown (name, input, what it gave)', ok(askData.tools.length >= 1 && askData.tools.every((t) => t.name && t.out)), askData.tools.map((t) => `${t.name}(${(t.input || '').slice(0, 70)}) -> ${(t.out || '').replace(/\s+/g, ' ').slice(0, 120)}`));
  check('7', 'the model and effort that answered are shown', ok(/sonnet|claude/i.test(askData.meta)), askData.meta.replace(/\s+/g, ' '));
  await overflow(tp, 'tour-ch4-ask');

  // ---------------------------------------------------------------- line 6
  await tp.getByRole('button', { name: 'Use sample photo' }).scrollIntoViewIfNeeded().catch(() => {});
  await tp.getByRole('button', { name: 'Use sample photo' }).click();
  await tp.locator('img[alt="Sample close photo"]').first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  await tp.getByPlaceholder('Bins emptied and the area swept').fill('Bins emptied and the area swept');
  await shot(tp, '6-0-close-form');
  const tClose = Date.now();
  await tp.locator('.pd-close').first().click();
  await tp.getByText('Closed as fixed', { exact: false }).first().waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
  const closeOkMs = Date.now() - tClose;
  const closedRect = await tp.evaluate(() => { const e = [...document.querySelectorAll('.pd-state, .pd-done, .qc-li')].find((x) => /Closed/i.test(x.innerText || '')); if (!e) return null; const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, w: r.width, h: r.height, vh: window.innerHeight, vw: window.innerWidth, cls: e.className }; });
  await shot(tp, '6-1-right-after-close');
  await tp.locator('.rm-pin.s-closed .rm-dot').first().waitFor({ state: 'attached', timeout: 15000 }).catch(() => {});
  const closedState = (await tp.locator('.pd-state').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const doneNote = (await tp.locator('.pd-done').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const dashPhoto = await tp.locator('.tour-stage img[alt="The official’s close photo"]').count();
  const dashClosedMarkers = await tp.locator('.rm-pin.s-closed').count();
  // the judge's own thread: the tour opens the chat by itself after the close
  const seen = await tp.locator('.tour-chat img[alt="Photo of the fix"]').first().waitFor({ state: 'visible', timeout: 30000 }).then(() => true).catch(() => false);
  const tThread = Date.now() - tClose;
  await sleep(4200);   // the chat scrolls to the newest line after the thread's next poll (3 s)
  const thread = await tp.evaluate(() => {
    const vw = window.innerWidth, vh = window.innerHeight;
    const rect = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), w: Math.round(r.width), h: Math.round(r.height) }; };
    const panel = document.querySelector('.tour-chat');
    const rows = [...document.querySelectorAll('.tour-chat .row.official')].map((r) => {
      const im = r.querySelector('img[alt="Photo of the fix"]'); const cs = im ? getComputedStyle(im) : null; const wrap = r.querySelector('.bubble-img'); const cw = wrap ? getComputedStyle(wrap) : null;
      return { text: r.innerText.replace(/\s+/g, ' '), rowRect: rect(r), img: im ? { rect: rect(im), radius: cs.borderRadius, radius_wrap: cw && cw.borderRadius, natural: [im.naturalWidth, im.naturalHeight] } : null };
    });
    return { vw, vh, panel_hidden: panel ? panel.hidden : null, panel_rect: rect(panel), rows };
  });
  await shot(tp, '6-2-chat-shows-fixed');
  const fixedRow = [...thread.rows].reverse().find((r) => r.img);
  const hasFixedWord = !!fixedRow && /\bFixed\b/i.test(fixedRow.text);
  const imgInView = !!fixedRow && inView(fixedRow.img.rect, thread.vw, thread.vh);
  const rowInView = !!fixedRow && inView(fixedRow.rowRect, thread.vw, thread.vh);
  res.l6 = { close_ms: closeOkMs, close_state: closedState, done_note: doneNote, dashboard_close_photo_imgs: dashPhoto, dashboard_closed_markers: dashClosedMarkers, closed_rect: closedRect, thread, thread_seen_ms_after_close: tThread, thread_seen: seen };
  check('6', 'Close with the sample photo and a note: the pin turns "closed" on the map', ok(/Closed/i.test(closedState) && dashClosedMarkers > 0), { state: closedState, closed_markers: dashClosedMarkers, told: doneNote.slice(0, 120) });
  check('6', 'the photo shows on the dashboard', ok(dashPhoto >= 1), { close_photo_imgs: dashPhoto });
  check('6', 'the citizen\'s thread shows "Fixed" with the official\'s note and the photo, without a reload', ok(seen && hasFixedWord && /Bins emptied and the area swept/i.test(fixedRow ? fixedRow.text : '')), { seen_ms_after_close: tThread, notice: fixedRow && fixedRow.text.slice(0, 240) });
  check('6', phone ? 'on a phone the confirmation (the Fixed notice and its photo) is in view' : 'the Fixed notice and its photo are in view (desktop: the chat opens beside the dashboard)', ok(imgInView && rowInView && thread.panel_hidden === false), { photo_rect: fixedRow && fixedRow.img.rect, row_rect: fixedRow && fixedRow.rowRect, viewport: [thread.vw, thread.vh], panel: thread.panel_rect, panel_hidden: thread.panel_hidden });
  check('6', 'the photo in the thread is a rounded thumbnail', ok(!!fixedRow && fixedRow.img && (parseFloat(fixedRow.img.radius) > 0 || parseFloat(fixedRow.img.radius_wrap) > 0) && fixedRow.img.rect.w <= 360), fixedRow && fixedRow.img);
  const mapRaw = await (await fetch(`${BASE}/api/map?room=${res.rooms.tour}&cb=${Date.now()}`)).text();
  const mj = JSON.parse(mapRaw);
  const pinKeys = [...new Set((mj.pins || []).flatMap((p) => Object.keys(p)))].sort();
  const leaks = [...new Set([...mapRaw.matchAll(/photo|reporter|"user"|"text"|"raw|image|data:image|transcript|thread:/gi)].map((m) => m[0]))];
  const closedLive = (mj.pins || []).filter((p) => !p.simulated);
  res.l6.public_map = { pin_keys: pinKeys, leak_grep_hits: leaks, live_pins: closedLive.map((p) => ({ kind: p.kind, place: p.place_name, status: p.status, count: p.count })) };
  check('6', 'the photo is on the dashboard only: the public /api/map for this room has no photo, reporter or raw text', ok(leaks.length === 0 && !pinKeys.some((k) => /photo|user|reporter|text|image/i.test(k)) && closedLive.some((p) => p.status === 'closed')), { pin_keys: pinKeys, grep_hits: leaks, live: res.l6.public_map.live_pins });
  await overflow(tp, 'tour-ch4-closed');

  // ---------------------------------------------------------------- chapter 5: lines 8 and 9
  const hide = tp.locator('.tour-bar button.restart').first();
  if (await hide.isVisible().catch(() => false)) await hide.click();
  await sleep(500);
  const tCh5 = Date.now();
  await stageNext().click();
  await tp.locator('.mv-clock .mv-time').first().waitFor({ state: 'attached', timeout: 40000 }).catch(() => {});
  const ch5ClockMs = Date.now() - tCh5;
  await shot(tp, '8-chapter-5-opens');
  const hm = (s) => { const m = /(\d\d):(\d\d)/.exec(s || ''); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
  const sample8 = async (maxLoops, stopOnReplay) => {
    const out = []; const t = Date.now(); const marks = { a: false, b: false };
    for (let i = 0; i < maxLoops; i++) {
      const clock = await tp.locator('.mv-time').first().innerText().catch(() => null);
      const tally = (await tp.locator('.mv-tally').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
      const pins = await tp.locator('.mv-stage .rm-pin').count().catch(() => 0);
      const replayBtn = await tp.getByRole('button', { name: 'Replay', exact: true }).isVisible().catch(() => false);
      out.push({ at_ms: Date.now() - t, clock, pins, tally: tally.slice(0, 200), replayBtn });
      const mins = hm(clock);
      if (mins != null && !marks.a && mins >= 19 * 60 + 30) { marks.a = true; await shot(tp, '8-replay-1930'); }
      if (mins != null && !marks.b && mins >= 22 * 60 + 10) { marks.b = true; await shot(tp, '8-replay-2210'); }
      if (stopOnReplay && replayBtn && out.length > 25) break;
      await sleep(250);
    }
    return out;
  };
  const series8 = await sample8(160, true);
  await sleep(500);
  await shot(tp, '8-replay-end');
  const clocks = series8.map((s) => hm(s.clock)).filter((x) => x != null);
  const monotone = clocks.every((c, i) => i === 0 || c >= clocks[i - 1]);
  const pinsGrow = series8.map((s) => s.pins);
  const tallyNum = (s) => { const m = /Garbage at BCC Food Court\s*(\d+)/i.exec(s.tally || ''); return m ? Number(m[1]) : null; };
  const before22 = [...series8].reverse().find((s) => hm(s.clock) != null && hm(s.clock) < 22 * 60 && tallyNum(s) != null);
  const endT = [...series8].reverse().find((s) => tallyNum(s) != null);
  const replayShown = series8.some((s) => s.replayBtn);
  res.l8 = { ms_from_next_to_clock: ch5ClockMs, clock_start: clocks[0], clock_end: clocks[clocks.length - 1], samples: series8.length, monotone, markers_min_max: [Math.min(...pinsGrow), Math.max(...pinsGrow)], tally_before_22: before22 && { clock: before22.clock, n: tallyNum(before22) }, tally_end: endT && { clock: endT.clock, n: tallyNum(endT) }, replay_button_after_end: replayShown };
  check('8', 'the past event\'s reports appear on the map in time order, with a clock (plays by itself when the chapter opens)', ok(clocks.length > 20 && monotone && Math.max(...pinsGrow) > Math.min(...pinsGrow)), { clock: `${clocks[0]} to ${clocks[clocks.length - 1]} (minutes of day)`, markers_min_max: res.l8.markers_min_max, samples: series8.length });
  check('8', 'garbage bunches at the food court after 22:00', ok(!!before22 && !!endT && tallyNum(endT) >= 20 && tallyNum(endT) > tallyNum(before22) * 2), { last_sample_before_22: before22 && { clock: before22.clock, n: tallyNum(before22) }, end: endT && { clock: endT.clock, n: tallyNum(endT) } });
  // press Replay
  let pressed = false;
  const rb = tp.getByRole('button', { name: 'Replay', exact: true });
  if (await rb.isVisible().catch(() => false)) {
    await rb.scrollIntoViewIfNeeded().catch(() => {});
    await rb.click(); pressed = true;
    await sleep(2500);
    const afterClock = await tp.locator('.mv-time').first().innerText().catch(() => null);
    await shot(tp, '8-replay-pressed');
    res.l8.replay_pressed = { clock_2_5s_after_press: afterClock, minutes: hm(afterClock) };
    check('8', 'press Replay: the clock restarts and the reports appear again', ok(hm(afterClock) != null && hm(afterClock) < 22 * 60), res.l8.replay_pressed);
    // let it finish (or skip) so the plan is on screen
    const sk = tp.getByRole('button', { name: 'Skip to the plan' });
    if (await sk.isVisible().catch(() => false)) await sk.click().catch(() => {});
  } else {
    check('8', 'press Replay: the clock restarts and the reports appear again', 'fail', 'no Replay button was visible after the replay ended', 'UI-2 / UI-1 (memory view)');
  }
  await sampleNote(tp, 'tour-ch5-replay'); await overflow(tp, 'tour-ch5-replay');
  // plan
  await tp.getByRole('button', { name: 'Accept the plan' }).waitFor({ state: 'visible', timeout: 60000 }).catch(() => {});
  await tp.locator('.plan').first().scrollIntoViewIfNeeded().catch(() => {});
  await sleep(600);
  await shot(tp, '9-plan');
  const plan = await tp.evaluate(() => ({
    title: (document.querySelector('.plan-title') || {}).innerText,
    kicker: (document.querySelector('.plan-kicker') || {}).innerText,
    items: [...document.querySelectorAll('.plan-item')].map((li) => ({ num: (li.querySelector('.plan-num') || {}).innerText, line: (li.querySelector('.plan-line') || {}).innerText, evidence: (li.querySelector('.plan-evidence') || {}).innerText, rule: (li.querySelector('.plan-rule') || {}).innerText })),
    wording: (document.querySelector('.plan-wording p') || {}).innerText,
    tag: (document.querySelector('.plan-tag') || {}).innerText,
    model: (document.querySelector('.plan-model') || {}).innerText,
  }));
  res.l9 = { plan };
  const lines = plan.items.map((it) => `${it.num} ${it.line}`.replace(/\s+/g, ' '));
  const has = (re) => lines.some((l) => re.test(l));
  check('9', 'the plan for the next event appeared unasked: 4 extra sweepers at the food court from 22:00', ok(has(/4.*sweepers?.*BCC Food Court.*22:00/i)), lines);
  check('9', 'each line has a number and the count it rests on', ok(plan.items.length >= 3 && plan.items.every((it) => it.num && it.evidence && /\d/.test(it.evidence))), plan.items.map((it) => `${it.num}: ${it.evidence} | ${it.rule}`));
  check('9', 'the AI wording is tagged ("Worded by AI, numbers counted in code" or the plain template)', ok(!!plan.wording && /Worded by AI|Plain template/i.test(plan.tag || '')), { tag: plan.tag, model: plan.model, wording: (plan.wording || '').slice(0, 300) });
  await tp.getByRole('button', { name: 'Accept the plan' }).click();
  await tp.getByText('Accepted at', { exact: false }).first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  await sleep(400);
  const accText = (await tp.locator('.plan-accepted').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const okTags = await tp.locator('.plan-ok').count();
  await tp.locator('.plan').first().scrollIntoViewIfNeeded().catch(() => {});
  await shot(tp, '9-accepted');
  check('9', 'press Accept: the plan shows accepted, each item tagged', ok(/Accepted at/i.test(accText) && okTags === plan.items.length), { text: accText, tags: okTags, items: plan.items.length });
  await sampleNote(tp, 'tour-ch5-accepted'); await overflow(tp, 'tour-ch5-accepted');

  // ---------------------------------------------------------------- chapter 6: lines 10 and 11
  await stageNext().click();
  await tp.locator('.trace-steps .step').first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  await sleep(1200);
  await shot(tp, '10-under-the-hood');
  const hood = await tp.evaluate(() => {
    const steps = [...document.querySelectorAll('.trace-steps .step')].map((li) => ({
      step: (li.querySelector('.step-name code') || {}).textContent || '',
      model: (li.querySelector('.step-model code') || {}).textContent || (li.querySelector('.is-code') ? 'code, no model' : ''),
      effort: (li.querySelector('.effort') || {}).textContent || '',
      ms: ((li.querySelector('.step-ms') || {}).textContent || '').trim(),
    }));
    return {
      head: (document.querySelector('#hood-turn') || {}).innerText,
      said: (document.querySelector('.hood-said') || {}).innerText,
      moments: ((document.querySelector('.trace-moments') || {}).innerText || '').replace(/\s+/g, ' '),
      steps, sampleNote: !!document.querySelector('.sample-note'),
    };
  });
  res.l10 = hood;
  const have = hood.steps.map((s) => s.step);
  const want = ['transcribe', 'understand', 'scrub', 'place', 'merge', 'store', 'reply', 'voice'];
  const missing = want.filter((w) => !have.includes(w));
  check('10', 'the judge\'s own report from chapter 2 is shown step by step (not the sample)', ok(/Your report, step by step/i.test(hood.head || '') && !hood.sampleNote), { head: hood.head, said: hood.said });
  check('10', 'each step shows its model (where one ran), effort and milliseconds: ' + want.join(', '), ok(missing.length === 0 && hood.steps.every((s) => /\d/.test(s.ms))), { steps: hood.steps.map((s) => `${s.step}:${s.model}:${s.effort}:${s.ms}`).join(' | '), missing });
  check('10', 'the time to the pin and the time to the first spoken word are shown', ok(/pin was on the map/i.test(hood.moments) && /first spoken word/i.test(hood.moments)), hood.moments);
  await tp.locator('.arch').first().scrollIntoViewIfNeeded().catch(() => {});
  await sleep(500);
  await shot(tp, '11-architecture');
  const arch = (await tp.locator('.arch').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const bench = (await tp.locator('.bench').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  await tp.locator('.bench').first().scrollIntoViewIfNeeded().catch(() => {});
  await sleep(300);
  await shot(tp, '11-benchmark');
  res.l11 = { arch, bench, numbers_json: NUMBERS };
  check('11', 'the architecture card shows the channels (Saathi chat, WhatsApp), one assistant core, the AI steps and the code steps (scrub, place, merge, counts), the store, and what reads it', ok(/Saathi chat/.test(arch) && /WhatsApp/.test(arch) && /One assistant core/.test(arch) && /AI steps/.test(arch) && /Code steps/.test(arch) && /Scrub/.test(arch) && /Merge/.test(arch) && /Counts/.test(arch) && /The store/.test(arch) && /Live city map/.test(arch)), arch.slice(0, 420));
  const nm = NUMBERS;
  const wantNums = [nm.TIME_TO_PIN_MEDIAN_S, nm.TIME_TO_FIRST_AUDIO_MEDIAN_S, nm.SORT_ACCURACY_PCT, nm.PLACE_ACCURACY_PCT, nm.MERGE_ACCURACY_PCT, nm.COST_PER_REPORT_USD, nm.BENCH_N].filter(Boolean);
  check('11', 'the measured numbers from the benchmark are shown, and they equal web/content/numbers.json (the one source)', ok(wantNums.length >= 6 && wantNums.every((n) => bench.includes(String(n)))), { shown: bench.slice(0, 520), expected: wantNums });
  await sampleNote(tp, 'tour-ch6'); await overflow(tp, 'tour-ch6');

  // ---------------------------------------------------------------- the end card
  await tp.getByRole('button', { name: 'Finish' }).first().click().catch(async () => { await tp.locator('.sb-actions').getByRole('button', { name: 'Next' }).click().catch(() => {}); });
  await sleep(900);
  await shot(tp, 'end-card');
  res.end_card = (await tp.locator('.tour-card').first().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 400);

  // ---------------------------------------------------------------- the tour wrote nothing to demo or city
  // A POST whose room is unreadable is the close with the photo (a 1 MB body: Chromium does not hand the script the body). Its effect shows in the
  // sandbox's own /api/map (the pin is closed there) and demo and city keep their signatures, so it is accepted only for /api/official/action.
  const posts = reqs.filter((r) => r.method !== 'GET');
  const snapB = { demo: await snap('demo'), city: await snap('city') };
  res.snap_after_tour = snapB;
  res.tour_requests = { post_rooms: [...new Set(posts.map((p) => p.room))], post_count: posts.length, paths: [...new Set(posts.map((p) => `${p.method} ${p.path}`))] };
  check('always', 'the tour wrote only to its own sandbox room (every POST carried the t- room); demo and city are unchanged', ok(posts.length > 0 && posts.every((p) => (p.room && p.room.startsWith('t-')) || (!p.room && p.path === '/api/official/action')) && snapA.demo.sig === snapB.demo.sig && snapA.city.sig === snapB.city.sig), { post_rooms: res.tour_requests.post_rooms, demo: [snapA.demo.sig, snapB.demo.sig], city: [snapA.city.sig, snapB.city.sig], posts: posts.length });
  await tctx.close();
} catch (e) {
  check('script', 'script error', 'fail', String(e.stack || e).slice(0, 800));
} finally {
  res.spend_end = await spend();
  await browser.close().catch(() => {});
  res.finished = new Date().toISOString();
  res.issues.console = [...new Set(res.issues.console)];
  res.issues.failed = [...new Set(res.issues.failed)];
  const p = join(OUT, `gate3-tour-${STAMP}-${LABEL}.json`);
  writeFileSync(p, JSON.stringify(res, null, 2) + '\n');
  const c = (s) => res.checks.filter((x) => x.status === s).length;
  console.log(`gate3-tour ${LABEL}: pass ${c('pass')}, fail ${c('fail')}, info ${c('info')}; data ${p}`);
  console.log('console errors:', JSON.stringify(res.issues.console), '| failed:', JSON.stringify(res.issues.failed));
  console.log('sample-data notes:', JSON.stringify(res.sampleDataNote.filter((s) => s.hit)), '| overflow:', JSON.stringify(res.overflow.filter((o) => o.over)));
  console.log('spend start/end:', JSON.stringify(res.spend_start), JSON.stringify(res.spend_end));
}
