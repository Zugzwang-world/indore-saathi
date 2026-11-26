#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12"
# dependencies = ["playwright==1.64.0", "pillow>=10", "pyyaml>=6"]
# ///
"""Screenshots and screen segments of the live site, for the deck, the README and the demo video (B4 part A items 3 and 4).

    uv run scripts/video/capture.py segments                 # the video's screen segments, from a fresh tour sandbox on production
    uv run scripts/video/capture.py shots                    # screenshots in room demo (resets it first and last)
    uv run scripts/video/capture.py publish                  # out/shots/*.png as JPEGs in docs/deck/shots/, for the README
    uv run scripts/video/capture.py segments --base http://localhost:5199 --mock     # rehearse on fixtures, no spend

Why not record_page.py: it steps frames on a fixed clock, which suits a page you can drive by time. Here the page waits for the
network (a report becomes a pin in a few seconds, the plan is worded by Claude), so this records in real time instead: the
Chrome DevTools screencast (JPEG frames with timestamps) at 1920x1080, a visible cursor dot added to the page, then ffmpeg turns
the frames into constant 30 fps H.264 and retimes each segment to its voice-over (a gentle speed change within 0.7x to 1.4x; the
video kit holds the last frame if a segment is still short). The Chromium is the one already in ~/Library/Caches/ms-playwright
(playwright 1.64.0, as in record_page.py); nothing is downloaded.

segments: S1 the map's fly-over on the public map (no turn); then ONE walk through the judges' tour in a new sandbox room
          t-xxxxxx: S2 chapters 2 and 3 (a Hindi voice note, then Watch), S3 chapter 4 (assign, close with the sample photo),
          S4 the chat showing Fixed, S5 chapter 5 (replay, plan, accept), S6 chapter 6 (the trace). Also the tour's chapter 1
          and 6 screenshots. Live turns: 1 voice note, 3 text notes and the plan's one Claude call.
shots:    in room demo just after a reset: the map, the Hindi voice note's chat and its trace (/how), the merge at 4 (three
          typed notes), the officials (Assign, the ask, Close, Fixed), the memory's replay and plan, and the same screens at
          phone size. Live turns: 1 voice note, 3 typed notes, the officials' ask and the plan (6 in all).
Output: out/video/segments/*.mp4 and out/shots/*.png (gitignored; the README's copies go to docs/deck/shots/ by --publish).
"""

from __future__ import annotations

import argparse
import asyncio
import base64
import json
import random
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

import yaml
from playwright.async_api import Page, async_playwright

ROOT = Path(__file__).resolve().parents[2]
GPU = ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"]
PROD = "https://indore-saathi.vercel.app"
W, H = 1920, 1080

CURSOR_JS = """
(() => {
  const add = () => {
    if (document.getElementById('__cur')) return;
    const c = document.createElement('div');
    c.id = '__cur';
    c.style.cssText = 'position:fixed;left:0;top:0;width:28px;height:28px;margin:-14px 0 0 -14px;border-radius:50%;' +
      'background:rgba(232,106,23,.28);border:3px solid #e86a17;box-shadow:0 0 0 2px rgba(255,255,255,.85);' +
      'pointer-events:none;z-index:2147483647;transform:translate(-200px,-200px);transition:width .12s,height .12s,margin .12s,background .12s';
    document.documentElement.appendChild(c);
    addEventListener('mousemove', (e) => { c.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, true);
    addEventListener('mousedown', () => { c.style.width = c.style.height = '20px'; c.style.margin = '-10px 0 0 -10px'; c.style.background = 'rgba(232,106,23,.75)'; }, true);
    addEventListener('mouseup', () => { c.style.width = c.style.height = '28px'; c.style.margin = '-14px 0 0 -14px'; c.style.background = 'rgba(232,106,23,.28)'; }, true);
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', add); else add();
})();
"""


CUR: list = []  # the pages in use: a failure screenshot is taken of the last


