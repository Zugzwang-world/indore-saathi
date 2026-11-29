// Gate S part B, phone (390x844): S2 (the loop with its poster, the stall card, "Start the mission") and S3 (the chat sheet: chip, sample photo, the Hinglish line SPOKEN with the fake microphone).
import { BASE, startBrowser, newCtx, watch, shot, pack, res, check, ok, save, sleep, spend, pj, overflow, note, join, ROOM, W, H, REPO, stateFile, since, phone } from './gateSB-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser({ wav: join(REPO, 'out', 'tts', 'story-hinglish.wav') });
const ctx = await newCtx(browser);
const page = await ctx.newPage();
watch(page, 'p23');
const resNames = () => page.evaluate(() => performance.getEntriesByType('resource').map((e) => e.name.replace(location.origin, '')));
const story = () => page.evaluate((r) => JSON.parse(localStorage.getItem(`saathi.story.state.${r}`) || '{}'), ROOM);
try {
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('.s-oneline').waitFor({ state: 'visible', timeout: 15000 });
  await sleep(2500);
  const first = await resNames();
  check('S2', 'phone: no loop, poster or 3D at first open', ok(!first.some((n) => /story-loop|circle-|\.glb/.test(n))), `${first.length} requests`);
  // scroll toward chapter 2 with touch-like wheel steps
  const trace = []; let seenAt = null;
  for (let i = 0; i < 60 && seenAt === null; i++) {
    await page.mouse.wheel(0, 120); await sleep(120);
    const t = await page.evaluate(() => ({ top: Math.round(100 * document.getElementById('ch-2').getBoundingClientRect().top / innerHeight), loop: performance.getEntriesByType('resource').some((e) => /story-loop\.mp4/.test(e.name)), poster: performance.getEntriesByType('resource').some((e) => /story-loop\.jpg/.test(e.name)) }));
    trace.push(`${t.top}${t.poster ? 'p' : ''}${t.loop ? 'L' : ''}`);
    if (t.loop) seenAt = t.top;
  }
  res.timings.loop_trace = trace.join(' ');
  await page.evaluate(() => document.getElementById('ch-2').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await sleep(3500);
  const vid = await page.evaluate(() => { const v = document.querySelector('.s-loop-video'); return v ? { paused: v.paused, t: v.currentTime, dur: v.duration, w: v.videoWidth, h: v.videoHeight, ready: v.readyState, muted: v.muted } : null; });
  await sleep(1500);
  const vid2 = await page.evaluate(() => { const v = document.querySelector('.s-loop-video'); return v ? { t: v.currentTime, paused: v.paused } : null; });
  const poster = await page.evaluate(() => { const i = document.querySelector('.s-loop-poster'); return i ? { ok: i.complete && i.naturalWidth > 0, w: i.naturalWidth } : null; });
  const reqs = await resNames();
  check('S2', 'phone: the loop plays (muted, autoplay) with its poster; requested only as chapter 2 nears', ok(vid && !vid.paused && vid2.t > vid.t && poster && poster.ok && seenAt !== null), `loop requested when chapter 2's top was at ${seenAt}% of the screen (trace ${trace.join(' ')}); video ${JSON.stringify(vid)} then t=${vid2 && vid2.t}; poster ${JSON.stringify(poster)}`);
  check('S2', 'phone: no three.js, no 3D model (loop only)', ok(!reqs.some((n) => /circle-|\.glb|draco/.test(n))), `${reqs.filter((n) => /3d\/|circle|draco/.test(n)).join(', ') || 'none'}`);
  const stall = (await page.locator('.s-stall').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  check('S2', 'phone: the stall card (menu with ₹, the offer, "Simulated stall and offer")', ok(/₹30/.test(stall) && /₹60/.test(stall) && /Simulated stall and offer/.test(stall) && /Unlocks at 15/.test(stall)), stall.slice(0, 360));
  const badge = await page.locator('#ch-2').evaluate((el) => (el.innerText.match(/Stylised 3D, not to scale/g) || []).length);
  check('S2', 'phone: "Stylised 3D, not to scale" shown once', ok(badge === 1), `${badge} occurrence(s)`);
  await shot(page, 'p-s2-loop-top');
  await page.locator('.s-stall').first().scrollIntoViewIfNeeded();
  await shot(page, 'p-s2-stall-card');
  await overflow(page, 'p-s2');
  await page.getByRole('button', { name: 'Start the mission' }).last().click();
  await sleep(2500);
  const after = await page.evaluate(() => ({ ch3: Math.round(document.getElementById('ch-3').getBoundingClientRect().top), sheet: !!document.querySelector('.s-sheet:not([hidden])') || !!document.querySelector('.s-sheet[role=dialog]:not([hidden])'), chip: (document.querySelector('.place-chip') || {}).innerText, cur: (document.querySelector('.s-rail li.current .sr-name') || {}).textContent }));
  check('S2', 'phone: "Start the mission" moves to chapter 3 (the chat sheet opens with the chip)', ok(/Rajwada, by the food stalls/.test(after.chip || '') && after.sheet), JSON.stringify(after));
  await shot(page, 'p-s3-sheet-open');

  // S3 on the phone
  const sampleChip = await page.getByRole('button', { name: /^Sample photo/ }).count();
  check('S3', 'phone (touch): the laptop-only "Sample photo" chip is hidden; the camera button is there', ok(sampleChip === 0 && (await page.getByRole('button', { name: 'Add a photo' }).count()) === 1), `sample chips ${sampleChip}`);
  await page.getByRole('button', { name: 'Add a photo' }).click();
  await page.locator('.cam-sheet').waitFor({ state: 'visible', timeout: 8000 });
  await sleep(2500);
  const cam = await page.evaluate(() => { const v = document.querySelector('.cam video'); return { live: !!(v && v.srcObject), w: v && v.videoWidth, h: v && v.videoHeight, text: document.querySelector('.cam-sheet').innerText.replace(/\s+/g, ' ').slice(0, 300) }; });
  check('S3', 'phone: the in-app camera opens at once (getUserMedia, here a fake camera device)', ok(cam.live && cam.w > 0), JSON.stringify(cam));
  await shot(page, 'p-s3-camera');
  const viaSample = await page.locator('.cam-samplelink').count();
  if (viaSample) await page.locator('.cam-samplelink').click();
  else await page.getByRole('button', { name: 'Choose a photo' }).click();
  await page.locator('.staged').waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
  const staged = (await page.locator('.staged').innerText().catch(() => '')).replace(/\s+/g, ' ');
  check('S3', 'phone: the photo is staged in the composer (labelled sample)', ok(/sample/i.test(staged)), `via ${viaSample ? 'the labelled "Use the sample photo instead" link' : 'file chooser'}; ${staged}`);
  await shot(page, 'p-s3-staged');
  const mic = page.getByRole('button', { name: /Hold to talk/ });
  const mb = await mic.boundingBox();
  await page.mouse.move(mb.x + mb.width / 2, mb.y + mb.height / 2);
  await page.mouse.down(); await sleep(4100); await page.mouse.up();
  const tSend = Date.now();
  const wait = (fn, ms) => page.waitForFunction(fn, tSend, { timeout: ms }).catch(() => {});
  await wait((t) => window.__aud.some((a) => a.ev === 'playing' && /\/audio\/fillers\//.test(a.src) && a.t >= t), 8000);
  await wait((t) => window.__ev.some((e) => e.type === 'pin' && e.t >= t), 30000);
  await wait((t) => window.__ev.some((e) => e.type === 'photo' && e.t >= t), 30000);
  await wait((t) => window.__ev.some((e) => e.type === 'done' && e.t >= t), 40000);
  await sleep(1500);
  const ev = await page.evaluate((t) => window.__ev.filter((e) => e.t >= t), tSend);
  const aud = await page.evaluate((t) => window.__aud.filter((a) => a.t >= t), tSend);
  const filler = aud.find((a) => a.ev === 'playing' && /fillers/.test(a.src));
  const pinEv = ev.find((e) => e.type === 'pin'), photoEv = ev.find((e) => e.type === 'photo');
  const card = (await page.locator('.pin-card').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const bubble = (await page.locator('.bubble-photo').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const heard = (await page.locator('.row.citizen .heard').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
  res.timings.p3 = { filler_ms: since(tSend, filler && filler.t), pin_ms: since(tSend, pinEv && pinEv.t), photo_ms: since(tSend, photoEv && photoEv.t) };
  check('S3', 'phone: filler at once, then the pin at the Rajwada stalls, then the photo verified with "taken live, hh:mm"', ok(filler && pinEv && /garbage/i.test(card) && /Rajwada/i.test(card) && /taken live, \d\d:\d\d/.test(bubble) && /verified/i.test(bubble) && photoEv && photoEv.photo === 'yes'), `filler ${res.timings.p3.filler_ms} ms; pin ${res.timings.p3.pin_ms} ms; photo check ${res.timings.p3.photo_ms} ms; heard "${heard}"; ${card} | ${bubble}`);
  await shot(page, 'p-s3-sheet-after');
  await overflow(page, 'p-s3');
  // Close the sheet: the story comes back, the pin card shows in chapter 3
  await page.waitForFunction(() => !document.querySelector('.s-sheet:not([hidden]) .chat'), null, { timeout: 8000 }).catch(() => {});
  await sleep(1500);
  const rc = (await page.locator('.s-report-card').innerText().catch(() => '')).replace(/\s+/g, ' ');
  check('S3', 'phone: the sheet closes by itself and chapter 3 shows "Your pin is on the map"', ok(/Your pin is on the map/.test(rc)), rc);
  await shot(page, 'p-s3-back-in-story');
  await ctx.storageState({ path: stateFile() });
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 800)); await shot(page, 'p23-error').catch(() => {}); }
finally {
  await browser.close();
  res.spend_after = await spend();
  res.issues.console = [...new Set(res.issues.console)]; res.issues.failed = [...new Set(res.issues.failed)];
  save();
  console.log('console errors:', JSON.stringify(res.issues.console), 'failed:', JSON.stringify(res.issues.failed), 'pageerrors:', JSON.stringify(res.issues.pageerrors));
  console.log('spend', JSON.stringify(res.spend_before), '->', JSON.stringify(res.spend_after));
}
