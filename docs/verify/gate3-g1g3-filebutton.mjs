#!/usr/bin/env node
// Gate 3, second walk of G1, G2, G3 with voice, exactly as the brief words it: BOTH n01 and n02 go through the chat's file
// button (the first walk, gate3-voice-g1g3.mjs, sent n01 through the hold-to-talk button with a fake microphone). A copy of that script.
// (The old header follows.) Gate 3 walk of G1, G2, G3 WITH VOICE on the live production URL (a copy of gate1-run.mjs). Report-only: it resets only the
// `demo` room (the same call the /presenter button makes). n01 goes through the real hold-to-talk button: Chromium runs with a
// fake microphone that plays the recorded note n01 (mic.wav, 0.5 s of silence first), the script holds the button for the
// length of the note and lets go. n02 goes through the chat's file button, as DEMO.md allows. A second tab watches the map.
//
//   node gate3-voice-g1g3.mjs --size 1440x900 --label desktop --wav /path/n01.wav --dur 4.9
//   node gate3-voice-g1g3.mjs --size 390x844  --label phone   --wav /path/n01.wav --dur 4.9   (map tab is a desktop window)
//
// Writes docs/verify/gate3f-<stamp>-<label>.json and JPGs docs/verify/img/gate3f-<stamp>-<label>-*.jpg
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from '/Users/hrishikesh/code/indore-saathi/.claude/skills/kit/scripts/pw.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('url', 'https://indore-saathi.vercel.app');
const [W, H] = arg('size', '1440x900').split('x').map(Number);
const phone = W < 600;
const LABEL = arg('label', phone ? 'phone' : 'desktop');
const STAMP = arg('stamp', new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '').replace(/^(\d{8})(\d{4})$/, '$1-$2'));
const NOTES = '/Users/hrishikesh/code/indore-saathi/web/content/test-notes/audio';
const WAV = arg('wav', '');
const DUR = Number(arg('dur', '4.9'));
const OUT = '/Users/hrishikesh/code/indore-saathi/docs/verify';
const IMG = join(OUT, 'img');
mkdirSync(IMG, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const res = { mic_for_n01: 'none: n01 and n02 both through the chat file button', url: BASE, size: `${W}x${H}`, label: LABEL, started: new Date().toISOString(), checks: [], issues: { console: [], failed: [] }, sampleDataNote: [] };
const check = (id, ok, detail) => { res.checks.push({ id, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'} ${id}: ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`); };
const shot = async (page, name, opts = {}) => {
  const rel = `img/gate3f-${STAMP}-${LABEL}-${name}.jpg`;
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
  return hit ? hit[0] : null;
};

// Page-side instrumentation: stream events from /api/turn (teed), audio element events, DOM arrivals.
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

const mapState = async (room = 'demo') => {
  const r = await fetch(`${BASE}/api/map?room=${room}&cb=${Date.now()}`);
  const j = await r.json();
  const pins = j.pins || [];
  return { total: pins.length, simulated: pins.filter((p) => p.simulated).length, live: pins.filter((p) => !p.simulated).map((p) => ({ id: p.id, kind: p.kind, place: p.place_name, count: p.count, status: p.status, summary: p.summary })) };
};

// 0. Reset the demo room first, as the brief says.
const r0 = await fetch(`${BASE}/api/reset?room=demo`, { method: 'POST' });
res.reset = { status: r0.status, body: await r0.json().catch(() => null), map: await mapState() };
console.log('reset', JSON.stringify(res.reset));

const browser = await launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const mk = async (w, h, mobile) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile, permissions: ['microphone'] });
  await ctx.addInitScript(INSTRUMENT);
  return ctx;
};

try {
  const ctx = await mk(W, H, phone);
  const chat = await ctx.newPage();
  watch(chat, 'chat');
  const tLoad = Date.now();
  await chat.goto(`${BASE}/chat?room=demo`, { waitUntil: 'load' });
  await chat.getByRole('button', { name: 'Send an audio file' }).waitFor({ state: 'visible', timeout: 15000 });
  res.chat_load_ms = Date.now() - tLoad;
  await shot(chat, '01-chat-open');
  res.chat_has = {
    talk: await chat.getByRole('button', { name: 'Hold to talk' }).isVisible(),
    file: await chat.getByRole('button', { name: 'Send an audio file' }).isVisible(),
  };
  await sampleNote(chat, 'chat-open');

  const turn = async (note, tag, mode = 'file') => {
    let tSend = Date.now();
    if (mode === 'hold') {
      const talk = chat.getByRole('button', { name: 'Hold to talk' });
      const box = await talk.boundingBox();
      await chat.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await chat.mouse.down();
      await sleep(900);
      await shot(chat, `${tag}-0-holding`);
      await sleep(DUR * 1000 + 300);
      tSend = Date.now();           // the clock starts when the finger lets go
      await chat.mouse.up();
    } else {
      await chat.setInputFiles('input[type=file]', join(NOTES, `${note}.mp3`));
    }
    await sleep(600);
    await shot(chat, `${tag}-a-just-sent`);
    await chat.waitForFunction((t) => window.__ev.some((e) => e.type === 'done' && e.t >= t), tSend, { timeout: 45000 }).catch(() => {});
    await chat.waitForFunction((t) => window.__aud.some((a) => a.ev === 'playing' && !a.src.includes('/audio/fillers/') && a.t >= t), tSend, { timeout: 25000 }).catch(() => {});
    await sleep(500);
    await shot(chat, `${tag}-b-reply`);
    // let the spoken reply finish so the next turn is not queued behind it
    await chat.waitForFunction((t) => { const p = window.__aud.find((a) => a.ev === 'playing' && !a.src.includes('/audio/fillers/') && a.t >= t); return !!p && window.__aud.some((a) => (a.ev === 'ended' || a.ev === 'error') && a.t > p.t + 300); }, tSend, { timeout: 30000 }).catch(() => {});
    const d = await chat.evaluate(() => ({ ev: window.__ev, aud: window.__aud, dom: window.__dom }));
    const since = (x) => (x == null ? null : x - tSend);
    const evs = d.ev.filter((e) => e.t >= tSend);
    const first = (type, pred = () => true) => evs.find((e) => e.type === type && pred(e));
    const fillerPlay = d.aud.find((a) => a.ev === 'playing' && a.src.includes('/audio/fillers/') && a.t >= tSend);
    const replyPlay = d.aud.find((a) => a.ev === 'playing' && !a.src.includes('/audio/fillers/') && a.t >= tSend);
    const replyMeta = d.aud.find((a) => a.ev === 'loadedmetadata' && !a.src.includes('/audio/fillers/') && a.t >= tSend);
    const replyEnd = replyPlay && d.aud.find((a) => (a.ev === 'ended' || a.ev === 'error') && a.t > replyPlay.t + 300);
    const audErr = d.aud.filter((a) => a.ev === 'error' && a.t >= tSend);
    const pinCard = d.dom.find((x) => x.kind === 'pin-card' && x.t >= tSend);
    const bubbles = d.dom.filter((x) => x.kind === 'saathi-bubble' && x.t >= tSend);
    const typing = d.dom.find((x) => x.kind === 'typing' && x.t >= tSend);
    const fetchStart = first('fetch-start');
    const done = first('done');
    const heard = await chat.locator('.row.citizen .heard').last().innerText().catch(() => '');
    const cardText = (await chat.locator('.pin-card').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
    return {
      note, heard, card: cardText,
      from_send_ms: {
        fetch_start: since(fetchStart && fetchStart.t),
        typing_indicator: since(typing && typing.t),
        filler_playing: since(fillerPlay && fillerPlay.t),
        heard_event: since(first('heard') && first('heard').t),
        pin_event: since(first('pin') && first('pin').t),
        pin_card_in_dom: since(pinCard && pinCard.t),
        reply_event: since(first('reply') && first('reply').t),
        reply_text_in_dom: since(bubbles.length ? bubbles[bubbles.length - 1].t : null),
        audio_event_arrives: since(first('audio') && first('audio').t),
        reply_audio_playing: since(replyPlay && replyPlay.t),
        reply_audio_ended: since(replyEnd && replyEnd.t),
        done_event: since(done && done.t),
      },
      reply_audio: replyPlay ? { src: replyPlay.src, duration_s: replyMeta && replyMeta.dur, errors: audErr.length } : null,
      filler_src: fillerPlay ? fillerPlay.src : null,
      server_timings: done && done.timings,
      stream: evs.map((e) => ({ at: since(e.t), type: e.type, step: e.step, ms: e.ms, model: e.model, count: e.count, merged: e.merged, text: e.text })),
      saathi_bubbles: bubbles.map((b) => b.text),
    };
  };

  // ---- n01
  const t1 = await turn('n01', '02-n01', 'file');
  res.n01 = t1;
  res.map_after_n01 = await mapState();
  console.log('n01', JSON.stringify(t1.from_send_ms), t1.card);
  const food = (m) => m.live.find((p) => /Food Court/i.test(p.place) && p.kind === 'garbage');
  check('G1 n01: filler plays at once', t1.from_send_ms.filler_playing !== null && t1.from_send_ms.filler_playing < 1500, `${t1.from_send_ms.filler_playing} ms after the file was chosen`);
  check('G1 n01: heard the words (Hinglish)', /food court|dustbin|bin|BCC|Brilliant/i.test(t1.heard), t1.heard);
  check('G1 n01: pin card for garbage at BCC Food Court, count 1', /Garbage/i.test(t1.card) && /Food Court/i.test(t1.card) && /first to report/i.test(t1.card), t1.card);
  check('G1 n01: server holds one live garbage pin at the food court, count 1', !!food(res.map_after_n01) && food(res.map_after_n01).count === 1, res.map_after_n01.live);
  check('G1 n01: spoken reply plays within about 5 s', t1.from_send_ms.reply_audio_playing !== null && t1.from_send_ms.reply_audio_playing <= 6500, `${t1.from_send_ms.reply_audio_playing} ms (audio event arrived ${t1.from_send_ms.audio_event_arrives} ms; reply text ${t1.from_send_ms.reply_text_in_dom} ms)`);

  // ---- G2: second tab before n02
  let mapCtx = ctx;
  if (phone) mapCtx = await mk(1440, 900, false);
  const mapPage = await mapCtx.newPage();
  await mapPage.setViewportSize({ width: 1440, height: 900 });
  watch(mapPage, 'map');
  const tm = Date.now();
  await mapPage.goto(`${BASE}/?room=demo`, { waitUntil: 'load' });
  await mapPage.locator('.pin.live .pin-dot').first().waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
  res.map_load_ms = Date.now() - tm;
  await sleep(2500); // let the map settle and a poll or two land
  const pinInfo = () => mapPage.evaluate(() => ({
    header: (document.querySelector('.map-count') || {}).innerText,
    live: [...document.querySelectorAll('.pin.live')].map((el) => {
      const dot = el.querySelector('.pin-dot'); const cs = getComputedStyle(dot); const r = dot.getBoundingClientRect();
      return { cls: el.className, label: dot.getAttribute('aria-label'), count: Number((el.querySelector('.pin-count') || {}).textContent || 1), bg: cs.backgroundColor, border: cs.borderTopColor + ' ' + cs.borderTopWidth + ' ' + cs.borderTopStyle, hasSimTag: !!el.querySelector('.pin-sim'), box: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
    }),
    sim: (() => { const e = document.querySelector('.pin.sim .pin-dot'); if (!e) return null; const cs = getComputedStyle(e); return { cls: e.parentElement.className, bg: cs.backgroundColor, border: cs.borderTopColor + ' ' + cs.borderTopWidth + ' ' + cs.borderTopStyle }; })(),
    simCount: document.querySelectorAll('.pin.sim').length,
  }));
  res.map_before_n02 = await pinInfo();
  await mapPage.evaluate(() => { window.__noReloadToken = Math.random().toString(36).slice(2); window.__g2 = { seen2: null, seen: [] }; setInterval(() => { const live = [...document.querySelectorAll('.pin.live')].filter((e) => /Food Court/i.test((e.querySelector('.pin-dot') || {}).getAttribute?.('aria-label') || '')); const c = live.length ? Number((live[0].querySelector('.pin-count') || {}).textContent || 1) : 0; const last = window.__g2.seen[window.__g2.seen.length - 1]; if (!last || last.c !== c) window.__g2.seen.push({ t: Date.now(), c, n: live.length }); }, 40); });
  await shot(mapPage, '03-map-before-n02-count1');
  const bb = res.map_before_n02.live.find((l) => /Food Court/i.test(l.label || ''));
  if (bb) await shot(mapPage, '03b-map-pin-crop-before', { clip: { x: Math.max(0, bb.box.x - 140), y: Math.max(0, bb.box.y - 110), width: 320, height: 240 } });
  const tokenBefore = await mapPage.evaluate(() => window.__noReloadToken);
  check('G2 map tab opened before n02 shows the live food-court pin at count 1', !!bb && bb.count === 1, bb ? { label: bb.label, count: bb.count, cls: bb.cls } : res.map_before_n02.live);

  // ---- n02, with the map tab watching
  await chat.bringToFront();
  const t2start = Date.now();
  const t2 = await turn('n02', '04-n02');
  res.n02 = t2;
  res.map_after_n02 = await mapState();
  console.log('n02', JSON.stringify(t2.from_send_ms), t2.card);
  check('G1 n02: the same pin merged, chat card says 2 people reported it', /2 people reported this/.test(t2.card), t2.card);
  check('G1 n02: server holds one live food-court garbage pin with count 2', res.map_after_n02.live.length === 1 && food(res.map_after_n02) && food(res.map_after_n02).count === 2, res.map_after_n02.live);
  check('G1 n02: filler plays at once', t2.from_send_ms.filler_playing !== null && t2.from_send_ms.filler_playing < 1500, `${t2.from_send_ms.filler_playing} ms`);
  check('G1 n02: spoken reply plays within about 5 s', t2.from_send_ms.reply_audio_playing !== null && t2.from_send_ms.reply_audio_playing <= 6500, `${t2.from_send_ms.reply_audio_playing} ms`);

  // G2 outcome, read from the map tab (never reloaded)
  await mapPage.waitForFunction(() => window.__g2.seen.some((s) => s.c === 2), null, { timeout: 15000 }).catch(() => {});
  const g2 = await mapPage.evaluate(() => ({ seen: window.__g2.seen, token: window.__noReloadToken, navEntries: performance.getEntriesByType('navigation').length }));
  const sawTwo = g2.seen.find((s) => s.c === 2);
  const tStartN02 = t2start; // the file is chosen right after this
  res.g2 = { token_same: g2.token === tokenBefore, navEntries: g2.navEntries, seen: g2.seen.map((s) => ({ at_ms_after_n02_send: s.t - tStartN02, count: s.c, pins_matching: s.n })), count2_seen_ms_after_send: sawTwo ? sawTwo.t - tStartN02 : null };
  await sleep(300);
  res.map_after_n02_dom = await pinInfo();
  await shot(mapPage, '05-map-after-n02-count2');
  const ba = res.map_after_n02_dom.live.find((l) => /Food Court/i.test(l.label || ''));
  if (ba) await shot(mapPage, '05b-map-pin-crop-after', { clip: { x: Math.max(0, ba.box.x - 140), y: Math.max(0, ba.box.y - 110), width: 320, height: 240 } });
  check('G2 the pin count goes 1 to 2 on the second tab without a reload', !!sawTwo && g2.token === tokenBefore && g2.navEntries === 1, { ...res.g2, label: ba && ba.label });
  check('G2 still one live pin (merged, not a second pin)', res.map_after_n02_dom.live.length === 1, res.map_after_n02_dom.live.map((l) => `${l.count} x ${l.label}`));
  check('G2 the new pin is drawn filled (live), not a hollow simulated ring', !!ba && /live/.test(ba.cls) && !/sim/.test(ba.cls) && !ba.hasSimTag, { live: ba && { cls: ba.cls, bg: ba.bg, border: ba.border }, simulated_for_contrast: res.map_after_n02_dom.sim });
  await sampleNote(mapPage, 'map');

  // ---- G3
  const how = await ctx.newPage();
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
  const moments = await how.locator('.how-turn .trace-moments').first().innerText().catch(() => '');
  const head = await how.locator('.turn-card').first().innerText().catch(() => '');
  res.g3 = { steps, moments: moments.replace(/\s+/g, ' '), card_head: head.replace(/\s+/g, ' ').slice(0, 500), sample_note: await how.locator('.sample-note').count() };
  await shot(how, '06-how');
  await sampleNote(how, 'how');
  const want = ['transcribe', 'understand', 'scrub', 'place', 'merge', 'store', 'reply', 'voice'];
  const have = steps.map((s) => s.step);
  check('G3 /how lists transcribe, understand, scrub, place, merge, store, reply, voice (from this browser own turn, not the sample)', want.every((w) => have.includes(w)) && res.g3.sample_note === 0, have.join(', '));
  check('G3 every step has milliseconds; AI steps name a model', steps.length >= 8 && steps.every((s) => /\d/.test(s.ms)) && steps.filter((s) => s.model && s.model !== 'code, no model').length >= 3, steps.map((s) => `${s.step}:${s.model}:${s.ms}`).join(' | '));
  check('G3 time to pin and time to first audio are stated', /pin was on the map/i.test(moments) && /first spoken word|first audio/i.test(moments), res.g3.moments);

  // pages a judge also sees at this size
  if (phone) {
    const ph = await ctx.newPage();
    watch(ph, 'home-phone');
    await ph.goto(`${BASE}/?room=demo`, { waitUntil: 'load' });
    await sleep(2500);
    await shot(ph, '07-map-on-phone');
    await sampleNote(ph, 'map-on-phone');
    res.phone_map_overflow = await ph.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  }
  // layout overflow checks on the pages this size touched
  res.overflow = {
    chat: await chat.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth })),
    how: await how.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth })),
  };
} catch (e) {
  check('script error', false, String(e.stack || e).slice(0, 600));
} finally {
  await browser.close();
  res.finished = new Date().toISOString();
  res.issues.console = [...new Set(res.issues.console)];
  res.issues.failed = [...new Set(res.issues.failed)];
  const p = join(OUT, `gate3f-${STAMP}-${LABEL}.json`);
  writeFileSync(p, JSON.stringify(res, null, 2) + '\n');
  console.log(`gate3f ${LABEL}: ${res.checks.filter((c) => c.ok).length}/${res.checks.length} checks pass; data ${p}`);
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'sample-data note:', JSON.stringify(res.sampleDataNote));
}
