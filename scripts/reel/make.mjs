// The reel's maker (B9 LANDING). Cuts the takes record.mjs filmed into one segment per chapter (2 to 6), stitches them
// with short crossfades, adds the synthetic narration (the captions, voiced through the TTS ledger, cached by text), and
// writes the site's files: web/public/reel/ { reel.mp4 (one H.264 file, -preset veryfast, under 8 MB), poster.jpg,
// stills/ch2..6.jpg (the montage's), hook-voice.mp3, reel-voice.mp3, reel.json (the manifest the page reads) }.
//
//   node scripts/reel/make.mjs [--take out/reel/<stamp>] [--url <site, for the 3D loop fallback>] [--no-voice] [--no-video] [--keep] [--pub dir]
//
// --no-video writes the stills, the voices and a manifest without a video, so the page plays the montage (the fallback).
// Voices: KIT_ELEVENLABS_CAP_USD=5.77 (the B9 cap) unless already set; each line is a few hundred characters at most.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '..', '..');
const MAIN = '/Users/hrishikesh/code/indore-saathi';
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const flag = (k) => process.argv.includes(`--${k}`);
const OUTS = [join(REPO, 'out', 'reel'), join(MAIN, 'out', 'reel')].filter(existsSync);
const newest = () => OUTS.flatMap((d) => readdirSync(d).filter((x) => /^\d{8}T\d{4}$/.test(x)).map((x) => join(d, x))).sort((a, b) => a.split('/').pop().localeCompare(b.split('/').pop())).pop();
const TAKE = resolve(arg('take', newest() || ''));
// --pub writes somewhere else (a dry run that leaves the site's reel alone).
const PUB = resolve(arg('pub', join(REPO, 'web', 'public', 'reel')));
const WORK = join(TAKE, 'work');
const VOICE_CACHE = join(MAIN, 'out', 'reel', 'voice');
const FPS = 30, OW = 1280, OH = 720, X = 0.5; // output size, crossfade seconds
const BG = '0x17112A';
const SEG = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 10 };
const NAMES = { 2: 'Explore', 3: 'Report', 4: 'Together', 5: 'The city acts', 6: 'The city learns' };
const MAX_MB = 7.6;

if (!TAKE || !existsSync(join(TAKE, 'marks.json'))) { console.error(`make: no take with marks.json (${TAKE || 'none'}); run record.mjs first`); process.exit(2); }
mkdirSync(WORK, { recursive: true });
mkdirSync(join(PUB, 'stills'), { recursive: true });
mkdirSync(VOICE_CACHE, { recursive: true });
const marks = JSON.parse(readFileSync(join(TAKE, 'marks.json'), 'utf8'));
const BASE = (arg('url', marks.url || '') || '').replace(/\/+$/, '');
const log = (s) => console.log('make:', s);
const ff = (args) => { const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { encoding: 'utf8' }); if (r.status !== 0) throw new Error(`ffmpeg failed: ${(r.stderr || '').slice(-600)}`); };
const probeDur = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', f], { encoding: 'utf8' }).trim());
const mb = (f) => (statSync(f).size / 1048576).toFixed(2);

