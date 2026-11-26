#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow>=10"]
# ///
"""Turns a raw fal image into a demo sample photo: JPEG, at most 1280 px on the long side, at most 300 KB.

    uv run scripts/seed/sample_photo.py RAW.jpg web/public/samples/close-1.jpg
    uv run scripts/seed/sample_photo.py RAW.jpg OUT.jpg --max-kb 300 --max-px 1280

The generation itself goes through scripts/fal_call.py (spend ledger, cap); this script makes no network call.
It lowers the JPEG quality from 88 in steps of 3 until the file fits, and fails if quality 40 is still too big.
"""
from __future__ import annotations

import argparse
import io
import sys
from pathlib import Path

from PIL import Image, ImageOps


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("src")
    ap.add_argument("dest")
    ap.add_argument("--max-kb", type=int, default=300)
    ap.add_argument("--max-px", type=int, default=1280)
    a = ap.parse_args()
    im = ImageOps.exif_transpose(Image.open(a.src)).convert("RGB")
    long_side = max(im.size)
    if long_side > a.max_px:
        s = a.max_px / long_side
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    for q in range(88, 39, -3):
        buf = io.BytesIO()
        im.save(buf, "JPEG", quality=q, optimize=True, progressive=True)
        if buf.tell() <= a.max_kb * 1024:
            Path(a.dest).parent.mkdir(parents=True, exist_ok=True)
            Path(a.dest).write_bytes(buf.getvalue())
            print(f"{a.dest}: {im.width}x{im.height}, quality {q}, {buf.tell() / 1024:.0f} KB")
            return 0
    print(f"could not fit {a.src} under {a.max_kb} KB at quality 40", file=sys.stderr)
    return 1


if __name__ == "__main__":
    sys.exit(main())
