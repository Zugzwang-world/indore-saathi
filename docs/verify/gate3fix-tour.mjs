#!/usr/bin/env node
// Re-walk of the gate 3 fixes in the judges' tour (DEMO lines 5, 7, and the regression of chapters 1 to 3 and 5), on production. Report-only.
// Based on gate3-tour.mjs. Differences: chapter 4 measures the map strip (sticky, at the top of the stage) with the judge's pin in view
// after Assign, after the ask and after Close; the ask is the "What is urgent near the venue?" CHIP and its answer is checked for the
// leading "First to act on: BCC Food Court, garbage, 4 reports", no pin ids, no "nothing urgent"; chapter 5 runs on --ch5 1 only;
// chapter 6 and the end card are not walked (the fixes did not touch them).
//
//   node gate3fix-tour.mjs --size 1440x900 --label desktop --wav /path/mic.wav --dur 4.9 --ch5 1 --stamp 20261127-0400
//   node gate3fix-tour.mjs --size 390x844  --label phone   --wav /path/mic.wav --dur 4.9 --stamp 20261127-0400
//
// Writes docs/verify/gate3fix-tour-<stamp>-<label>.json and JPGs docs/verify/img/gate3fix-tour-<stamp>-<label>-*.jpg
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { launch } from '/Users/hrishikesh/code/indore-saathi/.claude/skills/kit/scripts/pw.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('url', 'https://indore-saathi.vercel.app');
const [W, H] = arg('size', '1440x900').split('x').map(Number);
const phone = W < 600;
const LABEL = arg('label', phone ? 'phone' : 'desktop');
const STAMP = arg('stamp', '20261127-0400');
const WAV = arg('wav', '');
const DUR = Number(arg('dur', '4.9'));
const CH5 = arg('ch5', '0') === '1';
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
  const rel = `img/gate3fix-tour-${STAMP}-${LABEL}-${name}.jpg`;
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
  if (o) res.overflow.push({ page: tag, ...o, set_width: W, over: Math.max(o.sw, o.bw) > W + 1 });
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
    reqs.push({ method: r.method(), path: u.replace(BASE, '').split('?')[0], room, body_len: body ? body.length : null });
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

  // ---------------------------------------------------------------- chapter 4: line 5 (the map strip), then line 7 (the chip), then line 6 (Close)
  // The state of the dashboard's map strip and of the judge's own pin (a live, non-simulated marker) in it.
  const strip = (status) => tp.evaluate((status) => {
    const vw = window.innerWidth, vh = window.innerHeight;
    const rect = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), w: Math.round(r.width), h: Math.round(r.height) }; };
    const stage = document.querySelector('.tour-stage');
    const mw = document.querySelector('.tour-stage .ov-mapwrap');
    const cs = mw ? getComputedStyle(mw) : null;
    const pins = [...document.querySelectorAll('.tour-stage .rm-pin')].filter((p) => !p.querySelector('.rm-sim') && new RegExp('s-' + status).test(p.className));
    const pin = pins[0] || null;
    const dot = pin ? pin.querySelector('.rm-dot') : null;
    const dr = rect(dot), mr = rect(mw), sr = rect(stage);
    const cx = dr ? dr.left + dr.w / 2 : null, cy = dr ? dr.top + dr.h / 2 : null;
    const top = dr ? document.elementFromPoint(cx, cy) : null;
    const topPin = top ? top.closest('.rm-pin') : null;
    const badge = pin ? pin.querySelector('.rm-state') : null;
    const br = rect(badge);
    const sel = document.querySelector('.tour-stage .qc-li.sel');
    const pd = document.querySelector('.tour-stage .pd-state');
    return {
      vw, vh, stage: sr, stage_scrollTop: stage ? Math.round(stage.scrollTop) : null, strip: mr, strip_position: cs && cs.position,
      strip_at_stage_top: !!(mr && sr && Math.abs(mr.top - sr.top) <= 2),
      live_pins_with_status: pins.length, pin_dot: dr,
      pin_dot_inside_strip: !!(dr && mr && dr.top >= mr.top - 1 && dr.bottom <= mr.bottom + 1 && dr.left >= 0 && dr.right <= vw + 1),
      pin_is_top_element_at_its_centre: !!(topPin && pin && topPin === pin),
      state_badge: br ? { w: br.w, h: br.h, inside_strip: !!(mr && br.top >= mr.top - 1 && br.bottom <= mr.bottom + 1), text: (badge.getAttribute('aria-label') || badge.textContent || '').trim().slice(0, 40) } : null,
      selected_card: rect(sel), selected_card_below_strip: !!(sel && mr && rect(sel).bottom > mr.bottom + 2),
      pd_state: pd ? { text: pd.innerText.replace(/\s+/g, ' ').slice(0, 80), rect: rect(pd), below_strip: !!(mr && rect(pd).top >= mr.bottom - 1), in_viewport: rect(pd).top >= 0 && rect(pd).bottom <= vh } : null,
      hint: (document.querySelector('.sb-hint') || {}).innerText || '',
      chat_open: !!document.querySelector('.tour-chat:not([hidden])') && (() => { const c = document.querySelector('.tour-chat'); const r = c && c.getBoundingClientRect(); return !!(r && r.width > 0 && r.height > 0); })(),
    };
  }, status);
  await nextBtn().click();
  await tp.locator('.tour-stage .qc-li').first().waitFor({ state: 'visible', timeout: 30000 }).catch(() => {});
  await tp.locator('.pd-assign').first().waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
  await sleep(1500);
  const firstCard = (await tp.locator('.tour-stage .queue-list .qc-li').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const selText = (await tp.locator('.tour-stage .qc-li.sel').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const hint4 = (await tp.locator('.sb-hint').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const s0 = await strip('open');
  await shot(tp, '5-0-dashboard-opens');
  check('5', 'the dashboard opens with the queue, the merged garbage pin (4 reports) on top', ok(/Food Court/i.test(firstCard) && /4 reports/.test(firstCard) && !/simulated/i.test(firstCard)), { first_card: firstCard.slice(0, 220), selected: selText.slice(0, 120) });
  const teamVal = await tp.locator('.pd-select').first().inputValue().catch(() => null);
  const tAssign = Date.now();
  await tp.locator('.pd-assign').first().scrollIntoViewIfNeeded().catch(() => {});
  const s1 = await strip('open');
  await shot(tp, '5-1-before-assign');
  const tClick = Date.now();
  await tp.locator('.pd-assign').first().click();
  await tp.getByText('Assigned to', { exact: false }).first().waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
  const assignedTextMs = Date.now() - tClick;
  const hintAssignedMs = await tp.waitForFunction(() => /^Assigned:/.test(((document.querySelector('.sb-hint') || {}).innerText || '').trim()), null, { timeout: 15000, polling: 100 }).then(() => Date.now() - tClick).catch(() => null);
  const hintAssignedText = (await tp.locator('.sb-hint').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const assignedMs = Date.now() - tAssign;
  await tp.locator('.rm-pin.s-assigned .rm-dot').first().waitFor({ state: 'attached', timeout: 15000 }).catch(() => {});
  await sleep(1200);
  const assignedMsg = (await tp.locator('.pd-state').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const sA = await strip('assigned');
  await shot(tp, '5-2-assigned');
  res.l5 = { assigned_text_ms_after_click: assignedTextMs, hint_changed_to_assigned_ms_after_click: hintAssignedMs, hint_text_when_changed: hintAssignedText, first_card: firstCard, team_prefilled: teamVal, assign_ms: assignedMs, state_text: assignedMsg, hint_open: hint4, strip_before_assign: s1, strip_after_assign: sA };
  check('5', 'Assign (Sanitation prefilled): the pin turns "assigned" on the map', ok(teamVal === 'Sanitation' && /Assigned to/i.test(assignedMsg) && sA.live_pins_with_status > 0), { team: teamVal, state: assignedMsg, ms: assignedMs });
  if (phone) {
    check('5 item 1', 'phone, after Assign: the map strip stays at the top of the stage (sticky, at the stage top) while the judge\'s card is scrolled under it', ok(sA.strip_position === 'sticky' && sA.strip_at_stage_top && sA.strip && sA.strip.h >= 170), { strip: sA.strip, position: sA.strip_position, stage_top: sA.stage && sA.stage.top, stage_scrollTop: sA.stage_scrollTop, selected_card: sA.selected_card, card_below_strip: sA.selected_card_below_strip, assigned_text: sA.pd_state });
    check('5 item 1', 'phone, after Assign: the judge\'s own pin is in the strip, drawn as assigned with its clock, and is the top element at its centre', ok(sA.pin_dot_inside_strip && sA.pin_is_top_element_at_its_centre && sA.state_badge && sA.state_badge.inside_strip), { pin_dot: sA.pin_dot, strip: sA.strip, top_at_centre: sA.pin_is_top_element_at_its_centre, clock: sA.state_badge });
    check('5 item 1', 'phone, after Assign: the hint is true (it says the clock is on the map above, and the clock is in the strip above the card)', ok(/clock on the map above/i.test(hintAssignedText) && sA.state_badge && sA.state_badge.inside_strip), { hint: hintAssignedText, hint_changed_ms_after_click: hintAssignedMs, hint_at_1_2s: sA.hint, clock_in_strip: sA.state_badge && sA.state_badge.inside_strip });
    check('5 item 1', 'phone, after Assign: "Assigned to ..." text is in the viewport and not under the strip', ok(sA.pd_state && sA.pd_state.below_strip && sA.pd_state.in_viewport), sA.pd_state);
  } else {
    check('5 item 1', 'desktop, after Assign: the pin is assigned on the map with its clock and the hint (no "above") is true', ok(sA.live_pins_with_status > 0 && /clock on the map\./i.test(hintAssignedText) && !/above/i.test(hintAssignedText)), { hint: hintAssignedText, hint_changed_ms_after_click: hintAssignedMs, hint_at_1_2s: sA.hint, pin_dot: sA.pin_dot, clock: sA.state_badge, strip: sA.strip, pin_inside_map: sA.pin_dot_inside_strip, pin_top: sA.pin_is_top_element_at_its_centre });
  }
  await overflow(tp, 'tour-ch4-assigned');

  // ---------------------------------------------------------------- line 7: the chip, right after Assign, before Close
  const chip = tp.locator('.ask-chip').first();
  await chip.scrollIntoViewIfNeeded().catch(() => {});
  const chipText = (await chip.innerText().catch(() => '')).trim();
  const tAsk = Date.now();
  await chip.click();
  await tp.locator('.ask-tools').first().waitFor({ state: 'visible', timeout: 90000 }).catch(() => {});
  const askMs = Date.now() - tAsk;
  await sleep(500);
  await tp.locator('.ask-answer').first().scrollIntoViewIfNeeded().catch(() => {});
  await sleep(300);
  await shot(tp, '7-ask-answer');
  const askData = await tp.evaluate(() => ({
    asked: (document.querySelector('.ask-q') || {}).innerText || '',
    answer: (document.querySelector('.ask-a') || {}).innerText || '',
    tools: [...document.querySelectorAll('.ask-tool')].map((li) => ({ name: (li.querySelector('.ask-tool-name') || {}).textContent, input: (li.querySelector('.ask-tool-in') || {}).textContent, out: (li.querySelector('.ask-tool-out') || {}).innerText })),
    meta: (document.querySelector('.ask-meta') || {}).innerText || '',
  }));
  const ans = askData.answer.replace(/\s+/g, ' ').trim();
  const sAsk = await strip('assigned');
  res.l7 = { chip: chipText, ms: askMs, ...askData, strip_after_ask: sAsk };
  check('7 item 2', 'the chip "What is urgent near the venue?" (asked after Assign, before Close): the answer LEADS with "First to act on: BCC Food Court, garbage, N reports" (the judge\'s merged pin, by place and kind)', ok(/^First to act on:\s*BCC Food Court,\s*garbage,\s*4 reports/i.test(ans)), { chip: chipText, answer: ans.slice(0, 600) });
  check('7 item 2', 'the answer names no pin id (no p_xxxxxxxx)', ok(!/\bp_[0-9a-f]{4,}\b/i.test(ans)), { answer_has_id: /\bp_[0-9a-f]{4,}\b/i.exec(ans), tool_summaries_with_id: askData.tools.filter((t) => /\bp_[0-9a-f]{4,}\b/i.test(t.out || '')).length });
  check('7 item 2', 'the answer never says nothing is urgent / nothing needs attention', ok(!/nothing (is )?urgent|nothing needs attention|no urgent|not urgent/i.test(ans)), ans.slice(0, 200));
  check('7', 'the tool calls are shown (name, input, what it gave) and the model and effort are shown', ok(askData.tools.length >= 1 && askData.tools.every((t) => t.name && t.out) && /sonnet|claude/i.test(askData.meta)), { tools: askData.tools.map((t) => `${t.name}(${(t.input || '').slice(0, 70)}) -> ${(t.out || '').replace(/\s+/g, ' ').slice(0, 110)}`), meta: askData.meta.replace(/\s+/g, ' ') });
  if (phone) check('5 item 1', 'phone, after the ask answer is shown: the strip is still at the top with the assigned pin in it', ok(sAsk.strip_at_stage_top && sAsk.pin_dot_inside_strip), { strip: sAsk.strip, pin_dot: sAsk.pin_dot, stage_scrollTop: sAsk.stage_scrollTop });
  await overflow(tp, 'tour-ch4-ask');

  // ---------------------------------------------------------------- line 6: Close (and, on the phone, the strip after Close)
  await tp.getByRole('button', { name: 'Use sample photo' }).scrollIntoViewIfNeeded().catch(() => {});
  await tp.getByRole('button', { name: 'Use sample photo' }).click();
  await tp.locator('img[alt="Sample close photo"]').first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  await tp.getByPlaceholder('Bins emptied and the area swept').fill('Bins emptied and the area swept');
  await shot(tp, '6-0-close-form');
  const tClose = Date.now();
  await tp.locator('.pd-close').first().click();
  await tp.getByText('Closed as fixed', { exact: false }).first().waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
  const closeOkMs = Date.now() - tClose;
  await tp.locator('.rm-pin.s-closed .rm-dot').first().waitFor({ state: 'attached', timeout: 15000 }).catch(() => {});
  await sleep(400);
  const sC1 = await strip('closed');
  await shot(tp, '6-1-right-after-close');
  const closedState = (await tp.locator('.pd-state').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const dashPhoto = await tp.locator('.tour-stage img[alt="The official’s close photo"]').count();
  const dashClosedMarkers = await tp.locator('.rm-pin.s-closed').count();
  const seen = await tp.locator('.tour-chat img[alt="Photo of the fix"]').first().waitFor({ state: 'visible', timeout: 30000 }).then(() => true).catch(() => false);
  const tThread = Date.now() - tClose;
  await sleep(4200);
  const sC2 = await strip('closed');
  const thread = await tp.evaluate(() => {
    const vw = window.innerWidth, vh = window.innerHeight;
    const rect = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), w: Math.round(r.width), h: Math.round(r.height) }; };
    const panel = document.querySelector('.tour-chat');
    const rows = [...document.querySelectorAll('.tour-chat .row.official')].map((r) => { const im = r.querySelector('img[alt="Photo of the fix"]'); return { text: r.innerText.replace(/\s+/g, ' '), rowRect: rect(r), img: im ? { rect: rect(im) } : null }; });
    return { vw, vh, panel_hidden: panel ? panel.hidden : null, panel_rect: rect(panel), rows };
  });
  await shot(tp, '6-2-chat-shows-fixed');
  const fixedRow = [...thread.rows].reverse().find((r) => r.img);
  const imgInView = !!fixedRow && inView(fixedRow.img.rect, thread.vw, thread.vh);
  const rowInView = !!fixedRow && inView(fixedRow.rowRect, thread.vw, thread.vh);
  res.l6 = { close_ms: closeOkMs, close_state: closedState, strip_right_after_close: sC1, strip_after_chat_opens: sC2, dashboard_close_photo_imgs: dashPhoto, dashboard_closed_markers: dashClosedMarkers, thread, thread_seen_ms_after_close: tThread, thread_seen: seen };
  check('6', 'Close with the sample photo and a note: the pin turns "closed" on the map, and the photo shows on the dashboard', ok(/Closed/i.test(closedState) && dashClosedMarkers > 0 && dashPhoto >= 1), { state: closedState, closed_markers: dashClosedMarkers, photos: dashPhoto });
  if (phone) {
    check('6 item 1', 'phone, right after Close: the map strip is still at the top and the judge\'s pin is in it, drawn closed (tick)', ok(sC1.strip_at_stage_top && sC1.pin_dot_inside_strip && sC1.state_badge && sC1.state_badge.inside_strip), { strip: sC1.strip, pin_dot: sC1.pin_dot, tick: sC1.state_badge, stage_scrollTop: sC1.stage_scrollTop, top_at_centre: sC1.pin_is_top_element_at_its_centre, closed_text: sC1.pd_state, chat_open: sC1.chat_open });
    check('6 item 1', 'phone, after the chat opens by itself: what is on screen (info: the chat may cover the dashboard; the Fixed notice is in view)', 'info', { chat_open: sC2.chat_open, strip_in_view_over_chat: sC2.strip, fixed_row: fixedRow && fixedRow.rowRect, panel: thread.panel_rect });
  } else {
    check('6 item 1', 'desktop, after Close: the pin is closed on the map with its tick', ok(sC1.live_pins_with_status > 0), { pin_dot: sC1.pin_dot, tick: sC1.state_badge });
  }
  check('6', 'the citizen\'s thread shows "Fixed" with the official\'s note and the photo, in view' + (phone ? ' on a phone' : ''), ok(seen && !!fixedRow && /\bFixed\b/i.test(fixedRow.text) && /Bins emptied and the area swept/i.test(fixedRow.text) && imgInView && rowInView && thread.panel_hidden === false), { seen_ms_after_close: tThread, notice: fixedRow && fixedRow.text.slice(0, 200), row_rect: fixedRow && fixedRow.rowRect, viewport: [thread.vw, thread.vh] });
  await overflow(tp, 'tour-ch4-closed');
  // ---------------------------------------------------------------- chapter 5 (desktop regression only)
  if (CH5) {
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

  }

  // ---------------------------------------------------------------- the tour wrote nothing to demo or city
  // A POST whose room is unreadable is the close with the photo (a 1 MB body: Chromium does not hand the script the body). Its effect shows in the
  // sandbox's own /api/map (the pin is closed there) and demo and city keep their signatures, so it is accepted only for /api/official/action.
  const posts = reqs.filter((r) => r.method !== 'GET');
  const snapB = { demo: await snap('demo'), city: await snap('city') };
  res.snap_after_tour = snapB;
  res.tour_posts = posts.map((p) => ({ method: p.method, path: p.path, room: p.room, body_len: p.body_len }));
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
  const p = join(OUT, `gate3fix-tour-${STAMP}-${LABEL}.json`);
  writeFileSync(p, JSON.stringify(res, null, 2) + '\n');
  const c = (s) => res.checks.filter((x) => x.status === s).length;
  console.log(`gate3-tour ${LABEL}: pass ${c('pass')}, fail ${c('fail')}, info ${c('info')}; data ${p}`);
  console.log('console errors:', JSON.stringify(res.issues.console), '| failed:', JSON.stringify(res.issues.failed));
  console.log('sample-data notes:', JSON.stringify(res.sampleDataNote.filter((s) => s.hit)), '| overflow:', JSON.stringify(res.overflow.filter((o) => o.over)));
  console.log('spend start/end:', JSON.stringify(res.spend_start), JSON.stringify(res.spend_end));
}
