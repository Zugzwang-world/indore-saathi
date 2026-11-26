#!/usr/bin/env node
// Re-walk of the gate 3 fixes, demo room, desktop 1440x900. Report-only; it resets only `demo` (the same call the /presenter button makes).
//   Item 5 (G1 fix): n01 goes through the chat's FILE BUTTON; while its spoken reply is playing, n02 goes the same way. The reply must
//          stop at once and n02's filler must start at once (it used to queue behind the reply: 3.8 s and 7.8 s in the gate 3 report).
//   Item 6 (regression, desktop): G1 (filler, "first to report", spoken reply, "2 people reported this"), G2 (a second tab, never
//          reloaded, goes 1 to 2; the live pin is drawn filled), G3 (/how lists the eight steps with models and ms). Done here with
//          voice (file button), which is the same path as DEMO G1 and a superset of the typed one.
//   Item 2 (Hindi): on /official?room=demo, once the room has a live merged pin, one Hindi question in the ask box: no "कोई urgent पिन नहीं", no pin id.
// 2 voice turns, 1 text (ask) turn.
//
//   node gate3fix-stop.mjs --stamp 20261127-0400
// Writes docs/verify/gate3fix-stop-<stamp>.json and JPGs docs/verify/img/gate3fix-stop-<stamp>-*.jpg
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from '/Users/hrishikesh/code/indore-saathi/.claude/skills/kit/scripts/pw.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('url', 'https://indore-saathi.vercel.app');
const STAMP = arg('stamp', '20261127-0400');
const W = 1440, H = 900;
const NOTES = '/Users/hrishikesh/code/indore-saathi/web/content/test-notes/audio';
const OUT = '/Users/hrishikesh/code/indore-saathi/docs/verify';
mkdirSync(join(OUT, 'img'), { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const res = { url: BASE, size: `${W}x${H}`, started: new Date().toISOString(), checks: [], issues: { console: [], failed: [] }, sampleDataNote: [] };
const check = (id, ok, detail) => { res.checks.push({ id, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'} ${id}: ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`); };
const shot = async (page, name, opts = {}) => {
  const rel = `img/gate3fix-stop-${STAMP}-${name}.jpg`;
  try { await page.screenshot({ path: join(OUT, rel), type: 'jpeg', quality: 70, ...opts }); } catch (e) { console.log('shot failed', name, String(e).slice(0, 100)); }
  return rel;
};
const watch = (page, tag) => {
  page.on('console', (m) => { if (m.type() === 'error') res.issues.console.push(`${tag}: ${m.text().slice(0, 200)}`); });
  page.on('pageerror', (e) => res.issues.console.push(`${tag} uncaught: ${String(e.message).slice(0, 200)}`));
  page.on('response', (r) => { if (r.status() >= 400) res.issues.failed.push(`${tag}: HTTP ${r.status()} ${r.url().slice(0, 140)}`); });
};
const sampleNote = async (page, tag) => {
  const txt = await page.evaluate(() => document.body.innerText);
  const hit = /Sample data|played from sample data|No turn from this browser yet/i.exec(txt);
  res.sampleDataNote.push({ page: tag, hit: hit ? hit[0] : null });
};
const spend = async () => { try { const j = await (await fetch(`${BASE}/api/health`)).json(); return Object.fromEntries(j.spend.map((s) => [s.provider, s.today_usd])); } catch { return null; } };
const mapState = async (room = 'demo') => {
  const j = await (await fetch(`${BASE}/api/map?room=${room}&cb=${Date.now()}`)).json();
  const pins = j.pins || [];
  return { total: pins.length, live: pins.filter((p) => !p.simulated).map((p) => ({ id: p.id, kind: p.kind, place: p.place_name, count: p.count, status: p.status })) };
};

// Page-side instrumentation: the /api/turn stream (teed), the ONE audio element's events (playing, pause, ended, error) and state, DOM arrivals.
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
    window.__el = el;
    if (!el.__hooked) {
      el.__hooked = true;
      for (const ev of ['playing', 'pause', 'ended', 'error', 'loadedmetadata', 'emptied']) {
        el.addEventListener(ev, () => {
          const src = el.getAttribute('src') || el.currentSrc || '';
          if (src.startsWith('data:audio/wav')) return;
          if (src) el.__lastSrc = src;
          window.__aud.push({ t: Date.now(), ev, src: (src || el.__lastSrc || '').slice(0, 90), ct: Math.round(el.currentTime * 100) / 100, dur: isFinite(el.duration) ? Math.round(el.duration * 100) / 100 : null });
        });
      }
    }
    return origPlay.apply(this, arguments);
  };
  window.__audState = () => { const e = window.__el; return e ? { paused: e.paused, ct: Math.round(e.currentTime * 100) / 100, dur: isFinite(e.duration) ? Math.round(e.duration * 100) / 100 : null, src: (e.getAttribute('src') || e.currentSrc || '').slice(0, 90) } : null; };
  new MutationObserver((muts) => {
    for (const m of muts) for (const n of m.addedNodes) {
      if (!(n instanceof Element)) continue;
      const pc = n.matches('.pin-card') ? [n] : [...n.querySelectorAll('.pin-card')];
      pc.forEach((x) => window.__dom.push({ t: Date.now(), kind: 'pin-card', text: x.innerText.replace(/\s+/g, ' ').slice(0, 240) }));
      const bs = n.matches('.bubble.saathi') ? [n] : [...n.querySelectorAll('.bubble.saathi')];
      bs.forEach((x) => window.__dom.push({ t: Date.now(), kind: 'saathi-bubble', text: x.innerText.replace(/\s+/g, ' ').slice(0, 240) }));
    }
  }).observe(document, { childList: true, subtree: true });
};

res.spend_start = await spend();
const r0 = await fetch(`${BASE}/api/reset?room=demo`, { method: 'POST' });
res.reset = { status: r0.status, body: await r0.json().catch(() => null), map: await mapState() };
console.log('reset', JSON.stringify(res.reset));
const citySig0 = JSON.stringify(((await (await fetch(`${BASE}/api/map?room=city&cb=${Date.now()}`)).json()).pins || []).map((p) => [p.id, p.count, p.status, p.last_at]));

const browser = await launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, permissions: ['microphone'] });
  await ctx.addInitScript(INSTRUMENT);
  const chat = await ctx.newPage(); watch(chat, 'chat');
  await chat.goto(`${BASE}/chat?room=demo`, { waitUntil: 'load' });
  await chat.getByRole('button', { name: 'Send an audio file' }).waitFor({ state: 'visible', timeout: 15000 });
  await shot(chat, '01-chat-open');
  await sampleNote(chat, 'chat-open');
  const sinceOf = (t0) => (x) => (x == null ? null : x - t0);
  const analyse = async (page, tSend) => {
    const d = await page.evaluate(() => ({ ev: window.__ev, aud: window.__aud, dom: window.__dom }));
    const since = sinceOf(tSend);
    const evs = d.ev.filter((e) => e.t >= tSend);
    const first = (type) => evs.find((e) => e.type === type);
    const fillerPlay = d.aud.find((a) => a.ev === 'playing' && a.src.includes('/audio/fillers/') && a.t >= tSend);
    const replyPlay = d.aud.find((a) => a.ev === 'playing' && !a.src.includes('/audio/fillers/') && a.t >= tSend);
    const pinCard = d.dom.find((x) => x.kind === 'pin-card' && x.t >= tSend);
    const bubbles = d.dom.filter((x) => x.kind === 'saathi-bubble' && x.t >= tSend);
    return {
      from_send_ms: {
        fetch_start: since((first('fetch-start') || {}).t), filler_playing: since(fillerPlay && fillerPlay.t), heard_event: since((first('heard') || {}).t), pin_event: since((first('pin') || {}).t),
        pin_card_in_dom: since(pinCard && pinCard.t), reply_text_in_dom: since(bubbles.length ? bubbles[bubbles.length - 1].t : null), reply_audio_playing: since(replyPlay && replyPlay.t), done_event: since((first('done') || {}).t),
      },
      filler_src: fillerPlay && fillerPlay.src, reply_src: replyPlay && replyPlay.src,
      server_timings: (first('done') || {}).timings,
      card: norm(await page.locator('.pin-card').last().innerText().catch(() => '')),
      heard: await page.locator('.row.citizen .heard').last().innerText().catch(() => ''),
      saathi_bubbles: bubbles.map((b) => b.text),
      aud_events: d.aud.filter((a) => a.t >= tSend).map((a) => ({ at: since(a.t), ev: a.ev, src: a.src.replace(/^.*\//, '').slice(0, 40), ct: a.ct, dur: a.dur })),
    };
  };

  // ---------------------------------------------------------------- n01 by the file button
  const tSend1 = Date.now();
  await chat.setInputFiles('input[type=file]', join(NOTES, 'n01.mp3'));
  await chat.waitForFunction((t) => window.__dom.some((x) => x.kind === 'pin-card' && x.t >= t), tSend1, { timeout: 45000 }).catch(() => {});
  // G2: open the second tab as soon as the pin exists (the reply is still on its way)
  const mapPage = await ctx.newPage(); watch(mapPage, 'map');
  await mapPage.goto(`${BASE}/?room=demo`, { waitUntil: 'load' });
  await mapPage.locator('.pin.live .pin-dot').first().waitFor({ state: 'attached', timeout: 20000 }).catch(() => {});
  await sleep(1200);
  await mapPage.evaluate(() => { window.__noReloadToken = Math.random().toString(36).slice(2); window.__g2 = { seen: [] }; setInterval(() => { const live = [...document.querySelectorAll('.pin.live')].filter((e) => /Food Court/i.test(((e.querySelector('.pin-dot') || {}).getAttribute?.('aria-label')) || '')); const c = live.length ? Number((live[0].querySelector('.pin-count') || {}).textContent || 1) : 0; const last = window.__g2.seen[window.__g2.seen.length - 1]; if (!last || last.c !== c) window.__g2.seen.push({ t: Date.now(), c, n: live.length }); }, 40); });
  const tokenBefore = await mapPage.evaluate(() => window.__noReloadToken);
  const before = await mapPage.evaluate(() => ({ header: (document.querySelector('.map-count') || {}).innerText, live: [...document.querySelectorAll('.pin.live')].map((el) => { const dot = el.querySelector('.pin-dot'); const cs = getComputedStyle(dot); return { cls: el.className, label: dot.getAttribute('aria-label'), count: Number((el.querySelector('.pin-count') || {}).textContent || 1), bg: cs.backgroundColor, border: cs.borderTopColor + ' ' + cs.borderTopWidth + ' ' + cs.borderTopStyle }; }), sim: document.querySelectorAll('.pin.sim').length }));
  await shot(mapPage, '03-map-before-n02-count1');
  // back to the chat: n01's turn must be finished (done) and its reply playing
  await chat.bringToFront();
  await chat.waitForFunction((t) => window.__ev.some((e) => e.type === 'done' && e.t >= t), tSend1, { timeout: 45000 }).catch(() => {});
  await chat.waitForFunction((t) => window.__aud.some((a) => a.ev === 'playing' && !a.src.includes('/audio/fillers/') && a.t >= t), tSend1, { timeout: 25000 }).catch(() => {});
  await chat.waitForFunction((t) => window.__ev.some((e) => e.type === 'stream-closed' && e.t >= t), tSend1, { timeout: 30000 }).catch(() => {});
  await sleep(250); // the stream is closed -> the chat is free again
  const a1 = await analyse(chat, tSend1);
  res.n01 = a1;

  // ---------------------------------------------------------------- item 5: n02 WHILE n01's reply is playing
  const st1 = await chat.evaluate(() => window.__audState());
  const tSend2 = Date.now();
  await chat.setInputFiles('input[type=file]', join(NOTES, 'n02.mp3'));
  // sample the audio element every 40 ms for 3 s: when does the reply stop, when does n02's filler start
  const track = [];
  for (let i = 0; i < 75; i++) { const s = await chat.evaluate(() => window.__audState()); track.push({ at: Date.now() - tSend2, ...s }); if (i > 3 && s && !s.paused && /fillers/.test(s.src)) break; await sleep(40); }
  await shot(chat, '02b-n02-just-sent-filler');
  res.map_after_n01 = await mapState();
  const food = (m) => m.live.find((p) => /Food Court/i.test(p.place) && p.kind === 'garbage');
  check('G1 n01 (file button): a Hindi filler plays at once', a1.from_send_ms.filler_playing !== null && a1.from_send_ms.filler_playing < 1500, { filler_ms: a1.from_send_ms.filler_playing, filler: a1.filler_src });
  check('G1 n01: the pin card says "first to report"', /first to report/i.test(a1.card) && /Garbage/i.test(a1.card) && /Food Court/i.test(a1.card), a1.card);
  check('G1 n01: the spoken reply starts within about 5 s (here: at most 6.5 s)', a1.from_send_ms.reply_audio_playing !== null && a1.from_send_ms.reply_audio_playing <= 6500, { reply_audio_ms: a1.from_send_ms.reply_audio_playing, reply_text_ms: a1.from_send_ms.reply_text_in_dom, pin_card_ms: a1.from_send_ms.pin_card_in_dom, done_ms: a1.from_send_ms.done_event, heard: a1.heard });
  check('G2 the second tab (opened after n01) shows the live food-court pin at count 1, drawn filled', before.live.some((l) => /Food Court/i.test(l.label || '') && l.count === 1 && /live/.test(l.cls)), before);
  await chat.waitForFunction((t) => window.__ev.some((e) => e.type === 'done' && e.t >= t), tSend2, { timeout: 45000 }).catch(() => {});
  await chat.waitForFunction((t) => window.__aud.some((a) => a.ev === 'playing' && !a.src.includes('/audio/fillers/') && a.t >= t), tSend2, { timeout: 25000 }).catch(() => {});
  await sleep(600);
  await shot(chat, '03-n02-reply');
  const a2 = await analyse(chat, tSend2);
  res.n02 = a2; res.item5 = { n01_state_at_n02_send: st1, track: track.filter((_, i) => i % 3 === 0 || i === track.length - 1) };
  const reply1 = a1.reply_src;
  const ev2 = a2.aud_events;
  const pauseEv = ev2.find((e) => e.ev === 'pause');
  const n01ReplyEnded = ev2.find((e) => e.ev === 'ended' && reply1 && reply1.includes(e.src.slice(-20)));
  const firstPaused = track.find((s) => s.paused);
  // Amended after the run: load() on the audio element (stopAll) cancels the pending 'pause' event, so the stop is read from 'emptied' (fires within
  // a few ms) and from n01's reply never playing or ending again; and a reply that has just started (ct 0.21 s of 8.28 s) still counts as playing.
  const emptiedEv = ev2.find((e) => e.ev === 'emptied');
  const n01ReplyAgain = ev2.find((e) => (e.ev === 'playing' || e.ev === 'ended') && reply1 && e.src && reply1.includes(e.src.slice(-20)));
  check('item 5: when n02 is sent, n01\'s spoken reply is playing (paused false, current time moving, a long audio)', Boolean(st1 && st1.paused === false && st1.ct > 0.05 && st1.dur > 3 && !/fillers/.test(st1.src)), st1);
  check('item 5: the reply STOPS at once (the audio element is emptied within 400 ms of sending n02, and n01\'s reply never plays on or ends)', Boolean(emptiedEv && emptiedEv.at <= 400) && !n01ReplyAgain, { emptied_event: emptiedEv || null, n01_reply_played_or_ended_again: n01ReplyAgain || null, n01_reply_was_at_s: st1 && st1.ct, n01_reply_length_s: st1 && st1.dur });
  check('item 5: n02\'s filler starts at once (within 1.5 s of sending n02; it used to wait about 3.8 s behind the reply)', a2.from_send_ms.filler_playing !== null && a2.from_send_ms.filler_playing <= 1500, { filler_ms: a2.from_send_ms.filler_playing, filler: a2.filler_src, aud_events: ev2.slice(0, 8) });
  check('G1 n02: the same pin merged, the chat card says "2 people reported this"', /2 people reported this/.test(a2.card), a2.card);
  check('G1 n02: the spoken reply plays within about 5 s of sending n02 (here: at most 6.5 s)', a2.from_send_ms.reply_audio_playing !== null && a2.from_send_ms.reply_audio_playing <= 6500, { reply_audio_ms: a2.from_send_ms.reply_audio_playing, reply_text_ms: a2.from_send_ms.reply_text_in_dom, heard: a2.heard, reply_text: (a2.saathi_bubbles.slice(-1)[0] || '').slice(0, 200) });
  res.map_after_n02 = await mapState();
  check('G1 n02: the server holds ONE live food-court garbage pin with count 2', res.map_after_n02.live.length === 1 && food(res.map_after_n02) && food(res.map_after_n02).count === 2, res.map_after_n02.live);

  // G2 outcome
  await mapPage.waitForFunction(() => window.__g2.seen.some((s) => s.c === 2), null, { timeout: 15000 }).catch(() => {});
  const g2 = await mapPage.evaluate(() => ({ seen: window.__g2.seen, token: window.__noReloadToken, nav: performance.getEntriesByType('navigation').length }));
  const sawTwo = g2.seen.find((s) => s.c === 2);
  res.g2 = { seen: g2.seen.map((s) => ({ at_ms_after_n02_send: s.t - tSend2, count: s.c, pins_matching: s.n })), token_same: g2.token === tokenBefore };
  await shot(mapPage, '05-map-after-n02-count2');
  const after = await mapPage.evaluate(() => [...document.querySelectorAll('.pin.live')].map((el) => { const d = el.querySelector('.pin-dot'); const cs = getComputedStyle(d); return { cls: el.className, label: d.getAttribute('aria-label'), count: Number((el.querySelector('.pin-count') || {}).textContent || 1), bg: cs.backgroundColor }; }));
  check('G2 the badge goes 1 to 2 on the second tab without a reload, within a few seconds', Boolean(sawTwo) && g2.token === tokenBefore && g2.nav === 1 && sawTwo.t - tSend2 < 12000, { count2_after_ms: sawTwo ? sawTwo.t - tSend2 : null, seen: res.g2.seen });
  check('G2 one live pin, drawn filled (live, not the hollow simulated ring)', after.length === 1 && /live/.test(after[0].cls) && !/sim/.test(after[0].cls), after);
  await sampleNote(mapPage, 'map');

  // ---------------------------------------------------------------- G3
  const how = await ctx.newPage(); watch(how, 'how');
  await how.goto(`${BASE}/how?room=demo`, { waitUntil: 'load' });
  await how.locator('.trace-steps .step').first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
  const steps = await how.evaluate(() => [...document.querySelectorAll('.how-turn .trace-steps .step')].map((li) => ({
    step: (li.querySelector('.step-name code') || {}).textContent || '',
    model: (li.querySelector('.step-model code') || {}).textContent || (li.querySelector('.is-code') ? 'code, no model' : ''),
    ms: ((li.querySelector('.step-ms') || {}).textContent || '').trim(),
  })));
  const moments = norm(await how.locator('.how-turn .trace-moments').first().innerText().catch(() => ''));
  await shot(how, '06-how');
  const want = ['transcribe', 'understand', 'scrub', 'place', 'merge', 'store', 'reply', 'voice'];
  res.g3 = { steps, moments };
  check('G3 /how lists transcribe, understand, scrub, place, merge, store, reply, voice, each with ms and the AI steps with a model', want.every((w) => steps.map((s) => s.step).includes(w)) && steps.every((s) => /\d/.test(s.ms)) && steps.filter((s) => s.model && s.model !== 'code, no model').length >= 3, steps.map((s) => `${s.step}:${s.model}:${s.ms}`).join(' | '));
  check('G3 the time to the pin and to the first spoken word are stated', /pin was on the map/i.test(moments) && /first spoken word/i.test(moments), moments);
  await sampleNote(how, 'how');
  await how.close();

  // ---------------------------------------------------------------- item 2, Hindi: /official?room=demo, one question (a text turn)
  const off = await ctx.newPage(); watch(off, 'official');
  await off.goto(`${BASE}/official?room=demo`, { waitUntil: 'load' });
  await off.locator('.ask-input').first().waitFor({ state: 'visible', timeout: 20000 });
  await sleep(2500);
  const HI = 'वेन्यू के पास अभी किस पर सबसे पहले ध्यान देना चाहिए?';
  await off.locator('.ask-input').first().fill(HI);
  const tAsk = Date.now();
  await off.locator('.ask-go').first().click();
  await off.locator('.ask-tools, .ask-error').first().waitFor({ state: 'visible', timeout: 90000 }).catch(() => {});
  await sleep(600);
  await off.locator('.ask-answer').first().scrollIntoViewIfNeeded().catch(() => {});
  await shot(off, '07-official-hindi-ask');
  const hi = await off.evaluate(() => ({
    q: (document.querySelector('.ask-q') || {}).innerText || '', answer: (document.querySelector('.ask-a') || {}).innerText || '',
    tools: [...document.querySelectorAll('.ask-tool')].map((li) => ({ name: (li.querySelector('.ask-tool-name') || {}).textContent, input: (li.querySelector('.ask-tool-in') || {}).textContent, out: ((li.querySelector('.ask-tool-out') || {}).innerText || '').replace(/\s+/g, ' ').slice(0, 160) })),
    meta: ((document.querySelector('.ask-meta') || {}).innerText || '').replace(/\s+/g, ' '), error: (document.querySelector('.ask-error') || {}).innerText || null,
  }));
  const hans = norm(hi.answer);
  res.hindi_ask = { ms: Date.now() - tAsk, ...hi, answer: hans };
  check('item 2 Hindi: the answer is in Hindi (Devanagari)', /[ऀ-ॿ]{3,}/.test(hans), hans.slice(0, 500));
  check('item 2 Hindi: the answer never says there is no urgent pin ("कोई urgent पिन नहीं" or the like) while pins are active', !/कोई\s*(urgent|अर्जेंट|ज़रूरी|जरूरी)?\s*पिन\s*नहीं|कुछ भी (ज़रूरी|जरूरी)|कोई.{0,20}(urgent|अर्जेंट).{0,12}नहीं/i.test(hans) && hi.tools.some((t) => /list_pins/.test(t.name || '')), { answer: hans.slice(0, 500), tools: hi.tools.map((t) => `${t.name}(${t.input}) -> ${t.out}`) });
  check('item 2 Hindi: the answer names no pin id (no p_xxxxxxxx)', !/\bp_[0-9a-f]{4,}\b/i.test(hans), { has_id: /\bp_[0-9a-f]{4,}\b/i.exec(hans) });
  res.hindi_ask.starts_with_sabse_pehle = /^\s*सबसे पहले/.test(hans);
  await sampleNote(off, 'official');

  res.overflow = {
    chat: await chat.evaluate((W) => ({ sw: document.documentElement.scrollWidth, set_width: W }), W).catch(() => null),
  };
  const city1 = JSON.stringify(((await (await fetch(`${BASE}/api/map?room=city&cb=${Date.now()}`)).json()).pins || []).map((p) => [p.id, p.count, p.status, p.last_at]));
  check('city untouched: same pins, counts and statuses before and after', city1 === citySig0, { same: city1 === citySig0 });
} catch (e) {
  check('script error', false, String(e.stack || e).slice(0, 700));
} finally {
  res.spend_end = await spend();
  await browser.close();
  res.finished = new Date().toISOString();
  res.issues.console = [...new Set(res.issues.console)];
  res.issues.failed = [...new Set(res.issues.failed)];
  const p = join(OUT, `gate3fix-stop-${STAMP}.json`);
  writeFileSync(p, JSON.stringify(res, null, 2) + '\n');
  console.log(`gate3fix-stop: ${res.checks.filter((c) => c.ok).length}/${res.checks.length} checks pass; data ${p}`);
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'sample note:', JSON.stringify(res.sampleDataNote.filter((s) => s.hit)));
  console.log('spend start/end:', JSON.stringify(res.spend_start), JSON.stringify(res.spend_end));
}