// ---- 1. The segments: which take, which window, which crop ----
const frames = (take) => { const f = join(TAKE, take, 'frames.json'); return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : []; };
const segs = [];
const A = marks.takes?.A, B = marks.takes?.B, C = marks.takes?.C;
if (A?.frames && A.canvasAt) segs.push({ chapter: 2, take: 'takeA', t0: A.canvasAt + 0.4, t1: Math.min(A.t1, A.canvasAt + 0.4 + SEG[2]), region: A.region });
else segs.push({ chapter: 2, loop: true });
if (B?.frames && B.seen?.length) {
  for (const n of [3, 4, 5]) {
    const i = B.seen.findIndex((s) => s.ch === n);
    if (i < 0) { log(`chapter ${n}: not reached in take B`); continue; }
    const tStart = B.seen[i].t;
    const after = B.seen.slice(i + 1).find((s) => s.ch !== n);
    const tEnd = after ? after.t : B.t1;
    const t1 = tEnd;
    const t0 = Math.max(tStart + 0.9, t1 - SEG[n]);
    if (t1 - t0 < 3) { log(`chapter ${n}: only ${(t1 - t0).toFixed(1)} s, skipped`); continue; }
    segs.push({ chapter: n, take: 'takeB', t0, t1 });
  }
}
// A chapter "Do it all for me" did not reach: the last seconds of its own "Do it for me" take.
for (const n of [3, 4, 5]) {
  const T = marks.takes?.[`B${n}`];
  if (segs.some((s) => s.chapter === n) || !T?.frames) continue;
  segs.push({ chapter: n, take: `takeB${n}`, t0: Math.max(T.t0 + 0.8, T.t1 - SEG[n]), t1: T.t1 });
}
segs.sort((a, b) => a.chapter - b.chapter);
if (C?.frames) segs.push({ chapter: 6, take: 'takeC', t0: C.t0 + 0.4, t1: Math.min(C.t1 - 0.2, C.t0 + 0.4 + SEG[6] + 1.5) });
log(`segments: ${segs.map((s) => `${s.chapter}${s.loop ? ' (loop)' : ` ${(s.t1 - s.t0).toFixed(1)} s`}`).join(', ')}`);

// ---- 2. Each segment to a 1280x720, 30 fps clip ----
const fit = `scale=${OW}:${OH}:force_original_aspect_ratio=decrease:flags=lanczos,pad=${OW}:${OH}:(ow-iw)/2:(oh-ih)/2:color=${BG},setsar=1,fps=${FPS},format=yuv420p`;
function clipFromFrames(s, out) {
  const fr = frames(s.take);
  if (!fr.length) throw new Error(`${s.take} has no frames`);
  let first = 0;
  for (let i = 0; i < fr.length; i++) if (fr[i].ts <= s.t0) first = i;
  const pick = fr.slice(first).filter((f, i) => i === 0 || f.ts < s.t1);
  const lines = ['ffconcat version 1.0'];
  pick.forEach((f, i) => {
    const start = Math.max(f.ts, s.t0);
    const end = i + 1 < pick.length ? pick[i + 1].ts : s.t1;
    const d = Math.max(0.001, end - start);
    lines.push(`file '${join(TAKE, s.take, f.f)}'`, `duration ${d.toFixed(4)}`);
  });
  lines.push(`file '${join(TAKE, s.take, pick[pick.length - 1].f)}'`);
  const list = join(WORK, `seg${s.chapter}.txt`);
  writeFileSync(list, lines.join('\n') + '\n');
  const crop = s.region ? `crop=${s.region.w}:${s.region.h}:${s.region.x}:${s.region.y},` : '';
  ff(['-f', 'concat', '-safe', '0', '-i', list, '-vf', `${crop}${fit}`, '-t', (s.t1 - s.t0).toFixed(3), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '15', '-an', out]);
}
/** Mean luma of a clip (0 to 255): a blank or failed 3D capture is near black or one flat colour. */
function lumaStats(f) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-i', f, '-vf', 'signalstats,metadata=print', '-f', 'null', '-'], { encoding: 'utf8' });
  const y = [...(r.stderr || '').matchAll(/signalstats\.YAVG=([\d.]+)/g)].map((m) => Number(m[1]));
  const d = [...(r.stderr || '').matchAll(/signalstats\.YDIF=([\d.]+)/g)].map((m) => Number(m[1]));
  const avg = (a) => (a.length ? a.reduce((x, v) => x + v, 0) / a.length : 0);
  return { yavg: avg(y), ydif: avg(d) };
}
async function loopClip(out) {
  // The site's own 3D loop (the SCENE lane re-records it from the desktop scene): the deployed one, else the repo's.
  const dl = join(WORK, 'story-loop.mp4');
  if (BASE) {
    try {
      const host = new URL(BASE).host;
      const tok = process.env.VERCEL_OIDC_TOKEN;
      const r = await fetch(`${BASE}/3d/story-loop.mp4`, { headers: tok && host.endsWith('.vercel.app') ? { 'x-vercel-trusted-oidc-idp-token': tok } : {} });
      if (r.ok && (r.headers.get('content-type') || '').startsWith('video/')) writeFileSync(dl, Buffer.from(await r.arrayBuffer()));
    } catch { /* the repo's copy below */ }
  }
  const src = existsSync(dl) ? dl : join(REPO, 'web', 'public', '3d', 'story-loop.mp4');
  ff(['-i', src, '-t', String(SEG[2]), '-vf', fit, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '15', '-an', out]);
  log(`chapter 2 from the site's 3D loop (${src === dl ? 'deployed' : 'repo'} copy)`);
}

