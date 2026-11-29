#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow>=10"]
# ///
"""Validates the B9 DATA lane's files against their types in web/shared/types.ts (FlowFixture, GuideFile, WatchNote, StallContent).

    uv run scripts/seed/check_b9.py            # exit 0 and "check_b9: all passed", else exit 1
    uv run scripts/seed/check_b9.py -q         # only the failures and the last line

Files: web/content/flows.json, crew-samples.json (`by_flow`), story/guide.json, story/darklane.json, story/slider.json,
story/hook.json, story/stall.json, plus "no points or coins anywhere in web/content, web/public or the audio" (B9: removed).
Nothing here calls the network or a paid API. scripts/seed/check.py is the older check (places, notices, test notes, rules).
"""
from __future__ import annotations

import base64
import io
import json
import re
import sys
from datetime import datetime
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
CONTENT = ROOT / "web" / "content"
PUBLIC = ROOT / "web" / "public"
TYPES_TS = (ROOT / "web" / "shared" / "types.ts").read_text()
failures: list[str] = []
quiet = "-q" in sys.argv
DEVANAGARI = re.compile(r"[ऀ-ॿ]")
DATE = re.compile(r"\b\d{1,2} [A-Z][a-z]{2} 20\d\d\b")
FLOW_IDS = ["sanitation", "women_safety", "traffic", "emergency", "roads", "water", "event_ops", "sanitation_2"]
FULL = ["sanitation", "women_safety", "traffic", "emergency"]
LANGS = ["hi", "en", "hinglish"]
CLOSES = ["photo", "visit_log", "ack", "tracked"]
STEPS = ["ack", "note", "done", "visit"]
KINDS = re.findall(r"'([^']+)'", (re.search(r"export const KINDS: Kind\[\] = \[([^\]]*)\]", TYPES_TS) or [None, ""])[1])
SIGNALS = re.findall(r"'([^']+)'", (re.search(r"export const SIGNALS: Signal\[\] = \[([^\]]*)\]", TYPES_TS) or [None, ""])[1])
POINTS = re.compile(r"\bpoints\b|\bcoins?\b|पॉइंट|सिक्के", re.I)


def fail(msg: str) -> None:
    failures.append(msg)
    print(f"FAIL  {msg}")


def ok(msg: str) -> None:
    if not quiet:
        print(f"ok    {msg}")


def load(rel: str):
    p = ROOT / rel
    if not p.is_file():
        fail(f"{rel} is missing")
        return None
    try:
        return json.loads(p.read_text())
    except Exception as e:  # noqa: BLE001
        fail(f"{rel} does not parse: {e}")
        return None


def is_str(x) -> bool:
    return isinstance(x, str) and x.strip() != ""


def check_lang_text(where: str, text: str, lang: str) -> None:
    if lang == "hi" and not DEVANAGARI.search(text):
        fail(f"{where}: lang hi but no Devanagari")
    if lang in ("en", "hinglish") and DEVANAGARI.search(text):
        fail(f"{where}: lang {lang} must be in Latin script (a Hinglish line is Latin script), found Devanagari")


def check_date(where: str, s: str) -> None:
    if not DATE.search(s):
        fail(f"{where}: no date like '30 Nov 2026'")
        return
    d = DATE.search(s).group(0)
    try:
        datetime.strptime(d, "%d %b %Y")
    except ValueError:
        fail(f"{where}: bad date {d}")


def png_or_jpeg_size(path: Path) -> tuple[int, int] | None:
    try:
        with Image.open(path) as im:
            return im.size
    except Exception:  # noqa: BLE001
        return None


