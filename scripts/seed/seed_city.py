#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Reseeds a room from the seed files by calling POST {url}/api/reset?room=<room> (contract/README.md, Seeds and reset).

    uv run scripts/seed/seed_city.py                  # the city room, on https://indore-saathi.vercel.app
    uv run scripts/seed/seed_city.py --room demo      # demo, t-* and bench-* rooms need no key
    uv run scripts/seed/seed_city.py --url http://localhost:3000 --dry-run

The city room is reset only with the header x-reset-key equal to the server's CITY_RESET_KEY. The key is read from the
environment, then <repo>/.env, then ~/.config/kit/keys.env (put it there with `machine/key-pull CITY_RESET_KEY`) and is
never printed. The seed files are validated first (scripts/seed/check.py); use --no-check to skip that. The reset clears
the room and rebuilds the pins from the seeds, so run it on purpose: it wipes whatever live reports the city room holds.
Works only once the API lane's POST /api/reset is live.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
UA = "IndoreSaathi-seed/0.1"


def read_key(name: str) -> str | None:
    if os.environ.get(name):
        return os.environ[name]
    for f in (ROOT / ".env", Path(os.environ.get("KIT_KEYS_FILE") or Path.home() / ".config/kit/keys.env")):
        if f.is_file():
            for line in f.read_text().splitlines():
                m = re.match(rf"^(?:export\s+)?{re.escape(name)}=(.*)$", line.strip())
                if m and m.group(1).strip().strip("'\""):
                    return m.group(1).strip().strip("'\"")
    return None


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--url", default="https://indore-saathi.vercel.app")
    ap.add_argument("--room", default="city")
    ap.add_argument("--dry-run", action="store_true", help="say what would be sent, send nothing")
    ap.add_argument("--no-check", action="store_true")
    a = ap.parse_args()
    if not a.no_check:
        if subprocess.run([sys.executable, str(ROOT / "scripts" / "seed" / "check.py"), "-q"]).returncode != 0:
            print("seed: check.py failed, not sending", file=sys.stderr)
            return 1
    headers = {"User-Agent": UA, "Content-Type": "application/json"}
    if a.room == "city":
        key = read_key("CITY_RESET_KEY")
        if not key:
            print("seed: CITY_RESET_KEY missing (machine/key-pull CITY_RESET_KEY from the kit)", file=sys.stderr)
            return 2
        headers["x-reset-key"] = key
    target = f"{a.url.rstrip('/')}/api/reset?room={a.room}"
    if a.dry_run:
        print(f"seed: would POST {target}" + (" with x-reset-key (from the environment or .env, not shown)" if "x-reset-key" in headers else ""))
        return 0
    req = urllib.request.Request(target, data=b"{}", method="POST", headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            body = json.loads(r.read())
    except urllib.error.HTTPError as e:
        print(f"seed: HTTP {e.code} from {target}: {e.read().decode(errors='replace')[:300]}", file=sys.stderr)
        return 1
    except Exception as e:  # noqa: BLE001
        print(f"seed: {type(e).__name__}: {e}", file=sys.stderr)
        return 1
    print(f"seed: room {body.get('room')} reset, {body.get('pins')} pins, {body.get('reports')} reports, {body.get('events')} events")
    return 0


if __name__ == "__main__":
    sys.exit(main())
