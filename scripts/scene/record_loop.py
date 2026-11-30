# /// script
# requires-python = ">=3.12"
# dependencies = ["playwright==1.64.0"]
# ///
"""The compact Rajwada scene (B8 SCENE lane): screenshots, the phone loop and a frame-rate reading, from the desktop
scene on a running dev server or preview (plain Vite is enough: `cd web && npx vite --port 5199`).

    uv run scripts/scene/record_loop.py shots --base http://127.0.0.1:5199 --out out/3d
    uv run scripts/scene/record_loop.py loop  --base http://127.0.0.1:5199 --out web/public/3d/story-loop.mp4
    uv run scripts/scene/record_loop.py fps   --base http://127.0.0.1:5199

shots  1440x900: the arrival, the stall panel, Rajwada's story, the mission card.
guide  1440x900 (B9): the arrival with the palace in frame, the default camera, the hero's phone and a tapped question.
loop   720x900 (4:5, for a phone), 24 fps, the scene's reel (?reel=1): Rajwada as the auto drops the hero off, he walks
       to the stall, the owner talks (menu and offer), he lifts his phone and asks Saathi about the history (B9), he
       walks into the yellow marker, the title card. H.264, muted, +faststart, with a fade in and out so it loops; the
       poster (story-loop.jpg) is the palace, 2 s into the arrival.
fps    1440x900, real time on the GPU: requestAnimationFrame over 2 x 5 s (standing, walking), and the draw calls.

Frames are stepped on the scene's own clock (/explore?capture=1: RajwadaWorld.advance(1/fps)), and the page's CSS
animations are moved to the same clock, so the video is smooth however long each capture takes. Each frame is a CDP
screenshot piped into ffmpeg (as scripts/video/record_page.py). WebGL runs on the Mac's GPU via ANGLE/Metal. The
playwright pin matches the Chromium already in ~/Library/Caches/ms-playwright (1.64.0 = build 1248); nothing downloads.
"""

from __future__ import annotations

import argparse
import asyncio
import base64
import json
import shutil
import subprocess
import sys
from pathlib import Path

from playwright.async_api import Page, async_playwright

GPU = ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"]

STEP_JS = """(dt) => {
  const d = window.__rajwada; d.world.advance(dt);
  for (const a of document.getAnimations()) { a.pause(); a.currentTime = (Number(a.currentTime) || 0) + dt * 1000 }
  return new Promise((r) => requestAnimationFrame(() => r(d.state())));
}"""


async def ready(page: Page, people: int = 13) -> None:
    await page.wait_for_function("() => window.__rajwada && !document.querySelector('.rz-load')", timeout=60000)
    await page.wait_for_function(f"() => window.__rajwada.state().people >= {people}", timeout=60000)


class Shooter:
    def __init__(self, page: Page, cdp, w: int, h: int):
        self.page, self.cdp, self.w, self.h = page, cdp, w, h

    async def step(self, dt: float) -> dict:
        return await self.page.evaluate(STEP_JS, dt)

    async def png(self, fmt: str = "png") -> bytes:
        r = await self.cdp.send("Page.captureScreenshot", {"format": fmt, "quality": 88, "fromSurface": True,
                                                            "clip": {"x": 0, "y": 0, "width": self.w, "height": self.h, "scale": 1}})
        return base64.b64decode(r["data"])

    async def until(self, cond, dt: float, limit: float, every=None) -> dict:
        t, st = 0.0, {}
        while t < limit:
            st = await self.step(dt)
            t += dt
            if every:
                await every()
            if cond(st):
                return st
        raise SystemExit(f"record_loop: timed out waiting, last state {st}")


async def open_scene(p, base: str, w: int, h: int, query: str):
    browser = await p.chromium.launch(args=GPU)
    ctx = await browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=1)
    page = await ctx.new_page()
    page.on("pageerror", lambda e: print("page error:", e, file=sys.stderr))
    await page.goto(f"{base}/explore?capture=1&debug=1{query}", wait_until="domcontentloaded")
    await ready(page)
    cdp = await ctx.new_cdp_session(page)
    return browser, page, Shooter(page, cdp, w, h)


