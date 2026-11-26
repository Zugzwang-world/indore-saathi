#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Server-side fal caller with a spend ledger and a hard stop (generalised from the Bluehost run's fal_call.py).

    uv run scripts/fal_call.py verify fal-ai/flux/schnell            # is the model id live? (free, no key)
    uv run scripts/fal_call.py price  fal-ai/flux/schnell            # unit price from fal's pricing API (needs the key)
    uv run scripts/fal_call.py run fal-ai/flux/schnell --input '{"prompt": "a red fox"}' --est-usd 0.003
    uv run scripts/fal_call.py run MODEL --input @payload.json --est-usd auto --out out/fal --note "hero v2"
    uv run scripts/fal_call.py ledger                                # running total against the cap
    uv run scripts/fal_call.py run meshy/v7.1/image-to-3d --input @p.json --est-usd 0.8 --queue   # long jobs: queue + poll

From other scripts:  from fal_call import fal, ledger_total, data_uri, download

Rules:
  * Every call appends one JSON line to <repo>/out/spend/fal.jsonl (ts, model, est_usd, ok, note, actual_usd when known).
    <repo> is $KIT_REPO, else the main checkout of the current git repo (so every worktree shares one ledger), else the cwd.
  * A call that would take the running total past the cap is refused before anything is sent (exit 3).
    The cap is $KIT_FAL_CAP_USD, else 5 (the module's spend_cap_usd).
  * The key (FAL_KEY) comes from the environment, then <repo>/.env, then ~/.config/kit/keys.env ($KIT_KEYS_FILE). It is never printed.
  * $KIT_FAL_RUN_BASE (default https://fal.run) exists only so the call path can be tested against a local fake server.
  * Model ids are checked at use time against fal's public model list (status active, no retirement date); a retired or
    unknown id is refused. Prices change: --est-usd auto asks fal's pricing API, otherwise you give the estimate.
Verified 26 Nov 2026: fal.run sync endpoint and "Authorization: Key ..." (fal.ai/docs/api-reference/inference-api),
GET api.fal.ai/v1/models (public) and GET api.fal.ai/v1/models/pricing (key) (fal.ai/docs/platform-apis/v1/models).
"""

from __future__ import annotations

import argparse
import base64
import fcntl
import json
import math
import mimetypes
import os
import re
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import UTC, datetime
from pathlib import Path

DEFAULT_CAP_USD = 5.0
UA = "kit-fal-caller/1"
SIZES = {  # fal image_size presets -> pixels
    "square_hd": (1024, 1024), "square": (512, 512), "portrait_4_3": (768, 1024), "portrait_16_9": (576, 1024),
    "landscape_4_3": (1024, 768), "landscape_16_9": (1024, 576),
}  # fmt: skip
_LOCK = threading.RLock()
_PENDING = [0.0]  # USD reserved by in-flight calls in this process


class Stop(SystemExit):
    """A refusal, with an exit code and one line."""

    def __init__(self, code: int, msg: str):
        super().__init__(msg)
        self.code = code


def repo_root() -> Path:
    if os.environ.get("KIT_REPO"):
        return Path(os.environ["KIT_REPO"]).resolve()
    try:
        common = subprocess.run(["git", "rev-parse", "--path-format=absolute", "--git-common-dir"],
                                capture_output=True, text=True, check=True).stdout.strip()
        return Path(common).parent
    except Exception:
        return Path.cwd()


def ledger_path() -> Path:
    return repo_root() / "out" / "spend" / "fal.jsonl"


def cap_usd() -> float:
    return float(os.environ.get("KIT_FAL_CAP_USD") or DEFAULT_CAP_USD)


def _read_env_file(path: Path, name: str) -> str | None:
    if not path.is_file():
        return None
    for line in path.read_text().splitlines():
        m = re.match(rf"^(?:export\s+)?{re.escape(name)}=(.*)$", line.strip())
        if m:
            v = m.group(1).strip().strip("'\"")
            return v or None
    return None


def api_key() -> str:
    key = os.environ.get("FAL_KEY") or _read_env_file(repo_root() / ".env", "FAL_KEY")
    key = key or _read_env_file(Path(os.environ.get("KIT_KEYS_FILE") or Path.home() / ".config/kit/keys.env"), "FAL_KEY")
    if not key:
        raise Stop(4, "FAL_KEY missing: the founder runs `machine/key-add FAL_KEY` (or `machine/key-import FILE`)")
    return key


def ledger_total() -> float:
    total = 0.0
    p = ledger_path()
    if p.is_file():
        for line in p.read_text().splitlines():
            try:
                row = json.loads(line)
            except ValueError:
                continue
            total += float(row.get("actual_usd", row.get("est_usd", 0)) or 0)
    return round(total, 4)


def _record(model: str, est: float, note: str, ok: bool, **extra) -> None:
    row = {"ts": datetime.now(UTC).isoformat(timespec="seconds"), "model": model, "est_usd": round(est, 5),
           "ok": ok, "note": note, **extra}  # fmt: skip
    p = ledger_path()
    p.parent.mkdir(parents=True, exist_ok=True)
    with open(p, "a") as f:
        fcntl.flock(f, fcntl.LOCK_EX)
        f.write(json.dumps(row) + "\n")


def _get(url: str, key: str | None = None, timeout: int = 30) -> dict:
    headers = {"User-Agent": UA, **({"Authorization": f"Key {key}"} if key else {})}
    with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=timeout) as r:
        return json.loads(r.read())


def verify_model(model: str) -> dict:
    """The model's public listing entry; raises Stop when unknown, not active, or retired."""
    try:
        j = _get("https://api.fal.ai/v1/models?endpoint_id=" + urllib.parse.quote(model, safe="/"))
    except urllib.error.HTTPError as e:
        raise Stop(5, f"fal does not list {model} (HTTP {e.code}): check the id at fal.ai/models") from None
    except (urllib.error.URLError, OSError) as e:
        raise Stop(5, f"could not reach fal to verify {model}: {e}") from None
    hit = next((m for m in j.get("models", []) if m.get("endpoint_id") == model), None)
    if not hit:
        raise Stop(5, f"fal does not list {model}: check the id at fal.ai/models (a retired or renamed id fails here)")
    status = (hit.get("metadata") or {}).get("status")
    if status != "active" or hit.get("retires_at"):
        raise Stop(5, f"{model} is {status}, retires_at {hit.get('retires_at')}, replacement {hit.get('replacement')}")
    return hit


def price(models: list[str]) -> list[dict]:
    q = "&".join("endpoint_id=" + urllib.parse.quote(m, safe="/") for m in models)
    return _get("https://api.fal.ai/v1/models/pricing?" + q, key=api_key()).get("prices", [])


def estimate(model: str, payload: dict) -> float:
    """USD for one call from fal's pricing API, for the units that can be worked out from the payload."""
    rows = price([model])
    if not rows:
        raise Stop(2, f"no price listed for {model}: pass --est-usd")
    r = rows[0]
    unit, unit_price = str(r.get("unit", "")).lower(), float(r["unit_price"])
    n = int(payload.get("num_images") or 1)
    if "image" in unit:
        return unit_price * n
    if "megapixel" in unit or unit in ("mp", "megapixels"):
        size = payload.get("image_size") or "landscape_4_3"
        w, h = (size["width"], size["height"]) if isinstance(size, dict) else SIZES.get(size, (1024, 768))
        return unit_price * math.ceil(w * h / 1e6) * n  # billed rounded up to whole megapixels
    raise Stop(2, f"{model} is priced per {unit}: work out the cost and pass --est-usd")


def data_uri(path: str | Path) -> str:
    p = Path(path)
    mt = mimetypes.guess_type(p.name)[0] or "image/jpeg"
    return f"data:{mt};base64," + base64.b64encode(p.read_bytes()).decode()


def download(url: str, dest: Path) -> Path:
    dest.parent.mkdir(parents=True, exist_ok=True)
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=120) as r:
        dest.write_bytes(r.read())
    return dest


def fal(model: str, payload: dict, est_usd: float, note: str = "", timeout: int = 300) -> dict:
    """Synchronous call to https://fal.run/<model>. Refuses past the cap; records the call in the ledger."""
    cap = cap_usd()
    with _LOCK:
        total = ledger_total() + _PENDING[0]
        if total + est_usd > cap:
            raise Stop(3, f"fal hard stop: ledger {total:.4f} + this call {est_usd:.4f} would pass the cap {cap:g} USD "
                          "(raise KIT_FAL_CAP_USD on purpose, never to get past a surprise)")  # fmt: skip
        _PENDING[0] += est_usd
    key = api_key()
    req = urllib.request.Request(
        f"{os.environ.get('KIT_FAL_RUN_BASE', 'https://fal.run')}/{model}", data=json.dumps(payload).encode(), method="POST",
        headers={"Authorization": f"Key {key}", "Content-Type": "application/json", "User-Agent": UA})  # fmt: skip
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            out = json.loads(r.read())
        _record(model, est_usd, note, True)
        return out
    except urllib.error.HTTPError as e:  # a rejected request is not billed
        body = e.read().decode(errors="replace")[:600]
        _record(model, 0.0, f"{note} HTTP {e.code}", False)
        raise RuntimeError(f"fal {model} HTTP {e.code}: {body}") from None
    except Exception as e:  # timeouts and the like: count it as spent, to stay safe
        _record(model, est_usd, f"{note} ERR {type(e).__name__}", True)
        raise RuntimeError(f"fal {model} {type(e).__name__}: {e}") from None
    finally:
        with _LOCK:
            _PENDING[0] -= est_usd


def fal_queue(model: str, payload: dict, est_usd: float, note: str = "", timeout: int = 1800, poll_s: float = 5.0,
              on_status=None) -> dict:
    """The same call through fal's queue (https://queue.fal.run): submit, poll, fetch. For long jobs (image-to-3D,
    rigging) that can outlast the synchronous endpoint's connection. The ledger row is written when fal accepts the
    job (an accepted job is billed even if this process stops polling); a refused submit is recorded at 0.
    Verified 27 Nov 2026 against fal's OpenAPI for each model (paths <model>/requests/{request_id}[/status])."""
    cap = cap_usd()
    with _LOCK:
        total = ledger_total() + _PENDING[0]
        if total + est_usd > cap:
            raise Stop(3, f"fal hard stop: ledger {total:.4f} + this call {est_usd:.4f} would pass the cap {cap:g} USD")
        _PENDING[0] += est_usd
    key = api_key()
    hdr = {"Authorization": f"Key {key}", "Content-Type": "application/json", "User-Agent": UA}
    base = os.environ.get("KIT_FAL_QUEUE_BASE", "https://queue.fal.run")
    try:
        req = urllib.request.Request(f"{base}/{model}", data=json.dumps(payload).encode(), method="POST", headers=hdr)
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                sub = json.loads(r.read())
        except urllib.error.HTTPError as e:  # a refused submit is not billed
            body = e.read().decode(errors="replace")[:600]
            _record(model, 0.0, f"{note} submit HTTP {e.code}", False)
            raise RuntimeError(f"fal {model} submit HTTP {e.code}: {body}") from None
        except BaseException as e:  # timeout, reset, bad JSON, Ctrl-C: fal may have taken the job, so count it as spent
            _record(model, est_usd, f"{note} submit ERR {type(e).__name__}", True)
            raise
        _record(model, est_usd, note, True, request_id=sub.get("request_id"))
    finally:
        with _LOCK:
            _PENDING[0] -= est_usd
    status_url, response_url = sub["status_url"], sub["response_url"]
    t0 = time.time()
    while True:
        try:
            st = _get(status_url, key=key)
        except (urllib.error.URLError, OSError) as e:
            st = {"status": f"poll error {e}"}
        if on_status:
            on_status(st.get("status"), int(time.time() - t0))
        if st.get("status") == "COMPLETED":
            break
        if time.time() - t0 > timeout:
            raise RuntimeError(f"fal {model} still {st.get('status')} after {timeout}s; request {sub.get('request_id')}")
        time.sleep(poll_s)
    try:
        return _get(response_url, key=key, timeout=120)
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"fal {model} result HTTP {e.code}: {e.read().decode(errors='replace')[:600]}") from None