const clips = [];
for (const s of segs) {
  const out = join(WORK, `seg${s.chapter}.mp4`);
  try {
    // Chapter 2 always uses the scene's own loop (recorded by SCENE from the final desktop scene, the palace in frame):
    // headless Chromium spends most of an 8 s capture on the 3D loading screen (the lead, B9).
    if (s.loop || s.chapter === 2) await loopClip(out);
    else {
      clipFromFrames(s, out);
      if (s.chapter === 2) {
        const st = lumaStats(out);
        log(`chapter 2 capture: luma ${st.yavg.toFixed(1)}, motion ${st.ydif.toFixed(2)}`);
        if (st.yavg < 12 || st.ydif < 0.05) await loopClip(out);
      }
    }
    clips.push({ ...s, file: out, dur: probeDur(out) });
  } catch (e) { log(`chapter ${s.chapter} failed: ${String(e.message).slice(0, 300)}`); }
}
if (!clips.length) { console.error('make: no clip could be made'); process.exit(1); }

// ---- 3. The timeline: each segment's start in the reel (crossfades overlap by X) ----
let L = 0;
const timeline = clips.map((c, i) => {
  const start = i === 0 ? 0 : L - X / 2;
  const visibleFrom = i === 0 ? 0 : L;
  L = i === 0 ? c.dur : L + c.dur - X;
  return { chapter: c.chapter, start, visibleFrom };
});
const TOTAL = L;
timeline.forEach((t, i) => { t.end = i + 1 < timeline.length ? timeline[i + 1].start : TOTAL; });

// ---- 4. The captions and the synthetic narration ----
const dataHook = join(REPO, 'web', 'content', 'story', 'hook.json');
const standin = join(REPO, 'web', 'src', 'components', 'story', 'landing', 'hook.standin.json');
const content = JSON.parse(readFileSync(existsSync(dataHook) ? dataHook : standin, 'utf8'));
const fallbackCaps = JSON.parse(readFileSync(standin, 'utf8')).captions;
const caps = Array.isArray(content.captions) ? content.captions : fallbackCaps;
const k = Math.max(0, caps.length - 5);
const hookCaps = [0, 1, 2].map((i) => (i < Math.min(k, 3) ? caps[i] : '') || fallbackCaps[i]);
const reelCapsAll = caps.slice(k);
const reelCaps = clips.map((c) => reelCapsAll[[2, 3, 4, 5, 6].indexOf(c.chapter)] || fallbackCaps[3 + [2, 3, 4, 5, 6].indexOf(c.chapter)] || '');
log(`captions from ${existsSync(dataHook) ? 'web/content/story/hook.json' : 'the stand-in'}`);