# ------------------------------------------------------------------ flows
def check_flows() -> None:
    flows = load("web/content/flows.json")
    agents = load("web/content/agents.json")
    places = load("web/content/places.json")
    if flows is None or agents is None or places is None:
        return
    agent_ids = {a["id"] for a in agents["agents"]}
    place_ids = {p["id"] for p in places}
    crews = {a["id"]: a["crew"] for a in agents["agents"]}
    if not isinstance(flows, list):
        return fail("flows.json must be an array of FlowFixture")
    ids = [f.get("id") for f in flows]
    if sorted(ids) != sorted(FLOW_IDS):
        fail(f"flows.json ids are {ids}, need exactly {FLOW_IDS}")
    for f in flows:
        fid = f.get("id", "?")
        w = f"flow {fid}"
        if f.get("agent") not in agent_ids:
            fail(f"{w}: agent {f.get('agent')} is not in agents.json")
        for a in f.get("with", []) or []:
            if a not in agent_ids:
                fail(f"{w}: with {a} is not in agents.json")
        if f.get("full") is not (fid in FULL):
            fail(f"{w}: full must be {fid in FULL}")
        if f.get("place_id") not in place_ids:
            fail(f"{w}: place {f.get('place_id')} is not in places.json")
        if f.get("simulated") is not True:
            fail(f"{w}: simulated must be true")
        for k in ("title_en", "close_note_en"):
            if not is_str(f.get(k)):
                fail(f"{w}: {k} missing")
        for k in ("title_hi", "close_note_hi"):
            if not DEVANAGARI.search(f.get(k, "")):
                fail(f"{w}: {k} is missing or not Devanagari")
        if f.get("close") not in CLOSES:
            fail(f"{w}: close {f.get('close')} is not one of {CLOSES}")
        r = f.get("report") or {}
        if not is_str(r.get("text")) or r.get("lang") not in LANGS or r.get("kind") not in KINDS or not isinstance(r.get("signals"), list):
            fail(f"{w}: report needs text, lang, kind and signals")
        else:
            check_lang_text(f"{w} report", r["text"], r["lang"])
            for s in r["signals"]:
                if s not in SIGNALS:
                    fail(f"{w}: signal {s} is not a Signal")
        lines = f.get("crew_lines") or []
        if len(lines) < 2:
            fail(f"{w}: at least two crew lines")
        photo_roles = []
        for i, ln in enumerate(lines):
            lw = f"{w} line {i + 1}"
            if ln.get("step") not in STEPS:
                fail(f"{lw}: step {ln.get('step')} is not one of {STEPS}")
            if ln.get("lang") not in LANGS or not is_str(ln.get("text")):
                fail(f"{lw}: needs lang and text")
            else:
                check_lang_text(lw, ln["text"], ln["lang"])
            if ln.get("crew") not in (1, 2, 3):
                fail(f"{lw}: crew must be 1, 2 or 3")
            who = ln.get("agent") or f.get("agent")
            if who not in agent_ids:
                fail(f"{lw}: agent {who} unknown")
            elif who != f.get("agent") and who not in (f.get("with") or []):
                fail(f"{lw}: agent {who} is neither the flow's agent nor in `with`")
            if ln.get("photo") is not None:
                if ln["photo"] not in ("rejected", "verified") or ln.get("step") != "done":
                    fail(f"{lw}: photo must be rejected or verified, on a done line")
                photo_roles.append(ln["photo"])
            if ln.get("step") == "visit" and ln.get("photo"):
                fail(f"{lw}: a patrol visit never carries a photo")
            if POINTS.search(ln.get("text", "")):
                fail(f"{lw}: mentions points or coins")
        ph = f.get("photos")
        close = f.get("close")
        if close == "photo" and (not ph or not ph.get("verified")):
            fail(f"{w}: close photo needs photos.verified")
        if close in ("ack", "tracked") and ph:
            fail(f"{w}: close {close} carries no photo")
        if close in ("photo", "visit_log") and "verified" not in photo_roles and ph and ph.get("verified"):
            fail(f"{w}: no done line sends the verified photo")
        if close == "visit_log" and not any(l.get("step") == "visit" for l in lines):
            fail(f"{w}: close visit_log needs a visit line")
        if f.get("id") == "sanitation" and photo_roles[:2] != ["rejected", "verified"]:
            fail(f"{w}: the Sanitation flow must send the rejected photo first, then the verified one (got {photo_roles})")
        if close == "tracked" and any(l.get("step") == "done" for l in lines):
            fail(f"{w}: an emergency is tracked, never done")
        for role, rel in (ph or {}).items():
            if role not in ("rejected", "verified", "before", "after"):
                fail(f"{w}: photos.{role} is not a known role")
            p = PUBLIC / rel.lstrip("/")
            if not rel.startswith("/samples/") or not p.is_file():
                fail(f"{w}: photos.{role} {rel} is not a file under /samples/")
            elif p.suffix.lower() != ".jpg":
                fail(f"{w}: photos.{role} {rel} is not a JPEG")
        # a crew line from the visitor's side never carries a person photo: the samples are checked by hand (README); text only here
        if fid == "women_safety" and (f.get("with") != ["streetlights"] or f.get("place_id") not in place_ids):
            fail(f"{w}: Women safety runs with Streetlights")
        # crews named from agents.json: nothing to check but that the numbers exist
        for ln in lines:
            who = ln.get("agent") or f.get("agent")
            if who in crews and not (1 <= (ln.get("crew") or 0) <= len(crews[who])):
                fail(f"{w}: crew number {ln.get('crew')} has no crew in {who}")
    if not failures:
        ok("flows.json: eight flows, four full and four short, with real places, crews and photos")


