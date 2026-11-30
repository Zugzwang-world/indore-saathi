// Gate C3 (B10 core freeze): the landing's reel at one size. On a phone the whole picture visible (the portrait cut) and the captions readable; at 1440 the chapter chip
// clear of the recorded page's heading (the picture); muted at the start, one tap for sound ("Synthetic voice"). Report-only.
import { BASE, startBrowser, newCtx, watch, shot, res, check, ok, finish, sleep, spend, overflow, note, ROOM, phone, W, H } from './b10-prod-gateC-lib.mjs';
res.spend_before = await spend();
const browser = await startBrowser({ gl: false });
const ctx = await newCtx(browser);
const page = await ctx.newPage();
watch(page, 'c3');
const flat = (s) => (s || '').replace(/\s+/g, ' ').trim();
const geo = () => page.evaluate(() => {
  const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), b: Math.round(b.bottom), r: Math.round(b.right) }; };
  const v = document.querySelector('.pt-video');
  const fr = document.querySelector('.pitch .pt-stage') || document.querySelector('.pitch');
  let pic = null;
  if (v && v.videoWidth) { const b = v.getBoundingClientRect(); const s = Math.min(b.width / v.videoWidth, b.height / v.videoHeight); const w = v.videoWidth * s, h = v.videoHeight * s; pic = { x: Math.round(b.x + (b.width - w) / 2), y: Math.round(b.y + (b.height - h) / 2), w: Math.round(w), h: Math.round(h) }; }
  const cap = document.querySelector('.pt-caption'); const chip = document.querySelector('.pt-chip.ch'); const top = document.querySelector('.pt-top'); const honest = document.querySelector('.pt-honest');
  return {
    video: v ? { src: (v.currentSrc || '').replace(location.origin, ''), vw: v.videoWidth, vh: v.videoHeight, muted: v.muted, paused: v.paused, t: Math.round(v.currentTime * 10) / 10, portrait: v.classList.contains('portrait') } : null,
    frame: r(fr), pic, chip: r(chip), chipText: chip ? chip.innerText.replace(/\s+/g, ' ') : null, top: r(top), honest: honest ? honest.innerText : null,
    cap: r(cap), capText: cap ? cap.innerText.replace(/\s+/g, ' ') : null, capFont: cap ? getComputedStyle(cap).fontSize : null, capColor: cap ? getComputedStyle(cap).color : null,
    sound: (() => { const s = document.querySelector('.pt-sound'); return s ? { text: s.innerText.replace(/\s+/g, ' '), pressed: s.getAttribute('aria-pressed'), label: s.getAttribute('aria-label') } : null; })(),
    audios: [...document.querySelectorAll('audio')].map((a) => ({ src: (a.currentSrc || a.getAttribute('src') || '').slice(-40), paused: a.paused, muted: a.muted, vol: a.volume })),
    vp: { w: innerWidth, h: innerHeight },
  };
});
try {
  await page.goto(`${BASE}/?room=${ROOM}`, { waitUntil: 'load' });
  await page.locator('.pitch').first().waitFor({ state: 'attached', timeout: 30000 });
  await page.locator('.pitch').first().scrollIntoViewIfNeeded();
  await sleep(2500);
  const labels = await page.locator('.pt-progress button').evaluateAll((bs) => bs.map((b) => b.getAttribute('aria-label')));
  res.timings.progress_labels = labels;
  const g0 = await geo();
  await shot(page, 'C3', 'start-hook');
  note('start: ' + JSON.stringify({ sound: g0.sound, audios: g0.audios, vid: g0.video }));
  const mutedAtStart = g0.sound && /Tap for sound/.test(g0.sound.text) && g0.sound.pressed === 'false' && g0.audios.every((a) => a.paused || a.muted);
  check('C3', 'it plays muted at the start ("Tap for sound" shown, nothing audible)', ok(mutedAtStart), JSON.stringify({ sound: g0.sound, audios: g0.audios }));
  // jump into the reel: chapter 3, 5, 6
  const jumpTo = async (re, tag) => {
    const i = labels.findIndex((l) => re.test(l || ''));
    if (i < 0) { note(`no progress button for ${re}`); return null; }
    await page.locator('.pt-progress button').nth(i).click();
    await sleep(3500);
    await page.waitForFunction(() => { const v = document.querySelector('.pt-video'); return v && v.videoWidth > 0 && !v.paused; }, null, { timeout: 15000 }).catch(() => {});
    await sleep(1200);
    const g = await geo(); await shot(page, 'C3', tag);
    return g;
  };
  const gA = await jumpTo(/Report|chapter 3|3/i, 'reel-ch3') || await geo();
  const gB = await jumpTo(/city acts|chapter 5|5/i, 'reel-ch5') || gA;
  const gC = await jumpTo(/learns|chapter 6|6/i, 'reel-ch6') || gB;
  res.timings.reel_geo = { ch3: gA, ch5: gB, ch6: gC };
  for (const [tag, g] of [['ch3', gA], ['ch5', gB], ['ch6', gC]]) {
    const inReel = g.video && g.video.vw > 0 && g.pic;
    if (!inReel) { check('C3', `the reel is playing (${tag})`, 'fail', JSON.stringify(g.video)); continue; }
    const f = g.frame;
    const whole = g.pic.x >= f.x - 1 && g.pic.y >= f.y - 1 && g.pic.x + g.pic.w <= f.x + f.w + 1 && g.pic.y + g.pic.h <= f.y + f.h + 1;
    const cutOk = phone ? (g.video.portrait && /portrait/.test(g.video.src) && g.video.vw < g.video.vh) : (!g.video.portrait && /reel\.mp4/.test(g.video.src));
    check('C3', `${phone ? 'phone: the portrait cut, whole picture visible' : '1440: the landscape cut, whole picture visible'} (${tag})`, ok(whole && cutOk), `src ${g.video.src} ${g.video.vw}x${g.video.vh}; frame ${JSON.stringify(f)}; picture ${JSON.stringify(g.pic)}; whole=${whole}`);
    const chipClear = g.chip ? g.chip.b <= g.pic.y + 1 : null;
    check('C3', `${phone ? 'phone' : '1440'}: the chapter chip is clear of the recorded picture and its heading (${tag})`, ok(chipClear), `chip "${g.chipText}" ${JSON.stringify(g.chip)} (bottom ${g.chip && g.chip.b}) vs picture top ${g.pic.y}`);
    const capIn = g.cap && g.cap.x >= f.x - 1 && g.cap.r <= f.x + f.w + 1 && g.cap.b <= f.y + f.h + 1;
    const font = parseFloat(g.capFont || '0');
    check('C3', `${phone ? 'phone' : '1440'}: the caption is readable (inside the frame, font size, text) (${tag})`, ok(capIn && font >= 14 && !!g.capText), `"${g.capText}" ${g.capFont} ${g.capColor}; box ${JSON.stringify(g.cap)}; honest: ${g.honest}`);
  }
  // one tap for sound
  await page.locator('.pt-sound').click();
  await sleep(2500);
  const gS = await geo();
  await shot(page, 'C3', 'sound-on');
  const aud = await page.evaluate(() => (window.__aud || []).filter((a) => a.ev === 'playing').map((a) => a.src.slice(-40)));
  res.timings.after_tap = { sound: gS.sound, audios: gS.audios, video: gS.video, aud };
  check('C3', 'one tap turns the sound on: the button reads "Synthetic voice" (pressed) and a voice track plays', ok(gS.sound && /Synthetic voice/.test(gS.sound.text) && gS.sound.pressed === 'true' && (gS.audios.some((a) => !a.paused && !a.muted) || (gS.video && !gS.video.muted) || aud.length > 0)), JSON.stringify({ sound: gS.sound, audios: gS.audios, videoMuted: gS.video && gS.video.muted, playing: aud }));
  await overflow(page, 'landing');
  note('overflow ' + JSON.stringify(res.timings['overflow:landing']));
} catch (e) { check('script', 'error', 'fail', String(e.stack || e).slice(0, 900)); await shot(page, 'C3', 'error').catch(() => {}); }
finally { await finish(browser); }
