// The reel's re-cut (B11 LAND, R4 and R5). B10's take is gone (make.mjs removes its frames), so this works on B10's
// finished reels instead: it cuts chapter 2 afresh from the scene's own recorded walkthrough
// (web/public/3d/story-loop.mp4, read only) down to four moments, in the scene's order (a second of the drop-off, the
// stall owner, the phone asking about Rajwada, the mission marker; about 10 s), splices it in front of B10's chapters
// 3 to 6 (both cuts, 16:9 and the phone's 4:5), voices the hook's and the reel's captions again, and re-muxes.
//
//   node scripts/reel/recut.mjs [--base core-freeze] [--no-voice] [--pub dir]
//
// The voice: web/content/voice.json's narrator_voice_id (and narrator_model) when present, else its voice_id (Sarah),
// on its model_premade (eleven_v4). Every line goes through scripts/tts.py and its ledger, cached by voice and text
// under the main checkout's out/reel/voice/, so a line already voiced costs nothing. Still labelled synthetic on the
// page. --no-voice keeps B10's voices, with the reel's track shifted to the new timeline.
// The base (B10's reel.mp4, reel-portrait.mp4, the two voices and reel.json) is read from the git ref --base, so a
// second run starts from the same files and never cuts an already cut reel.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { MAIN, REPO } from './paths.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const flag = (k) => process.argv.includes(`--${k}`);
const REF = arg('base', 'core-freeze');
const PUB = resolve(arg('pub', join(REPO, 'web', 'public', 'reel')));
const LOOP = join(REPO, 'web', 'public', '3d', 'story-loop.mp4');
const BASE = join(REPO, 'out', 'reel', `base-${REF}`);
const WORK = join(REPO, 'out', 'reel', 'recut');
const VOICE_CACHE = join(MAIN, 'out', 'reel', 'voice');
const FPS = 30, X = 0.5, BG = '0x17112A', MAX_MB = 5;
/** The four moments in the walkthrough (seconds), found by looking at one frame a second (B11 LAND log). */
const MOMENTS = [[5.8, 7.0], [10.2, 12.8], [14.5, 17.5], [21.6, 24.8]];
/** Where B10's chapter 3 is clear of its crossfade with chapter 2 (its segment starts at 7.75, the fade ends at 8.0). */
const CUT_AT = 8.0;
const HOOK_SLOTS = [7, 7, 6];

const log = (s) => console.log('recut:', s);
const ff = (args) => { const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { encoding: 'utf8' }); if (r.status !== 0) throw new Error(`ffmpeg failed: ${(r.stderr || '').slice(-600)}`); };
const probeDur = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', f], { encoding: 'utf8' }).trim());
const mb = (f) => (statSync(f).size / 1048576).toFixed(2);
for (const d of [BASE, WORK, VOICE_CACHE, join(PUB, 'stills', 'portrait')]) mkdirSync(d, { recursive: true });

// ---- 1. B10's files, from the git ref ----
for (const f of ['reel.mp4', 'reel-portrait.mp4', 'reel-voice.mp3', 'hook-voice.mp3', 'reel.json']) {
  const out = join(BASE, f);
  if (existsSync(out) && statSync(out).size > 0) continue;
  const buf = execFileSync('git', ['-C', REPO, 'show', `${REF}:web/public/reel/${f}`], { maxBuffer: 64 * 1048576 });
  writeFileSync(out, buf);
}
const base = JSON.parse(readFileSync(join(BASE, 'reel.json'), 'utf8'));
log(`base: ${REF}, ${base.duration} s, ${base.segments.length} segments`);

