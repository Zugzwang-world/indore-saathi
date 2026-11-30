#!/usr/bin/env python3
"""Cut the takes that scripts/video/film.mjs filmed into one clip per narration shot, punched in on what matters.

    python3 scripts/video/cut.py --film out/video/film/safety --vo out/video/vo --out out/video/clips [--loop web/public/3d/story-loop.mp4]

Each shot below names a take, a window of it and the rects to punch in on, in turn. The window is split into one piece
per rect; each piece is retimed so the shot lasts as long as its voice-over (VO_<shot>.mp3) plus 0.6 s, and a piece
that would run faster than 4x keeps only its last part (the end state is what matters). A rect is the tracked
selector's (track.json) in the middle of its piece, padded and grown to 16:9; with beats (beats.json, from the site's
?capture=1) a chapter's pieces are its beats' rects instead. Only the standard library and ffmpeg.
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

FPS = 30
MAX_SPEED = 4.0
CSS_W, CSS_H = 1600, 900

# shot: (take, window, rects). window: "all", "head:F" / "tail:F" (a fraction of the take), "ch:N" (while chapter N runs).
# A rect of None is the whole frame.
# Shot ids are docs/video/edit.yaml's (WORDS, B11); with --edit each clip goes to that shot's src.
PLAN = {
    "H1": ("H", "head:0.62", ["pitch", "pitch"]),
    "H2": ("H", "tail:0.38", ["pitch", "brand"]),
    "X1": ("loop", "all", [None]),
    "R1": ("B", "ch:3", ["ch3", "live3", "g3", "live3"]),
    "T1": ("B", "ch:4", ["live4", "g4", "live4"]),
    "A1": ("B", "ch:5", ["live5", "g5", "live5"]),
    "L1": ("C", "all", [None]),
    "B1": ("D", "all", ["core<", "agents", "mod"]),
    # The closing on production before B11 still has the function list: the safety cut closes on the fixed pin, the
    # learning chapter's head and the name instead.
    "C1": [("B", "ch:5", ["live5"]), ("C", "head:0.12", [None]), ("H", "tail:0.15", ["brand"])],
}
# Beat ids per shot, for the final cut (the site's window.__beats).
BEATS = {"R1": "c3-", "T1": "c4-", "A1": "c5-", "L1": "c6-", "B1": "c6-j-", "C1": "c6-close"}


def probe_dur(p: Path) -> float:
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(p)], capture_output=True, text=True)
    try:
        return float(r.stdout.strip())
    except ValueError:
        return 0.0


def frame_size(p: Path) -> tuple[int, int]:
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", str(p)], capture_output=True, text=True)
    w, h = r.stdout.strip().split(",")[:2]
    return int(w), int(h)


def crop_box(rect, fw: int, fh: int, scale: float, left_align: bool = False) -> tuple[int, int, int, int]:
    """A CSS-pixel rect [x, y, w, h] padded, grown to 16:9 and clamped to the frame, in frame pixels."""
    if not rect:
        return 0, 0, fw, fh
    x, y, w, h = (v * scale for v in rect)
    pad = 0.06
    x, y, w, h = x - w * pad, y - h * pad, w * (1 + 2 * pad), h * (1 + 2 * pad)
    min_w = fw * 0.42  # never more than about a 2.4x punch-in
    cw = max(w, h * 16 / 9, min_w)
    cw = min(cw, fw)
    ch = cw * 9 / 16
    if ch > fh:
        ch, cw = fh, fh * 16 / 9
    cx, cy = x + w / 2, y + h / 2
    # Tall element: keep its top in view rather than its middle.
    if h > ch:
        cy = y + ch / 2
    left = min(max(0, (x - w * 0.02) if left_align else cx - cw / 2), fw - cw)
    top = min(max(0, cy - ch / 2), fh - ch)
    cw, ch = int(cw) & ~1, int(ch) & ~1
    return int(left), int(top), cw, ch


def piece_from_frames(frames: list[dict], fdir: Path, a: float, b: float, out_len: float, box, out: Path, work: Path) -> bool:
    sel = [f for f in frames if a <= f["ts"] <= b]
    before = [f for f in frames if f["ts"] < a]
    if before:
        sel = [before[-1]] + sel  # what was on screen at a
    if not sel:
        return False
    span = max(b - a, 0.2)
    speed = span / out_len
    if speed > MAX_SPEED:  # keep the last part only
        a = b - out_len * MAX_SPEED
        sel = [f for f in frames if a <= f["ts"] <= b] or sel[-1:]
        span, speed = b - a, MAX_SPEED
    lst = work / (out.stem + ".ffconcat")
    lines = ["ffconcat version 1.0"]
    for i, f in enumerate(sel):
        nxt = sel[i + 1]["ts"] if i + 1 < len(sel) else b
        d = max(0.001, min(nxt, b) - max(f["ts"], a if i == 0 else f["ts"]))
        lines += [f"file '{(fdir / f['f']).resolve()}'", f"duration {d:.4f}"]
    lines.append(f"file '{(fdir / sel[-1]['f']).resolve()}'")
    lst.write_text("\n".join(lines) + "\n")
    x, y, w, h = box
    vf = f"crop={w}:{h}:{x}:{y},scale=1920:1080:flags=lanczos,setpts=PTS/{max(speed, 1e-3):.4f},fps={FPS},tpad=stop_mode=clone:stop_duration={out_len:.3f},format=yuv420p"
    r = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-vf", vf, "-t", f"{out_len:.3f}",
                        "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", str(out)], capture_output=True, text=True)
    if r.returncode:
        print(r.stderr[-600:], file=sys.stderr)
    return r.returncode == 0


def piece_from_video(src: Path, a: float, b: float, out_len: float, out: Path) -> bool:
    speed = max((b - a) / out_len, 1e-3)
    vf = f"scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=black,setpts=PTS/{speed:.4f},fps={FPS},tpad=stop_mode=clone:stop_duration={out_len:.3f},format=yuv420p"
    r = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", f"{a:.3f}", "-to", f"{b:.3f}", "-i", str(src), "-vf", vf, "-t", f"{out_len:.3f}",
                        "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", str(out)], capture_output=True, text=True)
    if r.returncode:
        print(r.stderr[-600:], file=sys.stderr)
    return r.returncode == 0


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--film", required=True)
    ap.add_argument("--vo", required=True)
    ap.add_argument("--out", required=True, help="where clips go when --edit does not name a src (SHOT.mp4)")
    ap.add_argument("--edit", help="an edit list: each clip is written to its shot's src (relative to --root)")
    ap.add_argument("--root", default=".")
    ap.add_argument("--loop", default="web/public/3d/story-loop.mp4")
    ap.add_argument("--loop-window", default="0,26", help="seconds of the 3D loop to use")
    ap.add_argument("--fallback", help="a folder of clips (the safety cut's) to copy for a shot that cannot be cut")
    ap.add_argument("--only")
    a = ap.parse_args()
    film, vo, out = Path(a.film), Path(a.vo), Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    work = out / "work"
    work.mkdir(exist_ok=True)
    marks = json.loads((film / "marks.json").read_text())
    only = set(a.only.split(",")) if a.only else None
    srcs: dict[str, Path] = {}
    secs: dict[str, float] = {}
    if a.edit:  # no yaml module needed: ids and srcs are one-liners in the edit list
        cur = None
        for line in Path(a.edit).read_text().splitlines():
            m = re.match(r"\s*- id:\s*(\S+)", line)
            if m:
                cur = m.group(1)
            m = re.match(r"\s+src:\s*(\S+)", line)
            if m and cur:
                srcs[cur] = Path(a.root) / m.group(1)
            m = re.match(r"\s+seconds:\s*([0-9.]+)", line)
            if m and cur:
                secs[cur] = float(m.group(1))

    for sid, plan in PLAN.items():
        if only and sid not in only:
            continue
        segs = plan if isinstance(plan, list) else [plan]
        v = vo / f"VO_{sid}.mp3"
        total = max((probe_dur(v) + 0.6) if v.is_file() else 10.0, secs.get(sid, 0.0))  # the shot's planned length, or its line's
        dst = srcs.get(sid, out / f"{sid}.mp4")
        dst.parent.mkdir(parents=True, exist_ok=True)
        ok = False
        try:
            if segs[0][0] == "loop":
                s0, s1 = (float(x) for x in a.loop_window.split(","))
                ok = piece_from_video(Path(a.loop), s0, s1, total, dst)
            else:
                pieces = []  # (take dir, frames, a0, a1, rect, size)
                for take, window, rects in segs:
                    tdir = film / f"take{take}"
                    frames = json.loads((tdir / "frames.json").read_text())
                    track = json.loads((tdir / "track.json").read_text()) if (tdir / "track.json").is_file() else []
                    beats = json.loads((tdir / "beats.json").read_text()) if (tdir / "beats.json").is_file() else []
                    fw, fh = frame_size(tdir / frames[0]["f"])
                    t0, t1 = frames[0]["ts"], frames[-1]["ts"]
                    if window.startswith("head:"):
                        t1 = t0 + (t1 - t0) * float(window[5:])
                    elif window.startswith("tail:"):
                        t0 = t1 - (t1 - t0) * float(window[5:])
                    elif window.startswith("ch:"):
                        n = int(window[3:])
                        ts = [s["t"] for s in track if s["ch"] == n]
                        if not ts:
                            raise RuntimeError(f"chapter {n} never ran in take {take}")
                        t0, t1 = ts[0], ts[-1] + 1.0
                    # Beats (the final cut): one piece per beat inside the window, on its rect.
                    mine = [bt for bt in beats if sid in BEATS and str(bt.get("id", "")).startswith(BEATS[sid])]
                    if mine and len(segs) == 1:
                        bt_t = [float(bt["t"]) / (1000.0 if float(bt["t"]) > 1e11 else 1.0) for bt in mine]
                        for i, bt in enumerate(mine):
                            a0 = bt_t[i]
                            a1 = bt_t[i + 1] if i + 1 < len(mine) else min(t1, a0 + 4.0)
                            r = bt.get("rect")
                            rect = [r["x"], r["y"], r["width"], r["height"]] if isinstance(r, dict) else r
                            pieces.append((tdir, frames, a0, max(a1, a0 + 0.8), rect, (fw, fh), False))
                        print(f"{sid}: {len(mine)} beats")
                    else:
                        k = len(rects)
                        for i, name in enumerate(rects):
                            left = bool(name) and name.endswith("<")
                            name = name.rstrip("<") if name else name
                            a0, a1 = t0 + (t1 - t0) * i / k, t0 + (t1 - t0) * (i + 1) / k
                            mid = (a0 + a1) / 2
                            near = [s for s in track if name and name in s["rects"]]
                            rect = min(near, key=lambda s: abs(s["t"] - mid))["rects"][name] if near else None
                            pieces.append((tdir, frames, a0, a1, rect, (fw, fh), left))
                outs = []
                per = total / len(pieces)
                for i, (tdir, frames, a0, a1, rect, (fw, fh), left) in enumerate(pieces):
                    p = work / f"{sid}_{i:02d}.mp4"
                    if piece_from_frames(frames, tdir, a0, a1, per, crop_box(rect, fw, fh, fw / CSS_W, left), p, work):
                        outs.append(p)
                if outs:
                    lst = work / f"{sid}.txt"
                    lst.write_text("".join(f"file '{p.resolve()}'\n" for p in outs))
                    r = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(dst)])
                    ok = r.returncode == 0
        except Exception as e:  # noqa: BLE001
            print(f"{sid}: {e}", file=sys.stderr)
        fb = Path(a.fallback) / dst.name if a.fallback else None
        if not ok and fb and fb.is_file():
            subprocess.run(["cp", str(fb), str(dst)])
            ok = True
            print(f"{sid}: fell back to the safety cut's clip")
        print(f"{sid}: {'ok' if ok else 'FAILED'} {dst} ({probe_dur(dst):.1f} s, voice-over {total:.1f} s)" if dst.is_file() else f"{sid}: FAILED")


if __name__ == "__main__":
    main()