const voiceCfg = (() => { try { return JSON.parse(readFileSync(join(REPO, 'web', 'content', 'voice.json'), 'utf8')); } catch { return {}; } })();
const VOICE = voiceCfg.voice_id, MODEL = voiceCfg.model_premade || 'eleven_flash_v2_5';
function say(text) {
  const h = createHash('sha1').update(`${VOICE}|${MODEL}|${text}`).digest('hex').slice(0, 16);
  const out = join(VOICE_CACHE, `${h}.mp3`);
  if (existsSync(out) && statSync(out).size > 1000) return out;
  const txt = join(WORK, `${h}.txt`);
  writeFileSync(txt, text);
  const args = ['run', join(REPO, 'scripts', 'tts.py'), 'say', '--file', txt, '--out', out, '--model', MODEL, '--note', 'B9 reel narration'];
  if (VOICE) args.push('--voice', VOICE);
  const r = spawnSync('uv', args, { encoding: 'utf8', cwd: REPO, env: { ...process.env, KIT_ELEVENLABS_CAP_USD: process.env.KIT_ELEVENLABS_CAP_USD || '5.77', KIT_REPO: MAIN } });
  if (r.status !== 0 || !existsSync(out)) { log(`voice refused or failed for "${text.slice(0, 40)}…": ${(r.stderr || r.stdout || '').trim().slice(-200)}`); return null; }
  log((r.stdout || '').trim().split('\n').pop());
  return out;
}
/** One narration track: each line placed at its time, sped up a little (at most 1.25x) when it would overrun its slot. */
function track(lines, total, out) {
  const ins = [], fl = [];
  let n = 0;
  for (const l of lines) {
    if (!l.file) continue;
    const d = probeDur(l.file);
    const room = Math.max(1, l.slot - 0.45);
    const tempo = d > room ? Math.min(1.25, d / room) : 1;
    ins.push('-i', l.file);
    n++;
    const ms = Math.round(l.at * 1000);
    fl.push(`[${n}:a]aresample=44100,aformat=channel_layouts=mono${tempo > 1.001 ? `,atempo=${tempo.toFixed(3)}` : ''},adelay=${ms}|${ms}[a${n}]`);
  }
  if (!n) return false;
  const mix = `[0:a]${Array.from({ length: n }, (_, i) => `[a${i + 1}]`).join('')}amix=inputs=${n + 1}:duration=first:normalize=0,volume=1.0[out]`;
  ff(['-f', 'lavfi', '-t', total.toFixed(3), '-i', 'anullsrc=r=44100:cl=mono', ...ins, '-filter_complex', [...fl, mix].join(';'), '-map', '[out]', '-c:a', 'libmp3lame', '-b:a', '64k', '-ac', '1', out]);
  return true;
}
const HOOK_SLOTS = [7, 7, 6];
let hookVoice = null, reelVoice = null;
if (!flag('no-voice')) {
  const hookLines = hookCaps.map((c, i) => ({ text: c, at: HOOK_SLOTS.slice(0, i).reduce((a, b) => a + b, 0) + 0.35, slot: HOOK_SLOTS[i] }));
  const reelLines = reelCaps.map((c, i) => ({ text: c, at: timeline[i].visibleFrom + 0.25, slot: timeline[i].end - timeline[i].visibleFrom }));
  for (const l of [...hookLines, ...reelLines]) l.file = l.text ? say(l.text) : null;
  if (track(hookLines, HOOK_SLOTS.reduce((a, b) => a + b, 0), join(PUB, 'hook-voice.mp3'))) hookVoice = '/reel/hook-voice.mp3';
  if (track(reelLines, TOTAL, join(WORK, 'reel-voice.mp3'))) { copyFileSync(join(WORK, 'reel-voice.mp3'), join(PUB, 'reel-voice.mp3')); reelVoice = '/reel/reel-voice.mp3'; }
}

