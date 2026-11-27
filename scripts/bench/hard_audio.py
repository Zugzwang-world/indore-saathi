#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Makes the voice clips of the hard set (web/content/test-notes/hard/cases.json): synthetic speech, plus synthetic noise.

    uv run scripts/bench/hard_audio.py --dry-run           # what it would say and what it would cost; nothing is sent
    uv run scripts/bench/hard_audio.py                     # make the clips that are missing (idempotent)
    uv run scripts/bench/hard_audio.py --only h01,h02 --force

Speech: ElevenLabs `eleven_v4` through scripts/tts.py (so every call goes through its spend ledger), one premade voice per case
(never Saathi's own voice, Sarah). The clean clip is kept in out/tts/hard/<id>.mp3 (gitignored) so the noise can be remixed
at another level without paying again. This script's own cap is --max-usd (default 0.40), counted from the ledger lines whose
note starts with "hard-set".

Noise (cases with a `noise` field), made with ffmpeg and mixed in at the case's SNR (speech mean volume minus noise mean volume):
  * traffic: brown noise under 700 Hz (engines), high-passed pink noise (tyres), and two-tone horn bursts every 4.3 s.
  * crowd: pink noise between 250 and 3500 Hz plus four of the main set's clips played backwards (reversed speech is
    babble that a speech model cannot read), at different levels and offsets.
Everything is synthetic: speech, noise and mix. The README of the folder says so.
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))
HARD = ROOT / "web" / "content" / "test-notes" / "hard"
MAIN_AUDIO = ROOT / "web" / "content" / "test-notes" / "audio"
CLEAN = ROOT / "out" / "tts" / "hard"
MODEL, FORMAT, PRICE_PER_1K = "eleven_v4", "mp3_44100_64", 0.08
SARAH = "EXAVITQu4vr4xnSDxMaL"


def run(cmd: list[str], **kw) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def duration(path: Path) -> float:
    r = run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(path)])
    return float(r.stdout.strip())


def mean_volume(path: Path) -> float:
    r = run(["ffmpeg", "-hide_banner", "-i", str(path), "-af", "volumedetect", "-f", "null", "-"])
    m = re.search(r"mean_volume:\s*(-?[\d.]+) dB", r.stderr)
    if not m:
        raise RuntimeError(f"no mean_volume for {path}: {r.stderr[-300:]}")
    return float(m.group(1))


def make_noise(kind: str, seconds: float, out_wav: Path, seed_index: int) -> None:
    d = f"{seconds + 0.6:.2f}"
    if kind == "traffic":
        cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
               "-f", "lavfi", "-i", f"anoisesrc=d={d}:c=brown:a=0.8:r=44100:seed={seed_index + 1}",
               "-f", "lavfi", "-i", f"anoisesrc=d={d}:c=pink:a=0.3:r=44100:seed={seed_index + 2}",
               "-f", "lavfi", "-i", f"aevalsrc='0.35*(sin(2*PI*410*t)+sin(2*PI*520*t))*gt(mod(t+1.1,4.3),3.9)':s=44100:d={d}",
               "-filter_complex",
               "[0:a]lowpass=f=700[rumble];[1:a]highpass=f=2000,lowpass=f=6000,volume=0.25,tremolo=f=0.4:d=0.6[hiss];"
               "[rumble][hiss][2:a]amix=inputs=3:normalize=0,aresample=44100[o]",
               "-map", "[o]", "-ac", "1", str(out_wav)]
    elif kind == "crowd":
        clips = sorted(MAIN_AUDIO.glob("n*.mp3"))
        picks = [clips[(seed_index * 5 + k * 7) % len(clips)] for k in range(4)]
        cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
               "-f", "lavfi", "-i", f"anoisesrc=d={d}:c=pink:a=0.5:r=44100:seed={seed_index + 3}"]
        for p in picks:
            cmd += ["-stream_loop", "3", "-i", str(p)]
        levels, delays = [0.9, 0.7, 0.8, 0.6], [0, 700, 1500, 2300]
        parts = ["[0:a]highpass=f=250,lowpass=f=3500,volume=0.5[bed]"]
        for k in range(4):
            parts.append(f"[{k + 1}:a]aresample=44100,areverse,atempo={0.9 + 0.07 * k:.2f},volume={levels[k]},adelay={delays[k]}|{delays[k]}[b{k}]")
        parts.append(f"[bed][b0][b1][b2][b3]amix=inputs=5:normalize=0:duration=longest,atrim=duration={d}[o]")
        cmd += ["-filter_complex", ";".join(parts), "-map", "[o]", "-ac", "1", str(out_wav)]
    else:
        raise ValueError(f"unknown noise type {kind}")
    r = run(cmd)
    if r.returncode:
        raise RuntimeError(f"ffmpeg noise failed: {r.stderr[-400:]}")


