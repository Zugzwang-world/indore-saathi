#!/usr/bin/env node
// Gate O: O1 (the unasked brief) and O2 (approve with one edit, by voice or typed) on /ops?room=bench-b10-prod-p.
//   node docs/verify/gateS-ops12.mjs --size 1440x900 --label desktop --phase o12 --wav /path/approve.wav --dur 3.7
//   node docs/verify/gateS-ops12.mjs --size 390x844  --label phone   --phase o12 --mode text
// --mode voice (default when --wav given): hold the mic button with a fake microphone playing the wav. --mode text: type the line.
// The browser is launched WITHOUT the autoplay override, so the brief's voice is tested as a judge meets it.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, save, sleep, spend, pj, mapState, W, H, phone, arg, since, overflow, note, LABEL , autoCrew } from './b10-prod-full-phone-lib.mjs';
import { launch } from '/Users/hrishikesh/code/indore-saathi/.claude/skills/kit/scripts/pw.mjs';

const WAV = arg('wav', '');
const DUR = Number(arg('dur', '3.7'));
const MODE = arg('mode', WAV ? 'voice' : 'text');
const EXPECT = Number(arg('expect', '5')); // 5 for the typed line DEMO.md gives; 3 when the fake microphone plays out/tts/approve-send3.wav ("Approve, but send 3"; no TTS ledger spend)
const LINE = 'Approve the plan, but make it 5 sweepers';
res.spend_before = await spend();
res.auto_crew_before = await autoCrew();
res.timings.mode = MODE;