// ---- 5. The reel: crossfaded, encoded once, under the size cap ----
let videoOut = null;
if (!flag('no-video')) {
  const ins = clips.flatMap((c) => ['-i', c.file]);
  let fl = [], last = '0:v', acc = clips[0].dur;
  for (let i = 1; i < clips.length; i++) {
    const tag = `v${i}`;
    fl.push(`[${last}][${i}:v]xfade=transition=fade:duration=${X}:offset=${(acc - X).toFixed(3)}[${tag}]`);
    last = tag;
    acc = acc + clips[i].dur - X;
  }
  fl.push(`[${last}]fade=t=in:st=0:d=0.35:color=${BG},fade=t=out:st=${(TOTAL - 0.5).toFixed(3)}:d=0.5:color=${BG},format=yuv420p[vout]`);
  const joined = join(WORK, 'joined.mp4');
  ff([...ins, '-filter_complex', fl.join(';'), '-map', '[vout]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-an', joined]);
  const final = join(PUB, 'reel.mp4');
  const audio = reelVoice ? ['-i', join(WORK, 'reel-voice.mp3'), '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '64k', '-ac', '1'] : ['-map', '0:v'];
  for (const [crf, rate] of [[21, 2600], [24, 1800], [27, 1300], [30, 900]]) {
    ff(['-i', joined, ...audio, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', String(crf), '-maxrate', `${rate}k`, '-bufsize', `${rate * 2}k`,
      '-profile:v', 'high', '-level', '4.0', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-t', TOTAL.toFixed(3), final]);
    log(`reel.mp4 at crf ${crf}: ${mb(final)} MB, ${probeDur(final).toFixed(1)} s`);
    if (statSync(final).size / 1048576 <= MAX_MB) break;
  }
  ff(['-ss', '2.5', '-i', final, '-frames:v', '1', '-q:v', '4', join(PUB, 'poster.jpg')]); // the palace, past the first crossfade
  videoOut = '/reel/reel.mp4';
} else if (existsSync(join(PUB, 'reel.mp4'))) {
  rmSync(join(PUB, 'reel.mp4'));
  log('--no-video: removed web/public/reel/reel.mp4, so the page plays the montage');
}

// ---- 6. The montage's stills (the recorder's screenshots, else a frame from the clip) ----
const stills = {};
for (const n of [2, 3, 4, 5, 6]) {
  const src = join(TAKE, 'stills', `ch${n}.jpg`);
  const out = join(PUB, 'stills', `ch${n}.jpg`);
  const clip = clips.find((c) => c.chapter === n);
  try {
    if (existsSync(src)) ff(['-i', src, '-vf', fit.replace(`,fps=${FPS}`, ''), '-frames:v', '1', '-q:v', '5', out]);
    else if (clip) ff(['-ss', (clip.dur * 0.7).toFixed(2), '-i', clip.file, '-frames:v', '1', '-q:v', '5', out]);
    else continue;
    stills[n] = `/reel/stills/ch${n}.jpg`;
  } catch (e) { log(`still ${n}: ${String(e.message).slice(0, 160)}`); }
}

// ---- 7. The manifest the page reads ----
let commit = '';
try { commit = execFileSync('git', ['-C', REPO, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim(); } catch { /* not a checkout */ }
const manifest = {
  version: 1,
  made_at: new Date().toISOString(),
  source: BASE ? new URL(BASE).host : undefined,
  room: marks.room,
  commit,
  video: videoOut ?? undefined,
  poster: videoOut ? '/reel/poster.jpg' : undefined,
  duration: Number(TOTAL.toFixed(3)),
  voice: hookVoice || reelVoice ? { hook: hookVoice ?? undefined, reel: reelVoice ?? undefined } : undefined,
  hook_captions: hookCaps,
  segments: clips.map((c, i) => ({
    chapter: c.chapter, name: NAMES[c.chapter], start: Number(timeline[i].start.toFixed(3)), end: Number(timeline[i].end.toFixed(3)),
    caption: reelCaps[i], still: stills[c.chapter], loop: c.loop ? true : undefined,
    // Across the frame (0 to 1), the part a portrait frame (a phone) keeps when it crops: the chapter's live panel.
    focus: c.chapter === 2 ? 0.5 : (marks.focus?.[c.chapter] ?? 0.5),
  })),
};
writeFileSync(join(PUB, 'reel.json'), JSON.stringify(manifest, null, 1) + '\n');
log(`wrote ${join(PUB, 'reel.json').replace(REPO + '/', '')}: ${manifest.segments.length} segments, ${TOTAL.toFixed(1)} s, video ${videoOut ? `${mb(join(PUB, 'reel.mp4'))} MB` : 'none (montage)'}, voice ${manifest.voice ? 'yes' : 'no'}`);
if (!flag('keep')) { rmSync(WORK, { recursive: true, force: true }); for (const t of readdirSync(TAKE).filter((x) => /^take/.test(x))) rmSync(join(TAKE, t), { recursive: true, force: true }); log(`removed the frames under ${TAKE} (pass --keep to keep them)`); }
