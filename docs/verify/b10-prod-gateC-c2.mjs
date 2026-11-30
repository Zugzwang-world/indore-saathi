// Gate C2 (B10 core freeze; derived from gateF-s3.mjs). Gate F, F3 (both sizes): chapter 3 in a fresh room. The phone (the real chat) and the live 2D map mirroring it: the place kept -> your pin appears;
// a voice note -> a voice badge on the pin; the photo (the labelled sample) -> a photo pin with its thumbnail; the city's other pins around it; each step
// in the space around the phone ("Understood: garbage", "Placed: ...", "Photo verified"); motion cards in the chat (not plain bubbles); one callout with the
// two measured times from numbers.json; no step flow and no legend; no points. Voice: the chat's real hold-to-talk fed by Chromium's fake microphone.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, pj, overflow, note, join, ROOM, W, H, REPO, stateFile, since, phone, pointsScan } from './b10-prod-gateC-lib.mjs';
res.spend_before = await spend();
const rs = await pj(`/api/reset?room=${ROOM}`, { method: 'POST' }); res.timings.reset = rs.status;
const WAV = join(REPO, 'out', 'tts', 'story-hinglish.wav');
const browser = await startBrowser({ wav: WAV });
const ctx = await newCtx(browser);
const page = await ctx.newPage();
watch(page, 's3');
const flat = (s) => (s || '').replace(/\s+/g, ' ').trim();
const story = () => page.evaluate((r) => JSON.parse(localStorage.getItem(`saathi.story.state.${r}`) || '{}'), ROOM);
const cards = () => page.evaluate(() => [...document.querySelectorAll('.chat [data-card]')].map((e) => ({ kind: e.getAttribute('data-card'), text: e.innerText.replace(/\s+/g, ' ').slice(0, 160) })));
const trail = () => page.evaluate(() => [...document.querySelectorAll('.cz-trail li')].map((e) => e.innerText.replace(/\s+/g, ' ')));
const mapPins = () => page.evaluate(() => ({
  dots: document.querySelectorAll('.lm-dot').length, sim: document.querySelectorAll('.lm-sim').length, mine: document.querySelectorAll('.lm-ring').length,
  voice: document.querySelectorAll('.lm-voice').length, ok: document.querySelectorAll('.lm-ok').length, callout: (document.querySelector('.lm-callout') || {}).innerText || '',
  thumb: !!document.querySelector('.lm-thumb, .lm-photo, .lm-dot img, .lm img'), canvas: !!document.querySelector('.lm canvas'),
  chips: [...document.querySelectorAll('.cz-map-chip, .cz-map-foot')].map((e) => e.innerText.replace(/\s+/g, ' ')),
}));
try {
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('#ch-1').waitFor({ state: 'attached', timeout: 20000 });
  await sleep(2500);
  await page.getByRole('button', { name: /^Chapter 3: Report/ }).click();
  await sleep(1500);
  if (phone) {
    await page.locator('.cz-status').waitFor({ state: 'visible', timeout: 25000 });
    await sleep(1500);
    await shot(page, 'F3', 'chapter-top');
    await page.locator('.cz-status').click();
  }
  await page.locator('#ch-3 .chat .composer').waitFor({ state: 'visible', timeout: 25000 });
  await page.locator('.lm canvas').first().waitFor({ state: 'attached', timeout: 25000 }).catch(() => {});
  await sleep(3500);
  const chip = flat(await page.locator('#ch-3 .place-chip').innerText().catch(() => ''));
  const sugg = await page.locator('#ch-3 .suggest .sg').evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' ')));
  const chText = flat(await page.evaluate(() => document.getElementById('ch-3').innerText));
  const p0 = await mapPins();
  await shot(page, 'F3', 'before-report');
  check('F3', 'the phone and the live 2D map beside it (map drawn, labelled "mirroring the phone")', ok(p0.canvas && /mirroring the phone/i.test(p0.chips.join(' '))), JSON.stringify(p0));
  check('F3', 'the place is kept: chip "You\'re at Rajwada, by the food stalls"', ok(/You.re at Rajwada, by the food stalls/.test(chip)), chip);
  check('F3', "the city's other pins are around it (simulated background pins on the map)", ok(p0.dots >= 6), `${p0.dots} pins on the live map, ${p0.sim} marked simulated; foot: ${p0.chips.join(' | ')}`);
  check('F3', 'no step flow and no legend (no "step flow", "legend", numbered path infographic)', ok(!/step flow|legend|\bvoice\s*→\s*text/i.test(chText) && (await page.locator('#ch-3 .sg-path, #ch-3 .legend, #ch-3 [class*=legend]').count()) === 0), flat(chText).slice(0, 260));

  // ---- 1. the place + the first line (tap the Hinglish suggestion): the pin appears
  const tA = Date.now();
  await page.locator('#ch-3 .suggest .sg').first().click();
  await page.waitForFunction((t) => window.__ev.some((e) => e.type === 'pin' && e.t >= t), tA, { timeout: 40000 }).catch(() => {});
  const tPin = Date.now();
  await page.waitForFunction((t) => window.__ev.some((e) => e.type === 'done' && e.t >= t), tA, { timeout: 40000 }).catch(() => {});
  await sleep(2500);
  const evA = await page.evaluate((t) => window.__ev.filter((e) => e.t >= t && e.url === '/api/turn'), tA);
  const pinA = evA.find((e) => e.type === 'pin');
  const cA = await cards(); const trA = await trail(); const pA = await mapPins();
  res.timings.f3_text_turn = { pin_ms: since(tA, pinA && pinA.t), server_pin_ms: pinA && pinA.ems };
  await shot(page, 'F3', 'pin-appears');
  const kinds = cA.map((c) => c.kind);
  check('F3', 'the pin appears on the map (your pin, ringed) when the report is placed', ok(pA.mine >= 1 && !!pinA), `your pins on the map: ${pA.mine}; pin event ${since(tA, pinA && pinA.t)} ms after the tap`);
  check('F3', 'the chat shows motion cards (pin, understood, placed, category), not plain bubbles', ok(['pin', 'understood', 'placed'].every((k) => kinds.includes(k))), `cards: ${cA.map((c) => c.kind + ': ' + c.text.slice(0, 70)).join(' | ')}`);
  check('F3', 'each step appears around the phone as it happens ("Understood: garbage", "Placed: Rajwada food stalls")', ok(trA.some((t) => /Understood: ?garbage/i.test(t)) && trA.some((t) => /Placed:.*Rajwada/i.test(t))), JSON.stringify(trA));
  // honest first card wording (DEMO-F header: "On the map" with "first to report")
  const pinCard = cA.find((c) => c.kind === 'pin');
  check('F3', 'the pin card reads "On the map", first to report', ok(pinCard && /On the map/i.test(pinCard.text) && /first to report/i.test(pinCard.text)), pinCard && pinCard.text);

  // ---- 2. a voice note (hold to talk, fake microphone playing the Hinglish line)
  const sheetOpen = async () => page.locator('#ch-3 .chat .composer').isVisible().catch(() => false);
  const reopen = async () => {
    if (!phone) return;
    await sleep(1500);
    if (!(await sheetOpen())) {
      note('phone: the chat sheet was CLOSED by itself; reopening it from the status button');
      await shot(page, 'C2', 'sheet-closed-by-itself');
      await page.locator('.cz-status').click();
      await page.locator('#ch-3 .chat .composer').waitFor({ state: 'visible', timeout: 15000 });
      await sleep(1200);
    }
  };
  if (phone) { await sleep(3000); res.timings.sheet_open_5s_after_pin = await sheetOpen(); check('C2', 'chat sheet still open ~5.5 s after the pin (old build closed it at 2.2 s)', ok(res.timings.sheet_open_5s_after_pin), String(res.timings.sheet_open_5s_after_pin)); await shot(page, 'C2', 'sheet-open-after-pin'); }
  await reopen();
  const mic = page.getByRole('button', { name: /Hold to talk/ });
  const mb = await mic.boundingBox();
  await page.mouse.move(mb.x + mb.width / 2, mb.y + mb.height / 2);
  await page.mouse.down();
  await sleep(1200); await shot(page, 'F3', 'recording');
  await sleep(2900);
  await page.mouse.up();
  const tB = Date.now();
  await page.waitForFunction((t) => window.__aud.some((a) => a.ev === 'playing' && /\/audio\/fillers\//.test(a.src) && a.t >= t), tB, { timeout: 8000 }).catch(() => {});
  await page.waitForFunction((t) => window.__ev.some((e) => e.type === 'done' && e.t >= t), tB, { timeout: 45000 }).catch(() => {});
  await sleep(2500);
  const evB = await page.evaluate((t) => window.__ev.filter((e) => e.t >= t && e.url === '/api/turn'), tB);
  const audB = await page.evaluate((t) => window.__aud.filter((a) => a.t >= t), tB);
  const cB = await cards(); const pB = await mapPins(); const trB = await trail();
  const heard = flat(await page.locator('#ch-3 .row.citizen .heard').last().innerText().catch(() => ''));
  const filler = audB.find((a) => a.ev === 'playing' && /fillers/.test(a.src));
  const reply = audB.find((a) => a.ev === 'playing' && !/fillers/.test(a.src));
  const pinB = evB.find((e) => e.type === 'pin');
  res.timings.f3_voice_turn = { filler_ms: since(tB, filler && filler.t), pin_ms: since(tB, pinB && pinB.t), first_audio_ms: since(tB, reply && reply.t), heard };
  if (phone) { await sleep(2500); const so = await sheetOpen(); res.timings.sheet_open_after_voice = so; check('C2', 'chat sheet still open ~5 s after the voice note', ok(so), String(so)); }
  await shot(page, 'F3', 'voice-badge');
  check('F3', 'a voice note: the filler plays at once, the note is heard, and a voice card shows', ok(!!filler && filler.t - tB < 1500 && cB.some((c) => c.kind === 'voice') && /(rajwada|राज)/i.test(heard)), `filler ${since(tB, filler && filler.t)} ms; heard "${heard}"; voice card: ${(cB.find((c) => c.kind === 'voice') || {}).text}`);
  check('F3', 'a voice badge attaches to your pin on the map', ok(pB.voice >= 1), `voice badges on the map: ${pB.voice}`);
  check('F3', 'the voice note\'s reply is spoken', ok(!!reply), `first non-filler audio ${since(tB, reply && reply.t)} ms after release (${reply && reply.src.slice(0, 40)})`);

  // ---- 3. the photo (labelled sample): staged, then sent alone: it joins the latest report
  await reopen();
  if (phone) {
    await page.getByRole('button', { name: 'Add a photo' }).click();
    await page.locator('.cam-sheet').waitFor({ state: 'visible', timeout: 8000 });
    await sleep(2000);
    await shot(page, 'F3', 'camera');
    if (await page.locator('.cam-samplelink').count()) await page.locator('.cam-samplelink').click(); else await page.getByRole('button', { name: 'Choose a photo' }).click();
  } else {
    await page.getByRole('button', { name: /Sample photo/ }).click();
  }
  await page.locator('#ch-3 .staged').waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
  const staged = flat(await page.locator('#ch-3 .staged').innerText().catch(() => ''));
  await shot(page, 'F3', 'photo-staged');
  const tC = Date.now();
  await page.locator('#ch-3 .st-send').click();
  await page.waitForFunction((t) => window.__ev.some((e) => e.type === 'photo' && e.t >= t), tC, { timeout: 45000 }).catch(() => {});
  await page.waitForFunction((t) => window.__ev.some((e) => e.type === 'done' && e.t >= t), tC, { timeout: 45000 }).catch(() => {});
  await sleep(3000);
  const evC = await page.evaluate((t) => window.__ev.filter((e) => e.t >= t && e.url === '/api/turn'), tC);
  const photoEv = evC.find((e) => e.type === 'photo');
  const cC = await cards(); const pC = await mapPins(); const trC = await trail();
  res.timings.f3_photo_turn = { photo_check_ms: since(tC, photoEv && photoEv.t), verdict: photoEv && photoEv.photo };
  if (phone) { await sleep(2500); const so = await sheetOpen(); res.timings.sheet_open_after_photo = so; check('C2', 'chat sheet still open ~5 s after the photo', ok(so), String(so)); }
  await shot(page, 'F3', 'photo-pin');
  const okCard = cC.find((c) => c.kind === 'photo_verified');
  check('F3', 'the photo (labelled sample) is staged', ok(/sample/i.test(staged)), staged);
  check('F3', 'the photo is verified: a "photo verified" card in the chat and a step beside the phone', ok(!!okCard && trC.some((t) => /Photo verified/i.test(t)) && photoEv && photoEv.photo === 'yes'), `card: ${okCard && okCard.text}; trail: ${trC.filter((t) => /photo/i.test(t)).join(' | ')}; verdict ${photoEv && photoEv.photo} in ${since(tC, photoEv && photoEv.t)} ms`);
  check('F3', 'the pin becomes a photo pin with its thumbnail on the map', ok(pC.ok >= 1 && pC.thumb), `verified ticks ${pC.ok}; thumbnail element: ${pC.thumb}`);
  // ---- the time callout
  const callout = flat(pC.callout);
  check('F3', 'one small callout by the pin reads the two measured times from numbers.json (2.6 s to the pin, 4.1 s to the spoken reply)', ok(/2\.6 s/.test(callout) && /4\.1 s/.test(callout)), callout);
  const nums = (await pj('/numbers.json')).body;
  res.timings.numbers_json_check = nums ? { pin: nums.TIME_TO_PIN_MEDIAN_S, audio: nums.TIME_TO_FIRST_AUDIO_MEDIAN_S } : 'numbers.json not served at /numbers.json (read from the bundle)';
  const pts = await pointsScan(page, 'ch3');
  check('F3', 'no points or coins on chapter 3', ok(pts.length === 0), JSON.stringify(pts));
  // the chapter ends on your own pin
  if (phone) {
    await page.locator('.s-sheet-close').click(); await sleep(1500);
    const closed = !(await sheetOpen());
    await shot(page, 'C2', 'closed-by-hand');
    const st = flat(await page.locator('.cz-status').innerText().catch(() => ''));
    check('C2', 'closing the sheet by hand works (composer hidden, status "Your pin is on the map")', ok(closed && /Your pin is on the map/i.test(st)), `closed=${closed}; status: ${st}`);
    await page.locator('.cz-status').click(); await sleep(1500);
    const re = await sheetOpen();
    await shot(page, 'C2', 'reopened');
    check('C2', '"Your pin is on the map" reopens the sheet', ok(re), String(re));
    await page.locator('.s-sheet-close').click().catch(() => {}); await sleep(1200);
  } else {
    const lay = await page.evaluate(() => { const r = (q) => { const e = document.querySelector(q); if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; }; return { phone: r('#ch-3 .cz-phone'), map: r('#ch-3 .cz-mapbox'), status: !!document.querySelector('.cz-status'), sheetClose: !!document.querySelector('.s-sheet-close') }; });
    res.timings.desktop_layout = lay;
    check('C2', '1440: chapter 3 laid out as before (phone 372x760 at x482, map 510x760 at x872, no sheet, no status button)', ok(lay.phone && lay.map && !lay.status && !lay.sheetClose && lay.phone.w === 372 && lay.map.w === 510), JSON.stringify(lay));
  }
  const own = await story();
  const ownPin = own.report && own.report.pin;
  await page.evaluate(() => document.getElementById('ch-3').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await sleep(800);
  await shot(page, 'F3', 'chapter-end');
  const endTxt = flat(await page.evaluate(() => document.getElementById('ch-3').innerText));
  check('F3', 'the chapter ends on your own pin', ok(!!ownPin && (phone ? /Your pin is on the map/i.test(endTxt) : pC.mine >= 1)), `story state pin ${ownPin && ownPin.place_name}; ${phone ? endTxt.slice(0, 160) : 'your pin ringed on the map'}`);
  const final = await pj(`/api/map?room=${ROOM}`);
  const mine = ((final.body || {}).pins || []).filter((p) => !p.simulated);
  res.server_pins = mine.map((p) => ({ kind: p.kind, place: p.place_name, count: p.count, verified: p.verified }));
  await overflow(page, 'ch3');
  note('room ' + ROOM + ': ' + JSON.stringify(res.server_pins));
  await ctx.storageState({ path: stateFile() });
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 900)); await shot(page, 'F3', 'error').catch(() => {}); }
finally { await finish(browser); }