async def shots(base: str, out: Path) -> None:
    out.mkdir(parents=True, exist_ok=True)
    dt = 1 / 30
    async with async_playwright() as p:
        browser, page, s = await open_scene(p, base, 1440, 900, "")
        await s.until(lambda st: st["time"] > 2.3, dt, 10)
        (out / "scene-1-arrival.png").write_bytes(await s.png())
        await s.until(lambda st: st["mode"] == "free", dt, 15)
        for _ in range(20):
            await s.step(dt)
        (out / "scene-2-arrived.png").write_bytes(await s.png())
        await page.evaluate("window.__rajwada.world.walkToSpot('stall')")
        await s.until(lambda st: st["near"] == "stall", dt, 20)
        for _ in range(12):
            await s.step(dt)
        await page.keyboard.press("KeyE")
        for _ in range(45):
            await s.step(dt)
        (out / "scene-3-stall.png").write_bytes(await s.png())
        await page.keyboard.press("KeyE")
        await page.evaluate("window.__rajwada.world.walkToSpot('gate')")
        await s.until(lambda st: st["near"] == "story", dt, 25)
        await page.keyboard.press("KeyE")
        for _ in range(90):
            await s.step(dt)
        (out / "scene-5-story.png").write_bytes(await s.png())
        await page.keyboard.press("KeyE")
        await page.evaluate("window.__rajwada.world.walkToSpot('marker')")
        await s.until(lambda st: st["card"], dt, 60)
        for _ in range(40):
            await s.step(dt)
        (out / "scene-6-mission.png").write_bytes(await s.png())
        await browser.close()
        browser, page, s = await open_scene(p, base, 1440, 900, "&offer=unlocked")
        await page.keyboard.press("KeyE")  # skip the arrival
        await s.until(lambda st: st["mode"] == "free", dt, 10)
        await page.evaluate("window.__rajwada.world.walkToSpot('stall')")
        await s.until(lambda st: st["near"] == "stall", dt, 20)
        await page.keyboard.press("KeyE")
        for _ in range(45):
            await s.step(dt)
        (out / "scene-4-offer.png").write_bytes(await s.png())
        await browser.close()
    print("shots in", out)


async def guide(base: str, out: Path, ask: str) -> None:
    """B9: the arrival (the palace in frame), the default camera, and the hero's phone: a tapped question, then a free
    one (`ask`; it needs /api, so run it against `vercel dev` or a preview)."""
    out.mkdir(parents=True, exist_ok=True)
    dt = 1 / 30
    async with async_playwright() as p:
        browser, page, s = await open_scene(p, base, 1440, 900, "")
        for i, t in enumerate((0.6, 2.4, 4.0)):
            await s.until(lambda st, t=t: st["time"] > t, dt, 12)
            (out / f"guide-0{i}-arrival.png").write_bytes(await s.png())
        await s.until(lambda st: st["mode"] == "free", dt, 15)
        for _ in range(30):
            await s.step(dt)
        (out / "guide-1-default.png").write_bytes(await s.png())
        await page.keyboard.press("Space")
        for _ in range(60):
            await s.step(dt)
        (out / "guide-2-phone.png").write_bytes(await s.png())
        await page.get_by_role("button", name="What's the history?").click()
        for _ in range(40):
            await s.step(dt)
        (out / "guide-3-history.png").write_bytes(await s.png())
        if ask:
            await page.get_by_label("Ask Saathi anything about Rajwada").fill(ask)
            await page.keyboard.press("Enter")
            await page.wait_for_function("() => !document.querySelector('.gp-b.wait')", timeout=30000)
            for _ in range(20):
                await s.step(dt)
            (out / "guide-4-ask.png").write_bytes(await s.png())
        await browser.close()
    print("guide shots in", out)