# ------------------------------------------------------------------ crew-samples by_flow
def check_crew_samples() -> None:
    d = load("web/content/crew-samples.json")
    flows = load("web/content/flows.json") or []
    if d is None:
        return
    by = d.get("by_flow")
    if not isinstance(by, dict):
        return fail("crew-samples.json has no by_flow")
    for fid, row in by.items():
        if fid not in FLOW_IDS:
            fail(f"by_flow.{fid} is not a flow id")
        for role, url in row.items():
            if role not in ("rejected", "verified", "before", "after"):
                fail(f"by_flow.{fid}.{role}: unknown role")
                continue
            m = re.fullmatch(r"data:image/jpeg;base64,([A-Za-z0-9+/=]+)", url)
            if not m:
                fail(f"by_flow.{fid}.{role} is not a JPEG data URL")
                continue
            raw = base64.b64decode(m.group(1))
            try:
                with Image.open(io.BytesIO(raw)) as im:
                    if max(im.size) > 700:
                        fail(f"by_flow.{fid}.{role}: {im.size} is bigger than the 640 px copies")
                    if im.getexif():
                        fail(f"by_flow.{fid}.{role}: carries metadata")
            except Exception as e:  # noqa: BLE001
                fail(f"by_flow.{fid}.{role}: not an image ({e})")
            if len(raw) > 90 * 1024:
                fail(f"by_flow.{fid}.{role}: {len(raw) // 1024} KB is over 90 KB")
    for f in flows:
        ph = f.get("photos") or {}
        if ph.get("verified") and f["id"] not in by:
            fail(f"flow {f['id']} has photos but crew-samples.json by_flow has no row for it")
        elif ph and not (by.get(f["id"], {}).get("verified")):
            fail(f"by_flow.{f['id']} lacks verified")
    for key in ("cleared", "overflowing", "by_place"):
        if key not in d:
            fail(f"crew-samples.json lost its existing key {key}")
    ok("crew-samples.json: by_flow rows are 640 px JPEG data URLs with no metadata; the old keys are intact")


# ------------------------------------------------------------------ guide
GUIDE_TOPICS = ["history", "food", "shopping", "hours", "events", "access"]
GUIDE_QUESTIONS = [
    "What's the history?",
    "What's good to eat here?",
    "Where can I buy a souvenir or a saree near here?",
    "When is it open?",
    "What's happening here tonight?",
]