def mix(speech: Path, noise: dict, out: Path, index: int) -> dict:
    secs = duration(speech)
    with tempfile.TemporaryDirectory() as td:
        nz = Path(td) / "noise.wav"
        make_noise(noise["type"], secs, nz, index)
        s_mean, n_mean = mean_volume(speech), mean_volume(nz)
        gain = s_mean - noise["snr_db"] - n_mean
        cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(speech), "-i", str(nz), "-filter_complex",
               f"[1:a]volume={gain:.2f}dB[n];[0:a]aresample=44100[s];[s][n]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[o]",
               "-map", "[o]", "-ac", "1", "-ar", "44100", "-c:a", "libmp3lame", "-b:a", "64k", str(out)]
        r = run(cmd)
        if r.returncode:
            raise RuntimeError(f"ffmpeg mix failed: {r.stderr[-400:]}")
    return {"speech_s": round(secs, 1), "speech_mean_db": round(s_mean, 1), "noise_mean_db": round(n_mean + gain, 1)}


def hard_set_spent() -> float:
    import tts  # scripts/tts.py

    total, p = 0.0, tts.ledger_path()
    if p.is_file():
        for line in p.read_text().splitlines():
            try:
                row = json.loads(line)
            except ValueError:
                continue
            if str(row.get("note", "")).startswith("hard-set"):
                total += float(row.get("est_usd", 0) or 0)
    return total


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--only")
    ap.add_argument("--force", action="store_true", help="make clips again even if the file exists (speech is paid for again unless the clean clip is kept: --remix-only)")
    ap.add_argument("--remix-only", action="store_true", help="rebuild the noisy clips from the kept clean speech; no TTS call")
    ap.add_argument("--max-usd", type=float, default=0.40)
    a = ap.parse_args()

    cases = json.loads((HARD / "cases.json").read_text())
    voice = [c for c in cases if c["input"] == "voice" and (not a.only or c["id"] in set(a.only.split(",")))]
    chars = sum(len(c["text"]) for c in voice)
    print(f"{len(voice)} voice cases, {chars} characters, estimate {chars / 1000 * PRICE_PER_1K:.3f} USD on {MODEL}; spent so far on the hard set {hard_set_spent():.3f} USD")
    if a.dry_run:
        return 0
    import tts

    CLEAN.mkdir(parents=True, exist_ok=True)
    (HARD / "audio").mkdir(parents=True, exist_ok=True)
    meta_path = HARD / "audio" / "noise.json"
    meta = json.loads(meta_path.read_text()) if meta_path.is_file() else {}
    for i, c in enumerate(voice):
        assert c["voice"] != SARAH, "Saathi's own voice must not be used for citizens"
        final, clean = HARD / c["audio"], CLEAN / f"{c['id']}.mp3"
        if final.is_file() and not a.force:
            print(f"{c['id']} exists")
            continue
        if not clean.is_file() or (a.force and not a.remix_only):
            est = len(c["text"]) / 1000 * PRICE_PER_1K
            if hard_set_spent() + est > a.max_usd:
                print(f"hard stop: {hard_set_spent():.3f} + {est:.3f} would pass {a.max_usd} USD", file=sys.stderr)
                return 3
            tts.speak(c["text"], clean, MODEL, c["voice"], note=f"hard-set {c['id']}", output_format=FORMAT)
        if c.get("noise"):
            info = mix(clean, c["noise"], final, i)
            meta[c["id"]] = {**c["noise"], **info}
            print(f"{c['id']} {c['voice_name']:8} {c['noise']['type']} snr {c['noise']['snr_db']} dB (speech {info['speech_mean_db']} dB, noise {info['noise_mean_db']} dB) {info['speech_s']} s")
        else:
            final.write_bytes(clean.read_bytes())
            print(f"{c['id']} {c['voice_name']:8} clean")
    meta_path.write_text(json.dumps(meta, indent=1, sort_keys=True) + "\n")
    print(f"hard-set TTS spend so far {hard_set_spent():.3f} USD (cap {a.max_usd}); ledger total {tts.ledger_total():.3f} USD")
    return 0


if __name__ == "__main__":
    sys.exit(main())