def media_urls(result) -> list[str]:
    """Every http(s) 'url' in a fal result that looks like a generated file (images, video, audio, mesh)."""
    found: list[str] = []

    def walk(x):
        if isinstance(x, dict):
            u = x.get("url")
            if isinstance(u, str) and u.startswith("http") and (x.get("content_type") or re.search(r"\.\w{2,4}(\?|$)", u)):
                found.append(u)
            for v in x.values():
                walk(v)
        elif isinstance(x, list):
            for v in x:
                walk(v)

    walk(result)
    return list(dict.fromkeys(found))


def cmd_run(a: argparse.Namespace) -> None:
    payload = json.loads(Path(a.input[1:]).read_text() if a.input.startswith("@") else a.input)
    if not a.dry_run:
        api_key()  # fail early and cleanly when the key is missing
    verify_model(a.model)
    print(f"model {a.model}: active")
    if a.est_usd == "auto":
        est = estimate(a.model, payload)
    else:
        est = float(a.est_usd)
    total, cap = ledger_total(), cap_usd()
    print(f"estimate {est:.4f} USD; ledger {total:.4f} of cap {cap:g} USD ({ledger_path()})")
    if a.dry_run:
        if total + est > cap:
            raise Stop(3, f"fal hard stop: {total:.4f} + {est:.4f} would pass the cap {cap:g} USD (dry run, nothing sent)")
        print("dry run: nothing sent")
        return
    if a.queue:
        result = fal_queue(a.model, payload, est, note=a.note or "", on_status=lambda s, t: print(f"  {t:4d}s {s}"))
    else:
        result = fal(a.model, payload, est, note=a.note or "")
    out = Path(a.out) if a.out else repo_root() / "out" / "fal"
    slug = re.sub(r"[^a-z0-9]+", "-", a.model.lower()).strip("-")
    stamp = time.strftime("%Y%m%d-%H%M%S")
    files = []
    for i, u in enumerate(media_urls(result), 1):
        ext = Path(urllib.parse.urlparse(u).path).suffix or ".bin"
        files.append(download(u, out / f"{stamp}_{slug}_{i}{ext}"))
    (out / f"{stamp}_{slug}.json").write_text(json.dumps(result, indent=2))
    for f in files:
        print(f"saved {f}")
    print(f"ledger now {ledger_total():.4f} of cap {cap_usd():g} USD")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("verify").add_argument("model")
    sub.add_parser("price").add_argument("models", nargs="+")
    sub.add_parser("ledger")
    r = sub.add_parser("run")
    r.add_argument("model")
    r.add_argument("--input", required=True, help="the model's JSON input, or @file.json")
    r.add_argument("--est-usd", default="auto", help="estimated cost of this call in USD, or auto (fal's pricing API)")
    r.add_argument("--out", help="folder for downloaded files (default <repo>/out/fal)")
    r.add_argument("--note", help="what this call is for, written to the ledger")
    r.add_argument("--dry-run", action="store_true", help="verify the model and the cap, send nothing")
    r.add_argument("--queue", action="store_true", help="submit through fal's queue and poll (for long jobs)")
    a = ap.parse_args()
    try:
        if a.cmd == "verify":
            h = verify_model(a.model)
            print(f"{a.model}: active, {h['metadata'].get('category')}, updated {h['metadata'].get('updated_at')}")
        elif a.cmd == "price":
            for p in price(a.models):
                print(f"{p['endpoint_id']}: {p['unit_price']} {p['currency']} per {p['unit']}")
        elif a.cmd == "ledger":
            print(f"{ledger_total():.4f} USD of cap {cap_usd():g} USD in {ledger_path()}")
        else:
            cmd_run(a)
    except Stop as e:
        print(f"fal_call: {e}", file=sys.stderr)
        sys.exit(e.code)
    except RuntimeError as e:
        print(f"fal_call: {e}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