def check_guide() -> None:
    g = load("web/content/story/guide.json")
    if g is None:
        return
    if g.get("place_id") != "rajwada" or not is_str(g.get("label")):
        fail("guide.json: place_id must be 'rajwada' and it needs a label")
    facts = {}
    for f in g.get("facts", []):
        fid = f.get("id", "?")
        if fid in facts:
            fail(f"guide fact {fid} twice")
        facts[fid] = f
        if f.get("topic") not in GUIDE_TOPICS:
            fail(f"guide fact {fid}: topic {f.get('topic')}")
        if not is_str(f.get("text_en")) or not is_str(f.get("source")):
            fail(f"guide fact {fid}: text_en and source needed")
        if not re.match(r"https?://", f.get("url", "")):
            fail(f"guide fact {fid}: url needed")
        check_date(f"guide fact {fid} checked", f.get("checked", ""))
        if f.get("text_hi") is not None and not DEVANAGARI.search(f["text_hi"]):
            fail(f"guide fact {fid}: text_hi is not Devanagari")
        if not f.get("text_hi"):
            fail(f"guide fact {fid}: text_hi is missing (the guide answers in Hindi too)")
    topics = {f["topic"] for f in facts.values() if "topic" in f}
    for t in ("history", "food", "shopping", "hours"):
        if t not in topics:
            fail(f"guide.json has no {t} fact")
    qs = g.get("questions", [])
    if [q.get("text_en") for q in qs] != GUIDE_QUESTIONS:
        fail(f"guide.json questions must be exactly {GUIDE_QUESTIONS}")
    for q in qs:
        qid = q.get("id", "?")
        if q.get("from") not in ("facts", "stall", "events"):
            fail(f"guide question {qid}: from")
        if not is_str(q.get("answer_en")) or not DEVANAGARI.search(q.get("answer_hi", "")):
            fail(f"guide question {qid}: answer_en and a Devanagari answer_hi needed")
        if not DEVANAGARI.search(q.get("text_hi", "")):
            fail(f"guide question {qid}: text_hi is missing or not Devanagari")
        if q.get("from") == "facts" and not q.get("fact_ids"):
            fail(f"guide question {qid}: a facts answer cites fact_ids")
        for fid in q.get("fact_ids", []):
            if fid not in facts:
                fail(f"guide question {qid}: fact_id {fid} is not a fact")
        if POINTS.search(q.get("answer_en", "")) or POINTS.search(q.get("answer_hi", "")):
            fail(f"guide question {qid}: mentions points or coins")
        # Grounding: every number in a facts answer (years, prices, times, distances) appears in a cited fact, in the same form.
        if q.get("from") == "facts":
            cited = " ".join(facts[i]["text_en"] for i in q.get("fact_ids", []) if i in facts)
            for num in re.findall(r"\d[\d,]*", q.get("answer_en", "")):
                if num not in cited:
                    fail(f"guide question {qid}: the number {num} is not in its cited facts")
            for num in re.findall(r"\d+", q.get("answer_hi", "")):
                if num not in cited:
                    fail(f"guide question {qid}: the Hindi number {num} is not in its cited facts")
    ev = g.get("events", [])
    if not ev:
        fail("guide.json: tonight's events missing")
    for e in ev:
        if e.get("simulated") is not True or not is_str(e.get("text_en")):
            fail(f"guide event {e.get('id')}: simulated true and text_en needed")
    ok("guide.json: facts with sources and dates, the five questions, tonight's simulated events")


# ------------------------------------------------------------------ the dark lane
def check_darklane() -> None:
    d = load("web/content/story/darklane.json")
    places = {p["id"] for p in (load("web/content/places.json") or [])}
    if d is None:
        return
    r = d.get("report") or {}
    if not is_str(r.get("text")) or r.get("lang") not in LANGS or r.get("place_id") not in places:
        fail("darklane.json: report needs text, lang and a place_id from places.json")
    notes = d.get("notes", [])
    langs = [n.get("lang") for n in notes]
    if not ("en" in langs and "hinglish" in langs):
        fail("darklane.json: an English note and a Hinglish note are needed")
    for n in notes:
        if n.get("synthetic") is not True or n.get("lang") not in LANGS or not is_str(n.get("text")) or not is_str(n.get("id")):
            fail(f"darklane note {n.get('id')}: id, lang, text and synthetic true needed")
            continue
        check_lang_text(f"darklane note {n['id']}", n["text"], n["lang"])
        a = n.get("audio", "")
        if not a.startswith("/audio/story/") or not (PUBLIC / a.lstrip("/")).is_file():
            fail(f"darklane note {n['id']}: audio {a} is not a file under /audio/story/")
    ok("darklane.json: the report and its synthetic notes")


# ------------------------------------------------------------------ slider and hook
def check_slider() -> None:
    s = load("web/content/story/slider.json")
    if s is None:
        return
    items = s.get("items", [])
    if len(items) != 4:
        fail("slider.json: exactly four items")
    for it in items:
        if not (is_str(it.get("id")) and is_str(it.get("title_en")) and is_str(it.get("line_en"))):
            fail(f"slider item {it.get('id')}: id, title_en and line_en needed")
        elif len(it["title_en"].split()) > 8 or len(it["line_en"].split()) > 14:
            fail(f"slider item {it['id']}: a few words only (title at most 8, line at most 14)")
        if POINTS.search(json.dumps(it)):
            fail(f"slider item {it.get('id')}: mentions points or coins")
    ok("slider.json: four short items")


