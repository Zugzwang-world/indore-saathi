// Gate F, F1 (both sizes): the landing. The top fifth: the header, its line and the QR; the four removed lines gone; the pitch plays on its own, muted, with
// captions: three hook scenes (the redrawn portal, the menu bot, the bold line), then the reel (chapters 2 to 6, ending on the learning model); one tap for
// sound labelled "Synthetic voice"; at 390 the reel plays inline and nothing scrolls sideways. Report-only.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, overflow, note, ROOM, W, H, phone, pointsScan, pj } from './b10-prod-full-phone-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser({ gl: false });
const ctx = await newCtx(browser);
const page = await ctx.newPage();
watch(page, 'f1');
try {
  const t0 = Date.now();
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('#ch-1-h').waitFor({ state: 'visible', timeout: 15000 });
  res.timings.h1_visible_ms = Date.now() - t0;
  await sleep(800);
  await shot(page, 'F1', 'first-screen');
  const top = Math.round(H / 5);
  const geo = await page.evaluate(() => {
    const r = (sel) => { const e = document.querySelector(sel); if (!e) return null; const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), right: Math.round(b.right), text: e.innerText ? e.innerText.replace(/\s+/g, ' ').slice(0, 90) : '' }; };
    return { h1: r('#ch-1-h'), line: r('.ld-line'), qr: r('.ld-qr'), qrimg: r('.ld-qr canvas, .ld-qr svg, .ld-qr img'), pitch: r('.ld-pitch'), act: r('.ld-act') };
  });
  res.timings.landing_geo = geo;
  note('landing geometry ' + JSON.stringify(geo));
  check('F1', `the header "Indore Saathi" is in the top fifth (< ${top}px)`, ok(geo.h1 && /Indore Saathi/.test(geo.h1.text) && geo.h1.bottom <= top), JSON.stringify(geo.h1));
  check('F1', 'its line "Indore’s AI companion for visitors, citizens and the city" is in the top fifth', ok(geo.line && /Indore.s AI companion for visitors, citizens and the city/.test(geo.line.text) && geo.line.bottom <= top), JSON.stringify(geo.line));
  const qrOk = geo.qrimg && geo.qrimg.bottom <= top && geo.qrimg.top >= 0 && geo.qrimg.right <= W;
  check('F1', 'the QR code is in the top fifth', ok(qrOk), JSON.stringify(geo.qrimg) + ' / aside ' + JSON.stringify(geo.qr));
  const body = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  const gone = [/plug into IMC/i, /layer built to plug/i, /cleanest/i, /\b311\b/, /own sandbox room/i, /runs live, in your own sandbox/i];
  const found = gone.filter((r) => r.test(body)).map(String);
  check('F1', 'the four removed lines are gone (IMC layer, cleanest-city + source, 311 + source, "runs live in your own sandbox room")', ok(found.length === 0), found.length ? 'still present: ' + found.join(', ') : 'none of the four in the page text');
  // QR decodes to this site? read the canvas into a data url, then decode with the swift helper is overkill: check the QR's aria-label and that it is a real canvas
  const qrInfo = await page.evaluate(() => { const q = document.querySelector('.ld-qr [aria-label], .ld-qr canvas, .ld-qr svg'); return q ? (q.getAttribute('aria-label') || q.tagName) : null; });
  note('QR element: ' + qrInfo);

  // The pitch: poll captions and phases for 75 s
  const poll = []; const caps = [];
  const stage = page.locator('.pt-stage');
  await stage.waitFor({ state: 'visible', timeout: 20000 });
  const v0 = await page.evaluate(() => { const v = document.querySelector('.pt-video'); return v ? { muted: v.muted, paused: v.paused, src: v.currentSrc.replace(location.origin, ''), playsInline: v.playsInline } : null; });
  const sceneOn = () => page.evaluate(() => ({
    hookOn: !!document.querySelector('.pt-hook.on'),
    scene: [...document.querySelectorAll('.pt-hook .pt-scene')].findIndex((e) => e.classList.contains('on')),
    reelOn: !!document.querySelector('.pt-reel.on'),
    cap: (document.querySelector('.pt-caption') || {}).innerText || '',
    chip: (document.querySelector('.pt-chip.ch') || {}).innerText || '',
    honest: (document.querySelector('.pt-honest') || {}).innerText || '',
    end: !!document.querySelector('.pt-end'),
    vt: (() => { const v = document.querySelector('.pt-video'); return v ? Math.round(v.currentTime * 10) / 10 : null; })(),
    vmuted: (() => { const v = document.querySelector('.pt-video'); return v ? v.muted : null; })(),
    vdur: (() => { const v = document.querySelector('.pt-video'); return v ? Math.round(v.duration * 10) / 10 : null; })(),
    vw: (() => { const v = document.querySelector('.pt-video'); return v ? v.videoWidth : null; })(),
    mode: document.querySelector('.pt-montage') ? 'montage' : 'video',
  }));
  const tStart = Date.now();
  let lastKey = '', shots = 0, hookShots = new Set(), reelShots = new Set();
  for (let i = 0; i < 200; i++) {
    const s = await sceneOn();
    const el = Math.round((Date.now() - tStart) / 100) / 10;
    const key = `${s.hookOn ? 'h' + s.scene : s.reelOn ? 'r' : s.end ? 'end' : '-'}|${s.cap}|${s.chip}`;
    if (key !== lastKey) { poll.push({ at: el, ...s }); lastKey = key; }
    if (s.hookOn && !hookShots.has(s.scene) && (s.scene >= 0)) { hookShots.add(s.scene); await sleep(1500); await shot(page, 'F1', `hook-scene${s.scene + 1}`); }
    if (s.reelOn && s.chip && !reelShots.has(s.chip)) { reelShots.add(s.chip); await sleep(1000); await shot(page, 'F1', `reel-${String(reelShots.size).padStart(2, '0')}`); }
    if (s.end) { await shot(page, 'F1', 'end-card'); break; }
    await sleep(400);
  }
  res.pitch_timeline = poll;
  const hookScenes = [...new Set(poll.filter((p) => p.hookOn).map((p) => p.scene))];
  const reelChips = [...new Set(poll.filter((p) => p.reelOn && p.chip).map((p) => p.chip.replace(/\s+/g, ' ')))];
  const reelStart = poll.find((p) => p.reelOn);
  const endAt = poll.find((p) => p.end);
  note(`hook scenes seen ${JSON.stringify(hookScenes)}; reel started at ${reelStart && reelStart.at}s; end card at ${endAt && endAt.at}s; reel chips ${JSON.stringify(reelChips)}`);
  const capsSeen = [...new Set(poll.map((p) => p.cap).filter(Boolean))];
  res.captions_seen = capsSeen;
  check('F1', 'the pitch plays on its own (no tap) with short captions', ok(capsSeen.length >= 5 && !!poll.length), `${capsSeen.length} distinct captions: ${JSON.stringify(capsSeen)}`);
  check('F1', 'the hook plays three scenes in order (portal, menu bot, bold line) before the reel', ok(hookScenes.join(',') === '0,1,2' && reelStart && poll.findIndex((p) => p.reelOn) > poll.findIndex((p) => p.scene === 2)), `scenes ${hookScenes}; honest labels: ${JSON.stringify([...new Set(poll.map((p) => p.honest).filter(Boolean))])}`);
  const vmid = poll.find((p) => p.reelOn && p.vt !== null && p.vt > 1);
  const reelPolls = poll.filter((p) => p.reelOn && p.vmuted !== null);
  check('F1', 'the reel (video, not the montage fallback) runs muted after the hook, on its own', ok(reelStart && reelStart.mode === 'video' && reelPolls.length > 0 && reelPolls.every((p) => p.vmuted === true) && vmid), `mode ${reelStart && reelStart.mode}; video muted in all ${reelPolls.length} polls of the reel before any tap; duration ${reelStart && reelStart.vdur}s, ${reelStart && reelStart.vw}px wide, currentTime advanced to ${vmid && vmid.vt}s`);
  check('F1', 'the reel covers chapters 2 to 6 and ends on the learning model', ok(reelChips.length >= 5 && /6/.test(reelChips[reelChips.length - 1]) && /learn/i.test(reelChips[reelChips.length - 1])), JSON.stringify(reelChips));
  const inline = await page.evaluate(() => { const v = document.querySelector('.pt-video'); if (!v) return null; const b = v.getBoundingClientRect(); return { playsInline: v.playsInline, w: Math.round(b.width), h: Math.round(b.height), l: Math.round(b.left), r: Math.round(b.right), controls: v.controls, fullscreen: !!document.fullscreenElement }; });
  check('F1', phone ? '(phone) the reel plays inline (playsinline, inside the page, no native fullscreen)' : 'the reel plays inline in the pitch frame', ok(inline && inline.playsInline && !inline.fullscreen && inline.r <= W), JSON.stringify(inline));
  await overflow(page, 'landing');
  check('F1', phone ? '(phone) it stacks: no sideways scroll' : 'no sideways scroll', ok(res.timings['overflow:landing'] === 'none'), res.timings['overflow:landing']);
  const pts = await pointsScan(page, 'landing');
  check('F1', 'no points or coins on the landing', ok(pts.length === 0), JSON.stringify(pts));

  // One tap for sound: restart the pitch so the hook is playing, tap the sound button
  await page.evaluate(() => document.getElementById('ch-1').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await page.getByRole('button', { name: /Watch again|Jump to/ }).first().click({ timeout: 3000 }).catch(() => {});
  await page.locator('.pt-progress button').first().click().catch(() => {});
  await sleep(1500);
  const lblBefore = (await page.locator('.pt-sound').innerText().catch(() => '')).replace(/\s+/g, ' ');
  const tTap = Date.now();
  await page.locator('.pt-sound').click();
  await sleep(2500);
  const lblAfter = (await page.locator('.pt-sound').innerText().catch(() => '')).replace(/\s+/g, ' ');
  const aria = await page.locator('.pt-sound').getAttribute('aria-label');
  const aud = await page.evaluate((t) => window.__aud.filter((a) => a.t >= t).map((a) => ({ ev: a.ev, src: a.src, dur: a.dur, err: a.err })), tTap);
  await shot(page, 'F1', 'sound-on');
  const hookPlaying = aud.find((a) => a.ev === 'playing');
  check('F1', 'one tap turns the sound on in the hook; the button says "Synthetic voice" (labelled)', ok(/Tap for sound/i.test(lblBefore) && /Synthetic voice/i.test(lblAfter) && !!hookPlaying), `before "${lblBefore}", after "${lblAfter}", aria "${aria}", audio events ${JSON.stringify(aud.slice(0, 3))}`);
  // jump into the reel with sound on: the video must be unmuted
  const reelBtn = page.locator('.pt-progress button[aria-label*="2. "], .pt-progress button').nth(3);
  await reelBtn.click().catch(() => {});
  await sleep(4000);
  const vs = await sceneOn();
  const vplay = await page.evaluate(() => { const v = document.querySelector('.pt-video'); return v ? { muted: v.muted, paused: v.paused, t: v.currentTime } : null; });
  await shot(page, 'F1', 'reel-with-sound');
  check('F1', 'in the reel the video itself carries the narration once sound is on (unmuted, playing)', ok(vplay && !vplay.muted && !vplay.paused), JSON.stringify({ vplay, chip: vs.chip, cap: vs.cap }));
  const dur = (await sceneOn()).vdur;
  res.timings.reel_duration_s = dur;
  const hd = await pj('/reel/reel.mp4', { method: 'HEAD' }).catch(() => null);
  const manifest = await pj('/reel/manifest.json').catch(() => null);
  res.reel_manifest = manifest && manifest.body ? { status: manifest.status, keys: Object.keys(manifest.body), segments: (manifest.body.segments || []).map((s) => `${s.chapter} ${s.name} ${s.start}-${s.end}`), voice: manifest.body.voice, duration: manifest.body.duration } : null;
  note('reel manifest ' + JSON.stringify(res.reel_manifest));
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 900)); await shot(page, 'F1', 'error').catch(() => {}); }
finally { await finish(browser); }