def log(msg: str) -> None:
    print(f"[{time.strftime('%H:%M:%S')}] {msg}", flush=True)


# ---------------------------------------------------------------------------- real-time recorder


class Rec:
    """The DevTools screencast of one page, in real time."""

    def __init__(self, page: Page):
        self.page, self.frames, self.t_start, self.t_end = page, [], 0.0, 0.0
        self.cdp = None

    async def start(self) -> None:
        self.frames = []
        self.cdp = await self.page.context.new_cdp_session(self.page)
        self.cdp.on("Page.screencastFrame", self._on_frame)
        await self.cdp.send("Page.startScreencast", {"format": "jpeg", "quality": 92, "maxWidth": W, "maxHeight": H, "everyNthFrame": 1})
        self.t_start = time.time()
        # a still page sends no frame: nudge one
        await self.page.evaluate("document.documentElement.style.outline='0.01px solid transparent';"
                                 "requestAnimationFrame(()=>{document.documentElement.style.outline=''})")

    def _on_frame(self, params: dict) -> None:
        self.frames.append((float(params["metadata"]["timestamp"]), base64.b64decode(params["data"])))
        asyncio.get_event_loop().create_task(self.cdp.send("Page.screencastFrameAck", {"sessionId": params["sessionId"]}))

    async def stop(self) -> float:
        self.t_end = time.time()
        await self.cdp.send("Page.stopScreencast")
        await self.cdp.detach()
        return self.t_end - self.t_start

    def save(self, out: Path, target: float | None) -> float:
        """Frames to a constant-30-fps MP4, retimed toward `target` seconds (within 0.7x to 1.4x). Returns the length."""
        if not self.frames:
            sys.exit(f"capture: no frames recorded for {out.name}")
        out.parent.mkdir(parents=True, exist_ok=True)
        t0 = self.frames[0][0]
        ts = [f[0] - t0 for f in self.frames]
        length = max(self.t_end - self.t_start, ts[-1] + 0.1)
        k = 1.0
        if target:
            k = min(1.4, max(0.7, target / length))
        with tempfile.TemporaryDirectory() as d:
            lines = []
            for i, (_, jpg) in enumerate(self.frames):
                (Path(d) / f"f{i:06d}.jpg").write_bytes(jpg)
                dur = (ts[i + 1] if i + 1 < len(ts) else length) - ts[i]
                lines.append(f"file 'f{i:06d}.jpg'\nduration {max(dur, 0.001):.4f}")
            lines.append(f"file 'f{len(self.frames) - 1:06d}.jpg'")
            (Path(d) / "list.txt").write_text("\n".join(lines))
            vf = f"setpts=PTS*{k:.5f},fps=30,scale={W}:{H}:flags=lanczos,format=yuv420p"
            subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(Path(d) / "list.txt"),
                            "-vf", vf, "-r", "30", "-t", f"{length * k:.3f}", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-maxrate", "14M", "-bufsize", "28M", "-movflags", "+faststart", str(out)],
                           check=True)  # fmt: skip
        log(f"{out.name}: recorded {length:.1f} s, {len(self.frames)} frames, speed x{1 / k:.2f} -> {length * k:.1f} s"
            + (f" (target {target:.1f} s)" if target else ""))
        return length * k


# ---------------------------------------------------------------------------- helpers


class Site:
    def __init__(self, base: str, mock: bool):
        self.base, self.mock = base.rstrip("/"), mock

    def url(self, path: str, **q: str) -> str:
        if self.mock:
            q["mock"] = "1"
        qs = "&".join(f"{k}={v}" for k, v in q.items())
        return f"{self.base}{path}" + (f"?{qs}" if qs else "")