const args = [];
if (WAV) args.push('--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', `--use-file-for-fake-audio-capture=${WAV}`);
const browser = await launch({ args });
const ctx = await newCtx(browser);
try {
  const ops = await ctx.newPage();
  watch(ops, 'ops');
  const tOpen = Date.now();
  await ops.goto(`${BASE}/ops?room=bench-b10-prod-p`, { waitUntil: 'load' });
  // when do the three O1 cards appear?
  const seen = {};
  const poll = async (name, fn, ms = 20000) => {
    const t = Date.now();
    while (Date.now() - t < ms) { if (await ops.evaluate(fn).catch(() => false)) { seen[name] = Date.now() - tOpen; return true; } await sleep(80); }
    return false;
  };
  await poll('brief', () => /Your top 3|BRIEF|ब्रीफ़/i.test((document.querySelector('section.oc') || {}).innerText || ''));
  await poll('plan_card', () => !!document.querySelector('.oc-prop'));
  await poll('lessons', () => /Two lessons|LESSONS|सबक/i.test((document.querySelector('section.oc') || {}).innerText || ''));
  // wait up to 15 s for the brief's voice: a "Hear the brief" button (no tap yet) or audio already playing
  const tWait = Date.now();
  let aud0 = { aud: [], hear: 0 };
  while (Date.now() - tWait < 15000) {
    aud0 = await ops.evaluate(() => ({ aud: window.__aud, hear: [...document.querySelectorAll('button')].filter((b) => /Hear the brief/i.test((b.innerText || '') + ' ' + (b.getAttribute('aria-label') || ''))).length }));
    if (aud0.hear > 0 || aud0.aud.some((a) => a.ev === 'playing')) { seen.voice_ready = Date.now() - tOpen; break; }
    await sleep(200);
  }
  await sleep(500);
  res.timings.o1_cards_ms = seen;
  res.timings.o1_before_tap = { audio_events: aud0.aud.length, hear_button: aud0.hear };
  await shot(ops, 'o1-1-opened');
  const text1 = await ops.locator('section.oc').innerText();
  res.o1_text = text1;
  console.log(text1.slice(0, 2500));

  // judge-like: no audio before a tap, then a tap on "Hear the brief" (or a tap anywhere) plays it
  let tTap = null;
  if (aud0.hear > 0) {
    tTap = Date.now();
    await ops.getByRole('button', { name: /Hear the brief/i }).first().click();
  } else if (!aud0.aud.some((a) => a.ev === 'playing')) {
    note('O1: neither a "Hear the brief" button nor audio playing before the first tap');
  }
  if (tTap) await ops.waitForFunction((t) => window.__aud.some((a) => a.ev === 'playing' && a.t >= t), tTap, { timeout: 15000 }).catch(() => {});
  const aud1 = await ops.evaluate(() => window.__aud);
  const playing = aud1.find((a) => a.ev === 'playing');
  res.timings.o1_voice = { before_tap_playing: aud0.aud.some((a) => a.ev === 'playing'), tap_to_playing_ms: playing && tTap ? playing.t - tTap : null, src: playing && playing.src, dur: (aud1.find((a) => a.ev === 'loadedmetadata') || {}).dur };
  await sleep(1500);
  await shot(ops, 'o1-2-voice');

  const flat = text1.replace(/\s+/g, ' ');
  check('O1', 'brief: top 3 open pins, each with count and place', ok(/Your top 3/i.test(flat) && /(1\.|2\.|3\.)/.test(flat) && (flat.match(/reports?: \d+/gi) || []).length >= 3), flat.slice(flat.search(/Your top 3/i), flat.search(/Your top 3/i) + 420));
  check('O1', 'plan card with Approve and Edit: 4 sweepers food court 22:00; lights + 1 patrol parking road 21:00; 2 volunteers Gate 2 18:00, each with its count', ok(/4 extra sweepers at BCC Food Court/i.test(flat) && /1 patrol/i.test(flat) && /from 21:00/.test(flat) && /2 volunteers at BCC Gate 2/i.test(flat) && /from 18:00/.test(flat) && (await ops.getByRole('button', { name: /Approve and dispatch/i }).count()) >= 1 && (await ops.getByRole('button', { name: /^Edit/ }).count()) >= 3), `Edit buttons ${await ops.getByRole('button', { name: /^Edit/ }).count()}; counts "4 sweepers", "1 patrol", "2 volunteers"`);
  check('O1', 'two lessons counted from stored reports (repeat hotspot, peak hour)', ok(/Two lessons/i.test(flat) && /reported on \d+ of the last \d+ days/i.test(flat) && /peak at \d\d:00/i.test(flat)), flat.slice(flat.search(/Two lessons/i), flat.search(/Two lessons/i) + 260));
  check('O1', "B8: a fourth post, \"Tonight's risk\" (tonight's actions from simulated history), follows the brief, the plan and the lessons, with three decision cards", ok(/TONIGHT'S ACTIONS|Tonight.s actions/i.test(text1) && text1.search(/Two lessons/i) < text1.search(/TONIGHT'S ACTIONS|Tonight.s actions/i) && (text1.match(/Approve\n/g) || []).length >= 3), `post present: ${/TONIGHT'S ACTIONS|Tonight.s actions/i.test(text1)}, after the lessons: ${text1.search(/Two lessons/i) < text1.search(/TONIGHT'S ACTIONS|Tonight.s actions/i)}, Approve buttons on screen: ${(text1.match(/Approve\n/g) || []).length}; heading: ${(/Three actions for tonight|Actions for tonight[^\n]*/i.exec(text1) || ['none'])[0]}`);
  check('O1', 'opened unasked, cards in time', ok(seen.brief != null && seen.plan_card != null && seen.lessons != null && seen.lessons < 8000), `brief ${seen.brief} ms, plan card ${seen.plan_card} ms, lessons ${seen.lessons} ms after load`);
  check('O1', "the brief's voice plays", ok(!!playing), `before any tap: ${res.timings.o1_voice.before_tap_playing ? 'playing' : 'waits behind ' + (aud0.hear ? 'a "Hear the brief" button' : 'nothing')}; ${playing ? `after the tap playing in ${res.timings.o1_voice.tap_to_playing_ms} ms, ${res.timings.o1_voice.dur} s of audio` : 'never played'}`);
  await overflow(ops, 'ops-o1');
  const state1 = await pj('/api/ops/state?room=bench-b10-prod-p');
  res.ops_state_after_open = { status: state1.status, keys: Object.keys(state1.body || {}), tasks: ((state1.body || {}).tasks || []).map((t) => ({ agent: t.agent, status: t.status, n: t.crew_size, what: t.what_en, pin: t.pin_id })) };
  console.log(JSON.stringify(res.ops_state_after_open));

  // ---------- O2
  const tBefore = Date.now();
  if (MODE === 'voice') {
    const mic = ops.getByRole('button', { name: /Hold to talk, or tap to start/i });
    const box = await mic.boundingBox();
    await ops.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await ops.mouse.down();
    await sleep(900);
    await shot(ops, 'o2-0-holding');
    await sleep(DUR * 1000 + 300);
  } else {
    await ops.getByRole('textbox', { name: /Message the chief/i }).fill(LINE);
    await shot(ops, 'o2-0-typed');
  }
  const tSend = Date.now();
  if (MODE === 'voice') await ops.mouse.up(); else await ops.getByRole('button', { name: /^Send$/ }).click();
  await sleep(700);
  await shot(ops, 'o2-1-sent');
  await ops.waitForFunction((t) => window.__ev.some((e) => e.url === '/api/ops/turn' && e.type === 'done' && e.t >= t) || window.__ev.some((e) => e.url === '/api/ops/turn' && e.type === 'stream-closed' && e.t >= t), tSend, { timeout: 90000 }).catch(() => {});
  await sleep(1500);
  const ev = (await ops.evaluate(() => window.__ev)).filter((e) => e.t >= tSend && /ops\/turn/.test(e.url || ''));
  const stream = ev.map((e) => ({ at: e.t - tSend, type: e.type, who: e.who, text: e.text, status: e.status }));
  res.o2_stream = stream;
  console.log('O2 stream', JSON.stringify(stream.slice(0, 40)));
  await shot(ops, 'o2-2-after');
  const text2 = (await ops.locator('section.oc').innerText()).replace(/\s+/g, ' ');
  res.o2_text = text2;
  const aft = text2.slice(text2.search(/Approve the plan|approve/i));
  console.log(aft.slice(0, 2500));

  // task state from the server
  const st2 = await pj('/api/ops/state?room=bench-b10-prod-p');
  const tasks = ((st2.body || {}).tasks || []);
  res.o2_tasks = tasks.map((t) => ({ agent: t.agent, status: t.status, crew_size: t.crew_size, counted: t.counted ?? t.counted_size, edited: t.edited_by_official, what: t.what_en, pin: t.pin_id }));
  console.log('tasks', JSON.stringify(res.o2_tasks));
  const heard = ev.find((e) => e.type === 'heard');
  const firstChief = ev.find((e) => e.type === 'message' && e.who && e.who !== 'official');
  res.timings.o2 = { send_to_first_event_ms: ev.length ? ev[0].at - tSend : null, heard_ms: heard ? heard.t - tSend : null, first_reply_ms: firstChief ? firstChief.t - tSend : null, done_ms: (ev.find((e) => e.type === 'done') || {}).t - tSend };
  console.log('o2 timings', JSON.stringify(res.timings.o2));

  // view the plan card and the group
  const card = await ops.locator('.oc-prop').first().innerText().catch(() => '');
  const sweep = tasks.find((t) => t.agent === 'sanitation');
  const nowFlat = (await ops.locator('section.oc').innerText()).replace(/\s+/g, ' ');
  check('O2', `sweepers item shows ${EXPECT}, marked "edited by the official", counted 4 still visible`, ok(!!sweep && sweep.crew_size === EXPECT && /edited by the official/i.test(nowFlat) && /counted 4/i.test(nowFlat)), `server task: ${sweep ? sweep.crew_size : 'none'} ${sweep ? sweep.what : ''}; screen has "edited by the official": ${/edited by the official/i.test(nowFlat)}, "counted 4": ${/counted 4/i.test(nowFlat)}`);
  const acks = { sanitation: /Sanitation[^.]{0,200}/i.exec(nowFlat), women: /Women safety[^.]{0,200}/i.exec(nowFlat), traffic: /Traffic[^.]{0,200}/i.exec(nowFlat) };
  res.o2_ack_snips = Object.fromEntries(Object.entries(acks).map(([k, v]) => [k, v && v[0]]));
  console.log('acks', JSON.stringify(res.o2_ack_snips));
  // the three acknowledgements, read from the stream of this turn (messages from sanitation, women_safety and traffic) and the screen
  const ackFrom = (who) => stream.find((e) => e.type === 'message' && e.who === who && /on it/i.test(e.text || ''));
  check('O2', 'Sanitation, Women safety and Traffic each post their acknowledgement in City Ops', ok(!!ackFrom('sanitation') && !!ackFrom('women_safety') && !!ackFrom('traffic') && /Sanitation: on it/i.test(nowFlat) && /Women safety: on it/i.test(nowFlat) && /Traffic: on it/i.test(nowFlat)), `${['sanitation', 'women_safety', 'traffic'].map((w) => (ackFrom(w) || { text: 'none' }).text).join(' | ')} (in the stream at ${(ackFrom('sanitation') || {}).at} ms after the send)`);
  res.o2_ready = true;

  // map markers: beside the phone on a desktop, through the Map button on a phone
  if (phone) {
    await ops.getByRole('button', { name: /Open the map with the tasks/i }).click();
    await sleep(3500);
  } else { await sleep(2500); }
  await shot(ops, 'o2-3-map');
  const mk = await ops.evaluate(() => ({
    tpins: [...document.querySelectorAll('.rm-tpin')].map((e) => e.getAttribute('aria-label')),
    badges: [...document.querySelectorAll('.rm-task')].map((e) => e.getAttribute('title')),
    legend: (document.querySelector('.ops-legend') || {}).innerText,
  }));
  res.o2_markers = mk;
  console.log('markers', JSON.stringify(mk));
  check('O2', 'task markers (agent icon, status colour) on the map', ok(mk.tpins.length + mk.badges.length >= 3), `${mk.tpins.length} task markers + ${mk.badges.length} pin badges: ${[...mk.tpins, ...mk.badges].slice(0, 6).join(' | ')}`);
  await overflow(ops, 'ops-o2');
} catch (e) {
  check('script', 'error', 'fail', String(e.stack || e).slice(0, 700));
} finally {
  await browser.close();
  res.spend_after = await spend();
  res.auto_crew_after = await autoCrew();
  res.issues.console = [...new Set(res.issues.console)]; res.issues.failed = [...new Set(res.issues.failed)];
  save();
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'pageerrors:', JSON.stringify(res.issues.pageerrors));
  console.log('spend', JSON.stringify(res.spend_before), '->', JSON.stringify(res.spend_after));
}
