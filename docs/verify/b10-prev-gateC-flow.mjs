// Gate C4 and C5 (B10 core freeze). Chapter 3 by voice after the sample line (when --prep is given; else it continues the room the C2 walk left), then chapter 5's
// Sanitation flow to its close: the citizen's "Fixed" is checked for script (Latin for Hinglish, Devanagari for Hindi), and the one-tap "Approve, but send 3" is timed
// from the tap to the first sound (the filler) and to the chief's first word. Derived from gateF-s3.mjs and gateF-s5.mjs. Report-only.
//   run: --size 390x844 --room t-b10c01 --phase flow [--prep hi|hinglish --wav /path.wav --hold 4200] [--lang hinglish|hi]
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, pj, overflow, note, ROOM, phone, existsSync, stateFile, arg } from './b10-prev-gateC-lib.mjs';
res.spend_before = await spend();
const PREP = arg('prep', ''); const TOGETHER = arg('together', '') === '1'; const NOFLOW = arg('noflow', '') === '1'; const WAVF = arg('wav', ''); const HOLD = Number(arg('hold', '4200')); const LANG = arg('lang', PREP || 'hinglish');
const browser = await startBrowser({ wav: WAVF || undefined });
const ctx = await newCtx(browser, { storageState: !PREP && existsSync(stateFile()) ? stateFile() : undefined });
await ctx.addInitScript(() => {
  window.__tap = null;
  document.addEventListener('click', (e) => { if (e.target && e.target.closest && e.target.closest('.fs-say')) window.__tap = Date.now(); }, true);
});
const page = await ctx.newPage();
watch(page, 'flow');
const flat = (s) => (s || '').replace(/\s+/g, ' ').trim();
const DEV = /[ऀ-ॿ]/; const LAT = /[A-Za-z]/;
const fs = () => page.evaluate(() => ({
  items: [...document.querySelectorAll('.fs-items li')].map((l) => ({ w: l.innerText.replace(/\s+/g, ' '), done: l.classList.contains('done') })),
  running: !!document.querySelector('.fs-running'),
  chats: [...document.querySelectorAll('.fs-chat')].map((c) => ({ cls: c.className, text: c.innerText.replace(/\s+/g, ' ').slice(0, 300), img: !!c.querySelector('img') })),
}));
try {
  if (PREP) {
    const rs = await pj(`/api/reset?room=${ROOM}`, { method: 'POST' }); res.timings.reset = rs.status;
  }
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('#ch-1').waitFor({ state: 'attached', timeout: 20000 });
  await sleep(2500);
  if (PREP) {
    await page.getByRole('button', { name: /^Chapter 3: Report/ }).click();
    await sleep(1500);
    if (phone) { await page.locator('.cz-status').waitFor({ state: 'visible', timeout: 90000 }); await sleep(1500); await page.locator('.cz-status').click(); }
    await page.locator('#ch-3 .chat .composer').waitFor({ state: 'visible', timeout: 90000 });
    await sleep(3000);
    const sugg = await page.locator('#ch-3 .suggest .sg').evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' ')));
    res.timings.suggestions = sugg;
    const idx = PREP === 'hi' ? sugg.findIndex((t) => /[ऀ-ॿ]/.test(t)) : sugg.findIndex((t) => /Rajwada ke paas/i.test(t));
    await shot(page, 'C4', `${PREP}-before-line`);
    const tA = Date.now();
    await page.locator('#ch-3 .suggest .sg').nth(idx).click();
    await page.waitForFunction((t) => window.__ev.some((e) => e.type === 'done' && e.t >= t), tA, { timeout: 60000 }).catch(() => {});
    await sleep(3000);
    await shot(page, 'C4', `${PREP}-line-pinned`);
    const sheet = async () => page.locator('#ch-3 .chat .composer').isVisible().catch(() => false);
    if (phone && !(await sheet())) { note('sheet closed itself before the voice note; reopening'); await page.locator('.cz-status').click(); await page.locator('#ch-3 .chat .composer').waitFor({ state: 'visible', timeout: 15000 }); await sleep(1000); }
    if (PREP !== 'line') {
    const mic = page.getByRole('button', { name: /Hold to talk/ });
    const mb = await mic.boundingBox();
    await page.mouse.move(mb.x + mb.width / 2, mb.y + mb.height / 2);
    await page.mouse.down();
    await sleep(1500); await shot(page, 'C4', `${PREP}-recording`); await sleep(Math.max(0, HOLD - 1500));
    await page.mouse.up();
    const tB = Date.now();
    await page.waitForFunction((t) => window.__ev.some((e) => e.type === 'done' && e.t >= t), tB, { timeout: 60000 }).catch(() => {});
    await sleep(3500);
    const heard = flat(await page.locator('#ch-3 .row.citizen .heard').last().innerText().catch(() => ''));
    const bubbles = await page.evaluate(() => [...document.querySelectorAll('#ch-3 .chat .bubble.saathi')].map((b) => b.innerText.replace(/\s+/g, ' ').trim()));
    res.timings.voice = { heard, saathi_bubbles: bubbles, sheet_open: await sheet() };
    const reply = bubbles[bubbles.length - 1] || '';
    await shot(page, 'C4', `${PREP}-voice-done`);
    note(`voice note heard: "${heard}"; Saathi's last bubbles: ${JSON.stringify(bubbles.slice(-2))}`);
    check('C4', `${PREP}: the sample line, then the voice note, make the report (voice card, heard text)`, ok(!!heard), `heard "${heard}"`);
    if (PREP === 'hinglish') check('C4', 'hinglish: Saathi\'s reply to the voice note is in Latin script', ok(!!reply && LAT.test(reply) && !DEV.test(reply)), reply.slice(0, 200));
    if (PREP === 'hi') check('C4', 'hi: Saathi\'s reply to the voice note is Devanagari', ok(DEV.test(reply)), reply.slice(0, 200));
    }
    await ctx.storageState({ path: stateFile() });
  }
  if (arg('stop', '') === '1') { await finish(browser); process.exit(0); }
  // the user and the pin
  const info = await page.evaluate((r) => {
    const st = JSON.parse(localStorage.getItem(`saathi.story.state.${r}`) || '{}');
    const vals = []; const keys = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); keys.push(k); const v = localStorage.getItem(k) || ''; const m = v.match(/(?:^|["':\s])((?:u|wa)-[A-Za-z0-9]{6,32})(?:$|["',\s])/); if (m && k.indexOf('story.state') < 0 && k.indexOf('chat') < 0) vals.push({ k, v: m[1] }); }
    return { pin: st.report && st.report.pin && st.report.pin.id, user: (vals[0] || {}).v, ukey: (vals[0] || {}).k, keys };
  }, ROOM);
  res.timings.info = { pin: info.pin, user: info.user ? info.user.slice(0, 5) + '…' : null, ukey: info.ukey, keys: info.keys };
  if (TOGETHER) {
    if (phone && await page.locator('.s-sheet-close').isVisible().catch(() => false)) { await page.locator('.s-sheet-close').click(); await sleep(1200); }
    await page.getByRole('button', { name: /^Chapter 4/ }).click(); await sleep(2000);
    await page.locator('#ch-4 .s-do-btn').first().scrollIntoViewIfNeeded();
    const tT = Date.now();
    await page.locator('#ch-4 .s-do-btn').first().click();
    let st4 = null;
    for (let i = 0; i < 90; i++) { await sleep(2000); st4 = await page.evaluate((r) => { const st = JSON.parse(localStorage.getItem(`saathi.story.state.${r}`) || '{}'); return { watch: st.watch && st.watch.done, dark: st.dark && st.dark.status, notes: st.watch && (st.watch.notes || []).map((n) => n.status) }; }, ROOM); if (st4.watch && st4.dark === 'done') break; }
    res.timings.together = { ms: Date.now() - tT, ...st4 };
    await shot(page, 'C5', `${LANG}-chapter4-done`);
    note('chapter 4 done: ' + JSON.stringify(res.timings.together));
    await sleep(2500);
  }
  // ---- chapter 5
  if (phone && await page.locator('.s-sheet-close').isVisible().catch(() => false)) { await page.locator('.s-sheet-close').click(); await sleep(1200); }
  await page.getByRole('button', { name: /^Chapter 5: The city acts/ }).click();
  await page.locator('.ot').first().waitFor({ state: 'visible', timeout: 60000 });
  await page.locator('.cg-flow').first().waitFor({ state: 'visible', timeout: 30000 });
  await sleep(5000);
  await shot(page, 'C5', `${LANG}-chapter5`);
  // ---- the one-tap "Approve, but send 3": the card waits for the official as the chapter opens (before the flow)
  let approve = null;
  await page.locator('.fs-say').waitFor({ state: 'visible', timeout: arg('noapprove', '') === '1' ? 1 : 60000 }).catch(() => {});
  if (await page.locator('.fs-say').isVisible().catch(() => false)) {
    await page.locator('.fs-say').scrollIntoViewIfNeeded().catch(() => {});
    await sleep(800);
    await shot(page, 'C5', `${LANG}-before-approve`);
    const label = flat(await page.locator('.fs-say').innerText());
    await page.evaluate(() => { window.__aud.length = 0; window.__ev.length = 0; window.__tap = null; });
    const tPw = Date.now();
    await page.locator('.fs-say').click();
    await page.waitForFunction(() => window.__tap, null, { timeout: 5000 }).catch(() => {});
    const tap = await page.evaluate(() => window.__tap) || tPw;
    await page.waitForFunction(() => window.__aud.some((a) => a.ev === 'playing'), null, { timeout: 15000, polling: 25 }).catch(() => {});
    await page.waitForFunction(() => window.__aud.some((a) => a.ev === 'playing' && !/\/audio\/fillers\//.test(a.src)), null, { timeout: 45000, polling: 50 }).catch(() => {});
    await sleep(3000);
    const aud = await page.evaluate(() => window.__aud.slice()); const evs = await page.evaluate(() => window.__ev.slice());
    const playing = aud.filter((a) => a.ev === 'playing');
    const filler = playing.find((a) => /\/audio\/fillers\//.test(a.src)); const chief = playing.find((a) => !/\/audio\/fillers\//.test(a.src));
    approve = { label, tap_to_first_sound_ms: playing[0] ? playing[0].t - tap : null, first_src: playing[0] && playing[0].src.slice(0, 60), filler_ms: filler ? filler.t - tap : null, chief_first_word_ms: chief ? chief.t - tap : null, chief_src: chief && chief.src.slice(0, 40), playing: playing.map((a) => ({ at_ms: a.t - tap, src: a.src.slice(0, 50), dur: a.dur })), events: evs.map((e) => ({ at_ms: e.t - tap, type: e.type, step: e.step || undefined })).slice(0, 16) };
    res.timings.approve = approve;
    await shot(page, 'C5', `${LANG}-approved-spoken`);
    note('approve: ' + JSON.stringify({ ...approve, events: undefined }));
    // let the chief's second clip finish and the card settle
    await sleep(6000);
  }
  // ---- the flow, to its close
  const tile = page.locator('.cg-flow').nth(0);
  await tile.scrollIntoViewIfNeeded();
  const t0 = Date.now();
  if (!NOFLOW) await tile.click();
  let state = NOFLOW ? 'skipped' : 'running', ticks = [], lastDone = -1;
  for (let i = 0; i < (NOFLOW ? 0 : 300); i++) {
    await sleep(500);
    const s = await fs();
    const dn = s.items.filter((x) => x.done).length;
    if (dn !== lastDone) { ticks.push({ at: Date.now() - t0, done: dn, of: s.items.length }); lastDone = dn; }
    const info2 = await page.evaluate(() => { const t = document.querySelectorAll('.cg-flow')[0]; return t ? t.className : 'MISSING'; });
    if (/\bdone\b/.test(info2) && !s.running) { state = 'done'; break; }
    if (/\berror\b/.test(info2)) { state = 'error'; break; }
  }
  await sleep(2500);
  const s = await fs();
  await shot(page, 'C4', `${LANG}-flow-done`);
  res.timings.flow = { state, ms: Date.now() - t0, ticks, items: s.items.map((x) => (x.done ? '[x] ' : '[ ] ') + x.w), chats: s.chats };
  if (!NOFLOW) check('C5', 'the Sanitation flow reaches its close (all steps ticked, "Fixed, in your chat")', ok(state === 'done' && s.items.length > 0 && s.items.every((x) => x.done) && s.chats.some((c) => /ok/.test(c.cls) && /Fixed, in your chat/i.test(c.text))), `${state}; ${s.items.filter((x) => x.done).length}/${s.items.length}; ${s.chats.map((c) => c.text.slice(0, 110)).join(' || ')}`);
  if (approve) {
    check('C5', 'a sound within 1.5 s of the tap (the neutral filler)', ok(approve.filler_ms !== null && approve.filler_ms <= 1500), `tap to first sound ${approve.tap_to_first_sound_ms} ms (${approve.first_src}); filler ${approve.filler_ms} ms`);
    check('C5', 'the chief\'s first word: time from the tap (B9 baseline 9.3 to 9.8 s)', ok(approve.chief_first_word_ms !== null && approve.chief_first_word_ms < 9300), `${approve.chief_first_word_ms} ms (${approve.chief_src}); audio plays: ${approve.playing.map((p) => p.at_ms + 'ms ' + p.src.slice(0, 28)).join(' | ')}`);
  } else if (arg('noapprove', '') !== '1') check('C5', 'the approve button was offered before the flow (it needs chapter 4 first)', 'fail', 'the "Approve, but send 3" button never showed');
  // the citizen's thread
  let thread = null;
  if (info.user) { const r = await pj(`/api/thread?room=${ROOM}&user=${info.user}`); thread = r.body && r.body.messages; }
  const fixedMsgs = (thread || []).filter((m) => m.from === 'official' || /fixed|ठीक/i.test(m.text || '')).map((m) => ({ from: m.from, text: m.text }));
  res.timings.thread_official = fixedMsgs;
  const allText = fixedMsgs.map((m) => m.text).join(' ');
  const fixedLine = (fixedMsgs.find((m) => /fixed|ठीक/i.test(m.text)) || {}).text || '';
  const fixedChat = s.chats.map((c) => c.text).join(' ');
  note(`"Fixed" text in the thread: ${JSON.stringify(fixedMsgs)}`);
  if (NOFLOW) { /* no flow run in this walk */ } else if (LANG === 'hinglish') check('C4', 'Hinglish: the citizen\'s "Fixed" is in Latin script (no Devanagari)', ok(!!fixedLine && LAT.test(fixedLine) && !DEV.test(allText)), `thread: ${JSON.stringify(fixedMsgs).slice(0, 400)}`);
  else check('C4', 'Hindi: the citizen\'s "Fixed" is in Devanagari', ok(!!fixedLine && DEV.test(fixedLine)), `thread: ${JSON.stringify(fixedMsgs).slice(0, 400)}`);
  // the phone's chat as the citizen sees it
  if (phone) { await page.getByRole('button', { name: /^Chapter 3: Report/ }).click().catch(() => {}); await sleep(1500); await page.locator('.cz-status').click().catch(() => {}); await sleep(1500); }
  const chatTxt = await page.evaluate(() => [...document.querySelectorAll('#ch-3 .chat .bubble, #ch-3 .chat [data-card]')].map((b) => b.innerText.replace(/\s+/g, ' ').trim()).slice(-8));
  res.timings.citizen_chat_tail = chatTxt;
  await shot(page, 'C4', `${LANG}-citizen-chat`);
  await overflow(page, 'flow');
  await ctx.storageState({ path: stateFile() });
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 900)); await shot(page, 'C4', 'error').catch(() => {}); }
finally { await finish(browser); }