async def click(page: Page, loc, pause: float = 0.35) -> None:
    """Move the cursor to an element in a visible glide, then press."""
    await loc.scroll_into_view_if_needed()
    box = await loc.bounding_box()
    if box is None:
        await loc.click()
        return
    x, y = box["x"] + box["width"] / 2, box["y"] + min(box["height"] / 2, 28)
    await page.mouse.move(x, y, steps=24)
    await page.wait_for_timeout(int(pause * 1000))
    await page.mouse.down()
    await page.wait_for_timeout(90)
    await page.mouse.up()


async def wait_text(page: Page, selector: str, text: str, timeout: float = 60) -> None:
    await page.locator(selector).filter(has_text=text).first.wait_for(state="visible", timeout=timeout * 1000)


def durations(edit: Path, vo_dir: Path) -> dict[str, float]:
    """Each screen shot's length in the final video: its planned seconds, or its voice-over plus 0.6 s if longer."""
    out: dict[str, float] = {}
    for s in yaml.safe_load(edit.read_text())["shots"]:
        sec = float(s["seconds"])
        vo = vo_dir / f"VO_{s['id']}.mp3"
        if vo.is_file():
            r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(vo)],
                               capture_output=True, text=True)
            sec = max(sec, float(r.stdout.strip() or 0) + 0.6)
        out[s["id"]] = sec
    return out


async def launch(p, w: int = W, h: int = H, dpr: float = 1.0, cursor: bool = True, mobile: bool = False, state: dict | None = None):
    browser = await p.chromium.launch(args=GPU)
    kw: dict = {"viewport": {"width": w, "height": h}, "device_scale_factor": dpr, "locale": "en-IN"}
    if mobile:
        kw.update(is_mobile=True, has_touch=True)
    if state:
        kw["storage_state"] = state
    ctx = await browser.new_context(**kw)
    if cursor:
        await ctx.add_init_script(CURSOR_JS)
    return browser, ctx


async def hide_cursor(page: Page, hidden: bool) -> None:
    await page.evaluate(f"(() => {{ const c = document.getElementById('__cur'); if (c) c.style.display = '{'none' if hidden else ''}'; }})()")


async def shot(page: Page, out: Path, hide: bool = False) -> None:
    out.parent.mkdir(parents=True, exist_ok=True)
    if hide:
        await hide_cursor(page, True)
    await page.screenshot(path=str(out))
    if hide:
        await hide_cursor(page, False)
    log(f"shot {out.name}")


# ---------------------------------------------------------------------------- segments


async def segments(a: argparse.Namespace) -> None:
    site = Site(a.base, a.mock)
    seg = ROOT / "out/video/segments"
    shots = ROOT / "out/shots"
    want = set(a.only.split(",")) if a.only else None
    dur = durations(ROOT / "docs/video/edit.yaml", ROOT / "out/video/vo")
    room = a.tour_room or "t-" + "".join(random.choices("abcdefghijklmnopqrstuvwxyz0123456789", k=6))
    audio = ROOT / "web/content/test-notes/audio/n02.mp3"
    async with async_playwright() as p:
        try:
            await segments_body(p, a, site, seg, shots, want, dur, room, audio)
        except BaseException:
            await fail_shot()
            raise


