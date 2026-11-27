#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["playwright==1.64.0", "segno>=1.6.6", "pypdf>=7.2.0"]
# ///
"""Build the Demo Day pack (B6 job J4) from its sources, with no number typed by hand.

    uv run scripts/deck/leave_behind.py            # both: docs/DEMO-DAY.md, then out/deck/leave-behind.pdf and .png
    uv run scripts/deck/leave_behind.py md         # only docs/DEMO-DAY.md
    uv run scripts/deck/leave_behind.py pdf        # only the one-page leave-behind
    uv run scripts/deck/leave_behind.py --check    # build into a temp folder, change nothing in the repo, fail on any problem

Sources (all under docs/deck/leave-behind/):
    demo-day.md.tpl       -> docs/DEMO-DAY.md         the presenter's runbook, the spoken script and the judge questions
    leave-behind.html.tpl -> out/deck/leave-behind.pdf  one A4 page: the problem, the loop, three numbers, the QR, the links
Numbers: every {{KEY}} is read from web/content/numbers.json (the benchmark writes it; scripts/deck/cost.py adds the COST_*
keys), the colours from design/look.json. A key that is missing, or text left over in double braces, stops the build.
The PDF is checked to be exactly one page, A4, and nothing in it may run past the page or past its own box (the check measures
every element in the browser before printing). Fonts come from Google Fonts, so a build needs network; if Noto Sans does not
load the build stops rather than print in a fallback font. After a new benchmark: cost.py, then this script.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import tempfile
from pathlib import Path

LIVE_URL = "https://indore-saathi.vercel.app"
TOUR_URL = f"{LIVE_URL}/tour"
REPO_URL = "https://github.com/Zugzwang-world/indore-saathi"

KEY_RE = re.compile(r"\{\{\s*([A-Z0-9_]+)\s*\}\}")
LEFTOVER_RE = re.compile(r"\{\{|\}\}")


def fill(text: str, values: dict[str, str], where: str) -> str:
    """Replace every {{KEY}}; a key with no value is an error, so a stale template cannot ship a blank or a made-up number."""
    missing = sorted({m.group(1) for m in KEY_RE.finditer(text) if m.group(1) not in values})
    if missing:
        sys.exit(f"{where}: no value for {', '.join(missing)} (numbers.json, or a constant of this script)")
    out = KEY_RE.sub(lambda m: str(values[m.group(1)]), text)
    if LEFTOVER_RE.search(out):
        sys.exit(f"{where}: text left in double braces after filling")
    return out


def load_values(root: Path) -> dict[str, str]:
    numbers = json.loads((root / "web/content/numbers.json").read_text(encoding="utf-8"))
    values = {k: str(v) for k, v in numbers.items() if not k.startswith("_")}
    values.update({
        "LIVE_URL": LIVE_URL, "TOUR_URL": TOUR_URL, "REPO_URL": REPO_URL,
        "LIVE_SHORT": LIVE_URL.removeprefix("https://"),
        "TOUR_SHORT": TOUR_URL.removeprefix("https://"),
        "REPO_SHORT": REPO_URL.removeprefix("https://"),
    })
    return values


def build_md(root: Path, values: dict[str, str], out: Path) -> None:
    src = root / "docs/deck/leave-behind/demo-day.md.tpl"
    body = fill(src.read_text(encoding="utf-8"), values, src.name)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(body, encoding="utf-8")
    print(f"wrote {out} ({len(body.splitlines())} lines)")


def colors_css(root: Path) -> str:
    look = json.loads((root / "design/look.json").read_text(encoding="utf-8"))
    return "\n".join(f"  --{k}: {v};" for k, v in look["color"].items())


def qr_svg(url: str) -> str:
    import segno

    q = segno.make(url, error="m", micro=False)
    return q.svg_inline(scale=1, border=0, dark="#1d2433", light="#ffffff", omitsize=True)


CHECK_JS = r"""
() => {
  const page = document.getElementById('page');
  const pr = page.getBoundingClientRect();
  const problems = [];
  const eps = 0.75;
  for (const el of page.querySelectorAll('*')) {
    if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    const name = el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : '');
    if (r.right > pr.right + eps || r.bottom > pr.bottom + eps || r.left < pr.left - eps || r.top < pr.top - eps)
      problems.push('outside the page: ' + name + ' (' + (el.textContent || '').trim().slice(0, 40) + ')');
    if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline' && el.clientWidth > 0)
      problems.push('wider than its box: ' + name + ' (' + (el.textContent || '').trim().slice(0, 40) + ')');
    if (el.scrollHeight > el.clientHeight + 1 && el.clientHeight > 0 && getComputedStyle(el).overflow !== 'visible')
      problems.push('taller than its box: ' + name);
  }
  // The page is a fixed A4 box with overflow hidden, so also compare what its content wants against what it has.
  if (page.scrollHeight > page.clientHeight + 1) problems.push('the page content is ' + (page.scrollHeight - page.clientHeight) + ' px taller than A4');
  // Every part of a section must stay inside that section's own box (a squeezed flex row spills over its neighbour).
  for (const c of page.children) {
    const cr = c.getBoundingClientRect();
    for (const d of c.querySelectorAll('*')) {
      if (d.closest('svg') && d.tagName.toLowerCase() !== 'svg') continue;
      const r = d.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      if (r.bottom > cr.bottom + 1 || r.right > cr.right + 1)
        problems.push('spills out of its section (' + c.tagName.toLowerCase() + '.' + (c.className || '') + '): ' + d.tagName.toLowerCase() + ' ' + (d.textContent || '').trim().slice(0, 40));
    }
  }
  const kids = [...page.children].map((c) => c.getBoundingClientRect());
  for (let i = 1; i < kids.length; i++) if (kids[i].top < kids[i - 1].bottom - 1) problems.push('section ' + i + ' overlaps the one above it');
  const mid = document.querySelector('.mid');
  const loop = document.querySelector('.steps');
  if (loop.scrollHeight > loop.clientHeight + 1) problems.push('the loop is taller than its column');
  const last = page.lastElementChild.getBoundingClientRect();
  return { problems, bottomGapPx: Math.round(pr.bottom - last.bottom), midHeightPx: Math.round(mid.getBoundingClientRect().height), fontsOk: document.fonts.check('16px "Noto Sans"') && document.fonts.check('16px "Noto Sans Devanagari"') && document.fonts.check('16px "JetBrains Mono"') };
}
"""


def build_pdf(root: Path, values: dict[str, str], out_dir: Path) -> None:
    from playwright.sync_api import sync_playwright
    from pypdf import PdfReader

    src = root / "docs/deck/leave-behind/leave-behind.html.tpl"
    vals = dict(values, COLORS=colors_css(root), QR_SVG=qr_svg(TOUR_URL))
    html = fill(src.read_text(encoding="utf-8"), vals, src.name)
    out_dir.mkdir(parents=True, exist_ok=True)
    html_path = out_dir / "leave-behind.html"
    html_path.write_text(html, encoding="utf-8")
    pdf_path, png_path = out_dir / "leave-behind.pdf", out_dir / "leave-behind.png"

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 794, "height": 1123}, device_scale_factor=2)
        page.goto(html_path.as_uri(), wait_until="networkidle")
        page.evaluate("document.fonts.ready.then(() => true)")
        page.wait_for_timeout(300)
        res = page.evaluate(CHECK_JS)
        if not res["fontsOk"]:
            sys.exit("Noto Sans, Noto Sans Devanagari or JetBrains Mono did not load (Google Fonts needs network): not printing in a fallback font")
        if res["problems"]:
            sys.exit("layout problems:\n  " + "\n  ".join(res["problems"]))
        page.screenshot(path=str(png_path), clip={"x": 0, "y": 0, "width": 794, "height": 1123})
        page.pdf(path=str(pdf_path), format="A4", print_background=True, prefer_css_page_size=True, margin={"top": "0", "right": "0", "bottom": "0", "left": "0"})
        browser.close()

    reader = PdfReader(str(pdf_path))
    if len(reader.pages) != 1:
        sys.exit(f"{pdf_path.name} has {len(reader.pages)} pages, not 1")
    box = reader.pages[0].mediabox
    w_mm, h_mm = float(box.width) / 72 * 25.4, float(box.height) / 72 * 25.4
    if abs(w_mm - 210) > 1 or abs(h_mm - 297) > 1:
        sys.exit(f"{pdf_path.name} is {w_mm:.0f} x {h_mm:.0f} mm, not A4")
    text = reader.pages[0].extract_text()
    for must in (values["TIME_TO_PIN_MEDIAN_S"], values["TIME_TO_FIRST_AUDIO_MEDIAN_S"], values["COST_PER_REPORT_USD"], "indore-saathi.vercel.app/tour", "Zugzwang-world/indore-saathi"):
        if must not in text:
            sys.exit(f"{pdf_path.name}: expected text not found in the PDF: {must}")
    kb = pdf_path.stat().st_size / 1024
    print(f"wrote {pdf_path} (1 page, A4, {kb:.0f} KB) and {png_path}; spare space under the last box {res['bottomGapPx']} px")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("what", nargs="?", choices=["all", "md", "pdf"], default="all")
    ap.add_argument("--root", default=".")
    ap.add_argument("--check", action="store_true", help="build into a temp folder and leave the repo untouched")
    a = ap.parse_args()
    root = Path(a.root).resolve()
    values = load_values(root)
    if a.check:
        tmp = Path(tempfile.mkdtemp(prefix="leave-behind-check-"))
        if a.what in ("all", "md"):
            build_md(root, values, tmp / "DEMO-DAY.md")
        if a.what in ("all", "pdf"):
            build_pdf(root, values, tmp)
        print(f"check passed, output in {tmp}")
        return
    if a.what in ("all", "md"):
        build_md(root, values, root / "docs/DEMO-DAY.md")
    if a.what in ("all", "pdf"):
        build_pdf(root, values, root / "out/deck")


if __name__ == "__main__":
    main()