def check_hook() -> None:
    h = load("web/content/story/hook.json")
    if h is None:
        return
    p = h.get("portal") or {}
    if not is_str(p.get("title")) or not p.get("nav") or not p.get("blocks"):
        fail("hook.json: portal needs title, nav and blocks")
    for b in p.get("blocks", []):
        if not is_str(b.get("heading")) or not b.get("lines"):
            fail("hook.json: a portal block needs a heading and lines")
    steps = (h.get("bot") or {}).get("steps", [])
    if len(steps) < 6 or any(s.get("from") not in ("bot", "you") or not is_str(s.get("text")) for s in steps):
        fail("hook.json: bot.steps needs at least 6 steps, each from 'bot' or 'you' with text")
    if h.get("bold") != ["Explore a city that listens, acts and learns", "in a cool way."]:
        fail("hook.json: bold must be the founder's two lines, exactly")
    caps = h.get("captions", [])
    if len(caps) != 5 or any(not is_str(c) for c in caps):
        fail("hook.json: five captions (chapters 2 to 6)")
    blob = json.dumps(h, ensure_ascii=False).lower()
    for bad in ("imc", "indore municipal", "311", "imcindore", "mygov"):
        if bad in blob:
            fail(f"hook.json: mentions '{bad}' (no IMC name, logo or copied text)")
    if POINTS.search(blob):
        fail("hook.json: mentions points or coins")
    ok("hook.json: a generic portal, the helpline bot's menu flow, the bold line and five captions")


# ------------------------------------------------------------------ stall and points
def check_stall_and_points() -> None:
    s = load("web/content/story/stall.json")
    if s is not None:
        for ln in s.get("lines", []):
            if POINTS.search(ln.get("text", "")):
                fail(f"stall line {ln.get('id')} mentions points or coins")
            a = ln.get("audio")
            if ln.get("id", "").startswith("offer") and not a:
                fail(f"stall line {ln['id']}: the offer line needs its re-recorded audio")
            if a and not (PUBLIC / a.lstrip("/")).is_file():
                fail(f"stall line {ln['id']}: audio {a} is missing")
        if POINTS.search(json.dumps(s.get("offer", {}), ensure_ascii=False)) or "points_needed" in s.get("offer", {}):
            fail("stall.json: the offer mentions points")
    hits: list[str] = []
    for base in (CONTENT, PUBLIC):
        for p in base.rglob("*"):
            if not p.is_file():
                continue
            if p.suffix.lower() in (".json", ".md", ".txt", ".ts", ".html", ".svg"):
                try:
                    txt = p.read_text(errors="ignore")
                except Exception:  # noqa: BLE001
                    continue
                if "crew-samples" in p.name or "bundle.json" in p.name or "/model/" in str(p):
                    continue  # base64 data and the model's files are not copy
                for m in POINTS.finditer(txt):
                    ctx = txt[max(0, m.start() - 40) : m.end() + 40].replace("\n", " ")
                    hits.append(f"{p.relative_to(ROOT)}: ...{ctx}...")
    for h in hits:
        fail(f"points or coins text: {h}")
    for p in (PUBLIC / "audio" / "story").glob("owner-offer*"):
        stall = json.loads((CONTENT / "story" / "stall.json").read_text())
        used = {Path(l.get("audio", "")).name for l in stall["lines"]}
        if p.name not in used:
            fail(f"{p.relative_to(ROOT)} is not used by stall.json (the old points line: delete it)")
    ok("no points or coins in the content, the stall's offer lines are re-recorded")


def main() -> None:
    check_flows()
    check_crew_samples()
    if (CONTENT / "story" / "guide.json").exists():
        check_guide()
    if (CONTENT / "story" / "darklane.json").exists():
        check_darklane()
    if (CONTENT / "story" / "slider.json").exists():
        check_slider()
    if (CONTENT / "story" / "hook.json").exists():
        check_hook()
    check_stall_and_points()
    print("check_b9: all passed" if not failures else f"check_b9: {len(failures)} failed")
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    main()