async def segments_body(p, a, site, seg, shots, want, dur, room, audio) -> None:
    if True:
        browser, ctx = await launch(p)
        page = await ctx.new_page()
        CUR.append(page)
        page.set_default_timeout(45000)
        # ---- S1: the fly-over on the public map (no turn)
        if not want or "S1" in want:
            await page.goto(site.url("/"), wait_until="load")
            await page.get_by_role("button", name="Fly from Rajwada to the venue").wait_for()
            fly = page.get_by_role("button", name="Fly from Rajwada to the venue")
            log("S1: warming the tiles along the route (one unrecorded fly-over)")
            await fly.click()
            await page.wait_for_timeout(21000)
            # a second, short pass: stop it just after the start from Rajwada, so those tiles are drawn when recording begins
            await fly.click()
            await page.wait_for_timeout(3900)
            await page.get_by_role("button", name="Stop the fly-over").click()
            await page.wait_for_timeout(2500)
            await page.mouse.move(1500, 400)
            rec = Rec(page)
            await rec.start()
            await page.wait_for_timeout(600)
            await click(page, fly)
            await page.wait_for_timeout(12500)
            await rec.stop()
            rec.save(seg / "flyover.mp4", dur.get("S1"))
        # ---- the tour, in a new sandbox
        if want and not want & {"S2", "S3", "S4", "S5", "S6", "tour"}:
            await browser.close()
            return
        log(f"the tour sandbox is {room}")
        await page.goto(site.url("/tour", room=room), wait_until="load")
        await page.get_by_role("button", name="Next: your turn").wait_for()
        await page.get_by_text("Setting up your own sandbox map").wait_for(state="detached", timeout=90000)
        await page.wait_for_timeout(4000)  # the sandbox's map settles
        await shot(page, shots / "snap-tour-1.png", hide=True)
        await shot(page, shots / "snap-tour.png", hide=True)
        # ---- S2: chapters 2 and 3
        rec = Rec(page)
        await rec.start()
        await page.wait_for_timeout(500)
        await click(page, page.get_by_role("button", name="Next: your turn"))
        await page.locator(".tour-chat input[type=file]").wait_for(state="attached")
        await page.wait_for_timeout(1500)
        async with page.expect_file_chooser() as fc:  # the paperclip is pressed on screen; the recorded note goes in through the chooser
            await click(page, page.locator(".tour-chat .file-btn"), pause=0.5)
        await (await fc.value).set_files(str(audio))
        log("S2: the Hindi voice note is sent")
        await page.locator(".tour-chat .pin-card").first.wait_for(state="visible", timeout=90000)
        try:
            await page.locator(".tour-chat .say-btn").first.wait_for(state="visible", timeout=12000)
        except Exception:  # noqa: BLE001  (a reply without a voice, at a cap: carry on)
            log("S2: no spoken reply button appeared")
        await page.wait_for_timeout(2200)
        await click(page, page.get_by_role("button", name="Next: watch it merge"))
        await page.wait_for_timeout(1200)
        await click(page, page.get_by_role("button", name="Watch", exact=True))
        log("S2: Watch pressed")
        await page.locator(".tc-body").filter(has_text="one pin").first.wait_for(state="visible", timeout=120000)
        await page.wait_for_timeout(2500)
        await rec.stop()
        rec.save(seg / "pin-merge.mp4", dur.get("S2"))
        await shot(page, shots / "snap-merge-tour.png", hide=True)
        # ---- S3: chapter 4, Assign and Close with the sample photo
        rec = Rec(page)
        await rec.start()
        await page.wait_for_timeout(300)
        await click(page, page.get_by_role("button", name="Next", exact=True))
        await page.locator(".qc").first.wait_for(state="visible", timeout=60000)
        await page.wait_for_timeout(2600)
        if not await page.locator(".pd-assign").count():  # the queue's first card is the merged pin: open it
            await click(page, page.locator(".qc").first)
        await page.locator(".pd-assign").wait_for(state="visible", timeout=60000)
        await page.wait_for_timeout(1800)
        await click(page, page.locator(".pd-assign"))
        await page.locator(".pd-assign").filter(has_text="Assigned").wait_for(state="visible", timeout=30000)
        await page.wait_for_timeout(1800)
        await click(page, page.get_by_role("button", name="Use sample photo"))
        await page.locator(".pd-picked").wait_for(state="visible", timeout=30000)
        await page.wait_for_timeout(1500)
        await click(page, page.locator(".pd-close"))
        try:
            await page.locator(".pd-close").wait_for(state="detached", timeout=30000)  # the pin is closed: the actions are gone
        except Exception:  # noqa: BLE001
            log("S3: the close button did not go away")
        await page.wait_for_timeout(1500)
        await rec.stop()
        rec.save(seg / "official-close.mp4", dur.get("S3"))
        # ---- S4: the chat shows Fixed
        rec = Rec(page)
        await rec.start()
        try:
            await page.locator(".tour-chat:not([hidden]) .bubble.official").first.wait_for(state="visible", timeout=30000)
        except Exception:  # noqa: BLE001
            log("S4: the notice did not appear in the chat")
        await page.wait_for_timeout(3200)
        await rec.stop()
        rec.save(seg / "chat-fixed.mp4", dur.get("S4"))
        await shot(page, shots / "tour-fixed.png", hide=True)
        # ---- S5: chapter 5, the replay, the plan, Accept
        rec = Rec(page)
        await rec.start()
        await page.wait_for_timeout(300)
        await click(page, page.get_by_role("button", name="Next", exact=True))
        await page.locator(".plan").first.wait_for(state="visible", timeout=120000)
        await page.wait_for_timeout(1800)
        await click(page, page.locator(".plan-accept"))
        await page.locator(".plan.is-accepted").wait_for(state="visible", timeout=30000)
        await page.wait_for_timeout(2500)
        await rec.stop()
        rec.save(seg / "memory.mp4", dur.get("S5"))
        # ---- S6: chapter 6, the trace
        rec = Rec(page)
        await rec.start()
        await page.wait_for_timeout(300)
        await click(page, page.get_by_role("button", name="Next", exact=True))
        await page.locator(".tour-hood").wait_for(state="visible", timeout=30000)
        await page.wait_for_timeout(10000)
        hood = page.locator(".tour-hood")
        await hood.hover()
        for _ in range(16):  # a slow scroll down the trace to the architecture
            await page.mouse.wheel(0, 70)
            await page.wait_for_timeout(420)
        await page.wait_for_timeout(2500)
        for _ in range(8):
            await page.mouse.wheel(0, -140)
            await page.wait_for_timeout(280)
        await page.wait_for_timeout(2500)
        await rec.stop()
        rec.save(seg / "under-the-hood.mp4", dur.get("S6"))
        await shot(page, shots / "snap-tour-6.png", hide=True)
        await browser.close()