// ---- 2. Chapter 2: the four moments, hard cuts, in the scene's order ----
function ch2(w, h, out) {
  const parts = MOMENTS.map(([a, b], i) => `[0:v]trim=start=${a}:end=${b},setpts=PTS-STARTPTS[m${i}]`);
  const fit = `scale=${w}:${h}:force_original_aspect_ratio=decrease:flags=lanczos,pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2:color=${BG},setsar=1,fps=${FPS},format=yuv420p`;
  const cat = `${MOMENTS.map((_, i) => `[m${i}]`).join('')}concat=n=${MOMENTS.length}:v=1:a=0,${fit},fade=t=in:st=0:d=0.35:color=${BG}[v]`;
  ff(['-i', LOOP, '-filter_complex', [...parts, cat].join(';'), '-map', '[v]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '15', '-an', out]);
  return probeDur(out);
}
const D2 = ch2(1280, 720, join(WORK, 'ch2.mp4'));
ch2(720, 900, join(WORK, 'ch2p.mp4'));
log(`chapter 2: ${MOMENTS.length} moments, ${D2.toFixed(2)} s`);

// ---- 3. The new timeline: B10's content from CUT_AT appears at D2 - X ----
const SHIFT = D2 - X - CUT_AT;
const TOTAL = base.duration + SHIFT;
const segments = base.segments.map((s, i) => i === 0
  ? { ...s, start: 0, end: Number((D2 - X / 2).toFixed(3)) }
  : { ...s, start: Number((i === 1 ? D2 - X / 2 : s.start + SHIFT).toFixed(3)), end: Number((i === base.segments.length - 1 ? TOTAL : s.end + SHIFT).toFixed(3)) });

// ---- 4. The captions and the voice ----
const content = JSON.parse(readFileSync(join(REPO, 'web', 'content', 'story', 'hook.json'), 'utf8'));
const caps = content.captions || [];
const k = Math.max(0, caps.length - 5);
const hookCaps = [0, 1, 2].map((i) => (i < Math.min(k, 3) ? caps[i] : '') || base.hook_captions?.[i] || '');
const reelCaps = segments.map((s, i) => caps.slice(k)[[2, 3, 4, 5, 6].indexOf(s.chapter)] || s.caption || '');
segments.forEach((s, i) => { s.caption = reelCaps[i]; });

const voiceCfg = (() => { try { return JSON.parse(readFileSync(join(REPO, 'web', 'content', 'voice.json'), 'utf8')); } catch { return {}; } })();
const NARRATOR = Boolean(voiceCfg.narrator_voice_id);
const VOICE = voiceCfg.narrator_voice_id || voiceCfg.voice_id;
const VOICE_NAME = (NARRATOR ? voiceCfg.narrator_voice_name : voiceCfg.voice_name) || VOICE;
const MODEL = (NARRATOR && voiceCfg.narrator_model) || voiceCfg.model_premade || 'eleven_v4';
function say(text) {
  const h = createHash('sha1').update(`${VOICE}|${MODEL}|${text}`).digest('hex').slice(0, 16);
  const out = join(VOICE_CACHE, `${h}.mp3`);
  if (existsSync(out) && statSync(out).size > 1000) return out;
  const txt = join(WORK, `${h}.txt`);
  writeFileSync(txt, text);
  const args = ['run', join(REPO, 'scripts', 'tts.py'), 'say', '--file', txt, '--out', out, '--model', MODEL, '--note', 'B11 reel narration'];
  if (VOICE) args.push('--voice', VOICE);
  const r = spawnSync('uv', args, { encoding: 'utf8', cwd: REPO, env: { ...process.env, KIT_ELEVENLABS_CAP_USD: process.env.KIT_ELEVENLABS_CAP_USD || '3', KIT_REPO: MAIN } });
  if (r.status !== 0 || !existsSync(out)) { log(`voice refused or failed for "${text.slice(0, 40)}…": ${(r.stderr || r.stdout || '').trim().slice(-200)}`); return null; }
  log((r.stdout || '').trim().split('\n').pop());
  return out;
}
/** One narration track: each line at its time, sped up a little (at most 1.25x) when it would overrun its slot. */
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
const hookOut = join(PUB, 'hook-voice.mp3');
const reelOut = join(WORK, 'reel-voice.mp3');
let voiced = 'B10 voices (shifted)';
if (!flag('no-voice')) {
  const hookLines = hookCaps.map((c, i) => ({ text: c, at: HOOK_SLOTS.slice(0, i).reduce((a, b) => a + b, 0) + 0.35, slot: HOOK_SLOTS[i] }));
  const reelLines = segments.map((s, i) => {
    const from = i === 0 ? 0 : s.start + X / 2;
    return { text: reelCaps[i], at: from + 0.25, slot: s.end - from };
  });
  for (const l of [...hookLines, ...reelLines]) l.file = l.text ? say(l.text) : null;
  if ([...hookLines, ...reelLines].every((l) => l.file) && track(hookLines, HOOK_SLOTS.reduce((a, b) => a + b, 0), hookOut) && track(reelLines, TOTAL, reelOut)) voiced = `${VOICE_NAME} on ${MODEL}`;
  else log('a line could not be voiced: B10 voices kept (shifted)');
}
if (voiced.startsWith('B10')) {
  // B10's reel track: chapter 2's line as it was, the rest moved by SHIFT; B10's hook track as it was.
  const ms = Math.round(SHIFT * 1000);
  ff(['-i', join(BASE, 'reel-voice.mp3'), '-filter_complex', `[0:a]atrim=0:${CUT_AT},asetpts=PTS-STARTPTS[a];[0:a]atrim=${CUT_AT},asetpts=PTS-STARTPTS,adelay=${ms}|${ms}[b];[a][b]concat=n=2:v=0:a=1[o]`,
    '-map', '[o]', '-t', TOTAL.toFixed(3), '-c:a', 'libmp3lame', '-b:a', '64k', '-ac', '1', reelOut]);
  ff(['-i', join(BASE, 'hook-voice.mp3'), '-c', 'copy', hookOut]);
}
ff(['-i', reelOut, '-c', 'copy', join(PUB, 'reel-voice.mp3')]);
log(`voice: ${voiced}`);

// ---- 5. Splice and encode both cuts under the size cap, with the reel's voice ----
function splice(ch2file, baseFile, name, poster) {
  const joined = join(WORK, `joined-${name}`);
  ff(['-i', ch2file, '-ss', String(CUT_AT), '-i', baseFile, '-filter_complex',
    `[0:v]fps=${FPS},format=yuv420p,setsar=1,settb=AVTB[a];[1:v]setpts=PTS-STARTPTS,fps=${FPS},format=yuv420p,setsar=1,settb=AVTB[b];[a][b]xfade=transition=fade:duration=${X}:offset=${(D2 - X).toFixed(3)},format=yuv420p[v]`,
    '-map', '[v]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-an', joined]);
  const final = join(PUB, name);
  for (const [crf, rate] of [[21, 2600], [24, 1800], [27, 1300], [30, 900], [33, 700]]) {
    ff(['-i', joined, '-i', reelOut, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '64k', '-ac', '1',
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', String(crf), '-maxrate', `${rate}k`, '-bufsize', `${rate * 2}k`,
      '-profile:v', 'high', '-level', '4.0', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-t', TOTAL.toFixed(3), final]);
    log(`${name} at crf ${crf}: ${mb(final)} MB, ${probeDur(final).toFixed(1)} s`);
    if (statSync(final).size / 1048576 <= MAX_MB) break;
  }
  ff(['-ss', '0.6', '-i', final, '-frames:v', '1', '-q:v', '4', join(PUB, poster)]);
}
splice(join(WORK, 'ch2.mp4'), join(BASE, 'reel.mp4'), 'reel.mp4', 'poster.jpg');
splice(join(WORK, 'ch2p.mp4'), join(BASE, 'reel-portrait.mp4'), 'reel-portrait.mp4', 'poster-portrait.jpg');
// The montage's chapter 2 stills: the phone asking about Rajwada (the third moment).
const phoneAt = MOMENTS.slice(0, 2).reduce((a, [x, y]) => a + y - x, 0) + 1.2;
ff(['-ss', phoneAt.toFixed(2), '-i', join(WORK, 'ch2.mp4'), '-frames:v', '1', '-q:v', '5', join(PUB, 'stills', 'ch2.jpg')]);
ff(['-ss', phoneAt.toFixed(2), '-i', join(WORK, 'ch2p.mp4'), '-frames:v', '1', '-q:v', '5', join(PUB, 'stills', 'portrait', 'ch2.jpg')]);

// ---- 6. The manifest ----
const manifest = {
  ...base,
  made_at: new Date().toISOString(),
  duration: Number(TOTAL.toFixed(3)),
  voice: { hook: '/reel/hook-voice.mp3', reel: '/reel/reel-voice.mp3' },
  voice_name: voiced,
  hook_captions: hookCaps,
  recut: { base: REF, chapter2_from: '/3d/story-loop.mp4', moments: MOMENTS },
  segments,
};
writeFileSync(join(PUB, 'reel.json'), JSON.stringify(manifest, null, 1) + '\n');
log(`wrote reel.json: ${TOTAL.toFixed(1)} s, reel ${mb(join(PUB, 'reel.mp4'))} MB, portrait ${mb(join(PUB, 'reel-portrait.mp4'))} MB, voice ${voiced}`);