async def loop(base: str, out: Path, fps: int, crf: int) -> None:
    w, h = 720, 900
    raw = out.with_suffix(".raw.mp4")
    vf = "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-framerate", str(fps), "-c:v", "png", "-i", "-",
                            "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-vf", vf, str(raw)], stdin=subprocess.PIPE)
    poster = None
    n = 0
    walk: list[bytes] = []  # the walks are cut down to their last moments (a jump cut), so the loop stays short
    keep = int(fps * 1.8)
    async with async_playwright() as p:
        browser, page, s = await open_scene(p, base, w, h, "&reel=1")
        st = {}
        for _ in range(fps * 60):
            st = await s.step(1 / fps)
            png = await s.png()
            if st.get("mode") == "free" and not st.get("panel") and not st.get("card"):
                walk = (walk + [png])[-keep:]
                continue
            for f in walk + [png]:
                enc.stdin.write(f)
                n += 1
            walk = []
            if poster is None:  # B9: the poster is Rajwada itself, 2 s into the arrival
                poster = int(fps * 2.0)
            if poster == n:
                (out.parent / "story-loop.jpg").write_bytes(await s.png("jpeg"))
            if await page.evaluate("window.__rajwada.reelDone"):
                break
        await browser.close()
    enc.stdin.close()
    if enc.wait() != 0:
        sys.exit("record_loop: ffmpeg failed")
    dur = n / fps
    fade = f"fade=t=in:st=0:d=0.5,fade=t=out:st={dur - 0.6:.2f}:d=0.6,{vf}"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-an", "-vf", fade, "-c:v", "libx264", "-preset", "slow",
                    "-crf", str(crf), "-profile:v", "high", "-level", "4.0", "-colorspace", "bt709", "-color_primaries", "bt709",
                    "-color_trc", "bt709", "-movflags", "+faststart", str(out)], check=True)
    raw.unlink()
    print(f"{out}: {n} frames, {dur:.1f} s, {out.stat().st_size / 1e6:.2f} MB; poster {out.parent / 'story-loop.jpg'}")


async def fps(base: str) -> None:
    async with async_playwright() as p:
        browser = await p.chromium.launch(args=GPU)
        page = await (await browser.new_context(viewport={"width": 1440, "height": 900})).new_page()
        await page.goto(f"{base}/explore?debug=1", wait_until="domcontentloaded")
        await ready(page)
        await page.keyboard.press("KeyE")
        await page.wait_for_timeout(2500)
        info = await page.evaluate("""() => { const g = document.querySelector('canvas').getContext('webgl2');
          const d = g.getExtension('WEBGL_debug_renderer_info'); return d ? g.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'unknown' }""")
        count = """async (ms) => { let n = 0; const t0 = performance.now();
          await new Promise((r) => { const f = () => { n++; performance.now() - t0 < ms ? requestAnimationFrame(f) : r() }; requestAnimationFrame(f) });
          const { calls, triangles } = window.__rajwada.state();
          return { raf_fps: Math.round(n * 10000 / (performance.now() - t0)) / 10, calls, triangles } }"""
        stand = await page.evaluate(count, 5000)
        await page.keyboard.down("KeyW")
        walk = await page.evaluate(count, 5000)
        await page.keyboard.up("KeyW")
        # what the page downloaded (same-origin transfer sizes; the Google font is cross-origin and not counted)
        net = await page.evaluate("""() => { const by = {}; let all = 0;
          for (const e of performance.getEntriesByType('resource')) {
            const k = (new URL(e.name).pathname.match(/\\.(\\w+)$/) || [, 'other'])[1]; by[k] = (by[k] || 0) + e.transferSize; all += e.transferSize }
          return { total_mb: Math.round(all / 1e4) / 100, by_type_kb: Object.fromEntries(Object.entries(by).map(([k, v]) => [k, Math.round(v / 1e3)])) } }""")
        await browser.close()
    print(json.dumps({"gpu": info, "standing": stand, "walking": walk, "download": net}, indent=1))


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["shots", "loop", "fps", "guide"])
    ap.add_argument("--base", default="http://127.0.0.1:5199")
    ap.add_argument("--out", type=Path)
    ap.add_argument("--fps", type=int, default=24)
    ap.add_argument("--crf", type=int, default=27)
    ap.add_argument("--ask", default="", help="guide: a free question to type (needs /api)")
    a = ap.parse_args()
    if not shutil.which("ffmpeg"):
        sys.exit("record_loop: needs ffmpeg on PATH")
    if a.cmd == "shots":
        asyncio.run(shots(a.base, a.out or Path("out/3d")))
    elif a.cmd == "guide":
        asyncio.run(guide(a.base, a.out or Path("out/3d"), a.ask))
    elif a.cmd == "loop":
        asyncio.run(loop(a.base, a.out or Path("web/public/3d/story-loop.mp4"), a.fps, a.crf))
    else:
        asyncio.run(fps(a.base))


if __name__ == "__main__":
    main()