# ---------------------------------------------------------------------------- shots


def reset_room(site: Site, room: str) -> None:
    req = urllib.request.Request(f"{site.base}/api/reset?room={room}", method="POST", data=b"")
    with urllib.request.urlopen(req, timeout=60) as r:
        log(f"reset {room}: {r.status} {r.read().decode()[:200]}")


async def send_typed(page: Page, text: str) -> None:
    box = page.get_by_label("Your message")
    await click(page, box, pause=0.2)
    await page.keyboard.type(text, delay=12)
    await page.keyboard.press("Enter")


async def screenshots(a: argparse.Namespace) -> None:
    site = Site(a.base, a.mock)
    room = a.room
    out = ROOT / "out/shots"
    audio = ROOT / "web/content/test-notes/audio/n02.mp3"
    notes = json.loads((ROOT / "web/content/test-notes/notes.json").read_text())
    text = {n["id"]: n["text"] for n in notes}
    if not a.mock and not a.no_reset:
        reset_room(site, room)
    async with async_playwright() as p:
        try:
            await shots_body(p, a, site, room, out, audio, text)
        except BaseException:
            await fail_shot()
            raise
    if not a.mock and not a.no_reset:
        reset_room(site, room)


async def shots_body(p, a, site, room, out, audio, text) -> None:
    if True:
        browser, ctx = await launch(p, 1440, 900, 1.0, cursor=False)
        page = await ctx.new_page()
        CUR.append(page)
        page.set_default_timeout(60000)
        # 1. the Hindi voice note in the chat, then its trace
        await page.goto(site.url("/chat", room=room), wait_until="load")
        await page.wait_for_timeout(2500)
        await page.locator("input[type=file][accept*=audio]").set_input_files(str(audio))
        log("the Hindi voice note (n02) is sent")
        await page.locator(".pin-card").first.wait_for(state="visible", timeout=90000)
        try:
            await page.locator(".say-btn").first.wait_for(state="visible", timeout=30000)
        except Exception:  # noqa: BLE001
            log("no spoken reply button appeared")
        await page.wait_for_timeout(1500)
        await shot(page, out / "snap-chat.png")
        pin_href = await page.locator(".pin-card a.pc-link").first.get_attribute("href")
        pin_id = (pin_href or "").split("pin=")[-1].split("&")[0] if pin_href and "pin=" in pin_href else ""
        log(f"the pin is {pin_id or '(no link)'}")
        await page.goto(site.url("/how", room=room), wait_until="load")
        await page.wait_for_timeout(2500)
        await shot(page, out / "snap-how.png")
        # 2. three typed notes from three other people (a new browser identity each, as the tour's Watch does, so the pin
        #    says 4 people and the officials' side says 4 reporters); spoken replies off, to save the voice budget
        merge_page = None
        for nid in ("n01", "n03", "n04"):
            other = await page.context.browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1.0, locale="en-IN")
            op = await other.new_page()
            op.set_default_timeout(60000)
            await op.goto(site.url("/chat", room=room), wait_until="load")
            await op.wait_for_timeout(1500)
            spk = op.get_by_role("button", name="Spoken replies on")
            if await spk.count():
                await spk.click()
            await send_typed(op, text[nid])
            log(f"{nid} is sent, as another person")
            await op.locator(".pin-card").first.wait_for(state="visible", timeout=90000)
            await op.wait_for_timeout(1200)
            if nid == "n04":
                try:
                    await op.locator(".pin-card .pc-count b").last.filter(has_text="4").wait_for(timeout=15000)
                except Exception:  # noqa: BLE001
                    log("the last pin card does not say 4 people: " + (await op.locator(".pin-card .pc-count").last.inner_text()))
                try:
                    await op.locator(".bubble.saathi.typing").wait_for(state="detached", timeout=30000)
                except Exception:  # noqa: BLE001
                    log("the reply was still being written")
                await op.wait_for_timeout(800)
                await shot(op, out / "snap-merge.png")
            await other.close()
        # 3. the map, flown to the merged pin
        if pin_id:
            await page.goto(site.url("/", room=room, pin=pin_id), wait_until="load")
        else:
            await page.goto(site.url("/", room=room), wait_until="load")
        await page.wait_for_timeout(6500)
        await shot(page, out / "snap-map.png")
        # 4. the officials: Assign, the ask, Close
        await page.goto(site.url("/official", room=room), wait_until="load")
        await page.locator(".qc").first.wait_for(state="visible", timeout=60000)
        await page.wait_for_timeout(1500)
        first = page.locator(".qc").first
        if (await first.get_attribute("aria-pressed")) != "true":
            await first.click()
        await page.locator(".pd-assign").wait_for(state="visible", timeout=30000)
        await page.locator(".pd-assign").click()
        await page.locator(".pd-assign").filter(has_text="Assigned").wait_for(state="visible", timeout=30000)
        await page.get_by_role("button", name="What is urgent near the venue?").click()
        log("the officials' ask is sent")
        await page.locator(".ask-tools").first.wait_for(state="visible", timeout=120000)
        await page.wait_for_timeout(1500)
        await shot(page, out / "snap-official.png")
        await page.get_by_role("button", name="Use sample photo").click()
        await page.locator(".pd-picked").wait_for(state="visible", timeout=30000)
        await page.locator(".pd-close").click()
        await page.wait_for_timeout(3500)
        await shot(page, out / "snap-official-fixed.png")
        # 5. the memory: replay, then the plan
        await page.goto(site.url("/memory", room=room), wait_until="load")
        await page.wait_for_timeout(11000)
        await shot(page, out / "snap-memory-replay.png")
        skip = page.get_by_role("button", name="Skip to the plan")
        if await skip.count():
            await skip.click()
        await page.locator(".plan").first.wait_for(state="visible", timeout=120000)
        await page.wait_for_timeout(2000)
        await shot(page, out / "snap-memory.png")
        # 6. the chat again: the notice Fixed
        await page.goto(site.url("/chat", room=room), wait_until="load")
        await page.wait_for_timeout(3500)
        await shot(page, out / "snap-chat-fixed.png")
        state = await ctx.storage_state()
        await browser.close()
        # 7. phone size (390 x 844 at 2x), the same browser identity so the chat has its conversation
        browser, ctx = await launch(p, 390, 844, 2.0, cursor=False, mobile=True, state=state)
        page = await ctx.new_page()
        CUR.append(page)
        page.set_default_timeout(60000)
        await page.goto(site.url("/", room=room), wait_until="load")
        await page.wait_for_timeout(5500)
        await shot(page, out / "wireframe-map.png")
        await page.goto(site.url("/chat", room=room), wait_until="load")
        await page.wait_for_timeout(4000)
        await shot(page, out / "wireframe-chat.png")
        await page.goto(site.url("/official", room=room), wait_until="load")
        await page.wait_for_timeout(4500)
        await shot(page, out / "wireframe-official.png")
        await browser.close()


async def fail_shot() -> None:
    if CUR:
        fail = ROOT / "out/video/fail.png"
        fail.parent.mkdir(parents=True, exist_ok=True)
        try:
            await CUR[-1].screenshot(path=str(fail))
            log(f"failed: a screenshot of the page is in {fail}")
        except Exception:  # noqa: BLE001
            pass


async def guarded(fn, a: argparse.Namespace) -> None:
    await fn(a)


# The pictures the README shows (the deck reads out/shots directly): the others are for checking by eye.
README_SHOTS = ["snap-map", "snap-chat", "snap-merge-tour", "snap-official", "snap-official-fixed", "snap-chat-fixed",
                "snap-memory-replay", "snap-memory", "snap-how", "snap-tour-1", "snap-tour-6"]


def publish() -> None:
    """The README's pictures: out/shots/*.png as JPEGs under docs/deck/shots/ (committed; out/ is not), 1440 px wide at most."""
    from PIL import Image

    src, dst = ROOT / "out/shots", ROOT / "docs/deck/shots"
    dst.mkdir(parents=True, exist_ok=True)
    for name in README_SHOTS:
        f = src / f"{name}.png"
        if not f.is_file():
            log(f"missing {f.name}: not published")
            continue
        im = Image.open(f).convert("RGB")
        if im.width > 1440:
            im = im.resize((1440, round(im.height * 1440 / im.width)), Image.LANCZOS)
        out = dst / (f.stem + ".jpg")
        im.save(out, quality=84, optimize=True, progressive=True)
        log(f"{out.relative_to(ROOT)} {out.stat().st_size // 1024} KB")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("what", choices=["segments", "shots", "publish"])
    ap.add_argument("--base", default=PROD)
    ap.add_argument("--mock", action="store_true", help="add ?mock=1 to every page (fixtures: no live turn); with --base http://localhost:5199")
    ap.add_argument("--room", default="demo", help="shots: the room (default demo)")
    ap.add_argument("--tour-room", help="segments: reuse a sandbox room t-xxxxxx instead of a new one")
    ap.add_argument("--only", help="segments: comma-separated, S1,S2.. (S2 to S6 and the tour shots come together)")
    ap.add_argument("--no-reset", action="store_true", help="shots: do not reset the room first and last")
    a = ap.parse_args()
    if not shutil.which("ffmpeg"):
        sys.exit("capture: needs ffmpeg on PATH")
    if a.what == "publish":
        publish()
        return
    asyncio.run(guarded(segments if a.what == "segments" else screenshots, a))


if __name__ == "__main__":
    main()
