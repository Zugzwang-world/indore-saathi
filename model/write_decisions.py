"""The decisions, written once by Opus 5.5 and stored (MODEL-SPEC section 6): each agent's playbook at day 1, 30, 60 and 90,
and the chief's answer to "What should we prepare for Rang Panchami at Rajwada?" from the day-1 and the day-90 models.

  uv run model/run.py decisions            # Opus 5.5 (claude-opus-5-5): chief answers at effort max, playbooks at xhigh (see PLAYBOOK_EFFORT); own ledger, 8 USD
  uv run model/run.py decisions --template # no spend: plain templates from the numbers (model: "template")

Every number in a text must appear in the `numbers` it was handed (numcheck.py, a port of web/server/memory/check.ts). On a
fail the call is retried once with the failed numbers named; on a second fail a plain template from the numbers is stored.
The live site never calls Opus.
"""
from __future__ import annotations

import hashlib
import json
import math
import os
import subprocess
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

import numpy as np

import numcheck
from common import (A, AGENTS, CONTENT, EXPORT, HOUR_BANDS, NEIGH15, OLD_CITY, P, PID, PIDX, PLACES, ROOT, S, SLOTS, SLOT_START,
                    TEST_START, TTF_FEATURES, WORK, jdump)
from features import demand_features, ttf_matrix

MODEL = "claude-opus-5-5"
EFFORT = "max"
CAP_USD = 8.0
IN_PER_M, OUT_PER_M = 4.0, 20.0  # USD per million tokens (platform.claude.com, 30 Nov 2026)
MAX_TOKENS = 64000  # adaptive thinking spends tens of thousands of these before the text: 12000 returned no text at all, and
#                     one Rang Panchami answer (120 words) took 27,000 output tokens at effort max
EST_OUT_TOKENS = 25000  # what a call is assumed to spend when it is estimated before it is sent
# Effort max for the chief's two answers (the side-by-side the page shows). Measured on the same 85-word playbook (30 Nov 2026):
# high 1,100 output tokens (0.03 USD), xhigh 2,800 (0.06 USD), max 47,100 (0.95 USD, about 8 minutes). 32 playbooks at max would cost
# about 30 USD against the 8 USD cap, so the playbooks run at xhigh, the highest effort that fits. Every WrittenDecision records the
# effort it was written at (the one playbook written at max while measuring is kept as it is).
PLAYBOOK_EFFORT = "xhigh"
EFFORT_RANK = {"low": 0, "medium": 1, "high": 2, "xhigh": 3, "max": 4}
QUESTION = "What should we prepare for Rang Panchami at Rajwada?"
PLAYBOOK_DAYS = [1, 30, 60, 90]
LABEL = "Written once by Opus 5.5 from the model's outputs on simulated history, then checked: every number comes from those outputs."
AGENT_NAME = {g["id"]: g["name_en"] for g in json.loads((CONTENT / "agents.json").read_text())["agents"]}
PNAME = [p["name_en"] for p in PLACES]
RAJWADA = PIDX["rajwada"]


# ---------------------------------------------------------------------------------------------------------------------
# The ledger and the key
# ---------------------------------------------------------------------------------------------------------------------


def main_checkout() -> Path:
    env = os.environ.get("KIT_REPO")
    if env:
        return Path(env)
    try:
        common = subprocess.run(["git", "rev-parse", "--git-common-dir"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.strip()
        return (ROOT / common).resolve().parent
    except Exception:
        return ROOT


LEDGER = main_checkout() / "out" / "spend" / "anthropic-model.jsonl"


def ledger_total() -> float:
    if not LEDGER.exists():
        return 0.0
    tot = 0.0
    for line in LEDGER.read_text().splitlines():
        if line.strip():
            try:
                tot += float(json.loads(line).get("actual_usd") or 0.0)
            except Exception:
                pass
    return tot


def ledger_add(entry: dict) -> None:
    LEDGER.parent.mkdir(parents=True, exist_ok=True)
    with LEDGER.open("a") as f:
        f.write(json.dumps(entry) + "\n")


def load_key() -> str | None:
    """ANTHROPIC_API_KEY from the environment, else the main checkout's .env. Never printed."""
    k = os.environ.get("ANTHROPIC_API_KEY")
    if k:
        return k
    env = main_checkout() / ".env"
    if env.exists():
        for line in env.read_text().splitlines():
            line = line.strip()
            if line.startswith("ANTHROPIC_API_KEY="):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    return None


# ---------------------------------------------------------------------------------------------------------------------
# The inputs: what each checkpoint's models say, from the model outputs only
# ---------------------------------------------------------------------------------------------------------------------


def f1(x: float) -> str:
    return f"{x:.1f}"


def scenario_features(base: np.ndarray, kind: str) -> np.ndarray:
    """base: (A, P, S, F) the checkpoint's state at the end of its training window. kind: 'weekend' or 'festival'."""
    from common import DEMAND_ALL
    X = base.copy()
    ix = {n: i for i, n in enumerate(DEMAND_ALL)}
    X[..., ix["dow"]] = 5
    X[..., ix["weekend"]] = 1
    X[..., ix["monsoon"]] = 0
    X[..., ix["rain_1d"]] = 0
    X[..., ix["rain_7d"]] = 0
    X[..., ix["festival"]] = 0
    X[..., ix["event"]] = 0
    X[..., ix["crowd"]] = 0
    if kind == "festival":
        X[..., ix["festival"]] = 1
        near = np.zeros(P, dtype=bool)
        near[RAJWADA] = True
        near |= NEIGH15[RAJWADA]
        X[:, near, :, ix["event"]] = 1
        X[:, near, :, ix["crowd"]] = 3
    return X


def ref_inputs(sim: dict, res: dict, c: int) -> dict:
    """Predictions of the checkpoint-c models on the two reference nights and at Rajwada for 27 Mar 2027."""
    X = demand_features(sim, res["launch"])
    base = X[:, TEST_START]
    out: dict = {"weekend": {}, "festival": {}}
    for kind in ("weekend", "festival"):
        Xs = scenario_features(base, kind)
        pred = np.zeros((A, P, S))
        for a in range(A):
            pred[a] = res["models"][a].predict(Xs[a].reshape(-1, Xs.shape[-1])).reshape(P, S)
        out[kind]["pred"] = pred
    # time to fix at Rajwada, festival scenario: the checkpoint's own ttf models on a festival-day issue there
    iss = sim["iss"]
    t0 = TEST_START * 24.0
    ttf = iss["finish"] - iss["open"]
    ttf_h = {}
    for a in range(A):
        m = (iss["agent"] == a) & (iss["open"] >= res["launch"] * 24.0) & (iss["open"] < t0)
        backlog = int(((iss["agent"] == a) & (iss["open"] >= res["launch"] * 24.0) & (iss["open"] < t0) & (iss["finish"] > t0)).sum())
        rec_idx = np.nonzero(m & (iss["finish"] <= t0) & (iss["finish"] > t0 - 168.0))[0]
        recent = float(ttf[rec_idx].mean()) if len(rec_idx) else res["ttf_fill"][a]
        out["festival"].setdefault("ttf_h", {})
        slot_h = {}
        for s in range(S):
            x = np.array([[SLOT_START[s] + 1, 1, 1, 3, 0, backlog, 3, 2, 0, 1, int(OLD_CITY[RAJWADA]), recent]], dtype=float)
            slot_h[s] = float(res["ttf_models"][a].predict(x)[0])
        out["festival"]["ttf_h"][a] = slot_h
    return out


def night_top(pred_a: np.ndarray, n: int = 3) -> list[tuple[int, int, float]]:
    """Top places for one agent over the night (18-21, 21-24, 00-06): (place, its peak slot, the night's expected reports)."""
    night = [4, 5, 0]
    tot = pred_a[:, night].sum(axis=1)
    order = sorted(range(P), key=lambda p: (-float(tot[p]), p))[:n]
    return [(p, night[int(np.argmax(pred_a[p, night]))], float(tot[p])) for p in order]


def crews_for(top: list[tuple[int, int, float]]) -> int:
    return int(min(3, max(1, math.ceil(sum(v for _, _, v in top) / 2.0))))


def playbook_inputs(sim: dict, res: dict, c: int, ref: dict, a: int, replay: dict) -> dict:
    ag = AGENTS[a]
    pa = res["per_agent"][a]
    ttf_m, ttf_b, ttf_n = res["ttf"]["per_agent"][a]
    imp = res["models"][a].importance()[:3]
    nums: dict = {
        "day": str(c),
        "agent": AGENT_NAME[ag],
        "hit_rate_hits": str(pa["model"]["hits"]),
        "hit_rate_of": str(pa["model"]["of"]),
        "hit_rate_top_k": str(pa["model"]["top_k"]),
        "ttf_error_h": f1(ttf_m),
        "ttf_baseline_error_h": f1(ttf_b),
    }
    for i, (f, g) in enumerate(imp, 1):
        nums[f"feature{i}"] = f
        nums[f"feature{i}_gain_pct"] = f1(g)
    for kind in ("weekend", "festival"):
        pred_a = ref[kind]["pred"][a]
        top = night_top(pred_a)
        nums[f"{kind}_crews"] = str(crews_for(top))
        nums[f"{kind}_city_night_reports"] = f1(float(pred_a[:, [4, 5, 0]].sum()))
        for i, (p, s, v) in enumerate(top, 1):
            nums[f"{kind}{i}_place"] = PNAME[p]
            nums[f"{kind}{i}_slot"] = SLOTS[s]
            nums[f"{kind}{i}_night_reports"] = f1(v)
    nums["festival_ttf_h"] = f1(ref["festival"]["ttf_h"][a][5])
    return nums


def chief_inputs(sim: dict, res: dict, c: int, ref: dict, replay_pt: dict, curve_pt: dict) -> dict:
    nums: dict = {"day": str(c), "date": "27 Mar 2027", "crew_count": "3"}
    pf, pw = ref["festival"]["pred"], ref["weekend"]["pred"]
    ttf = ref["festival"]["ttf_h"]
    area = np.zeros(P, dtype=bool)
    area[RAJWADA] = True
    area |= NEIGH15[RAJWADA]
    big = []
    for a, ag in enumerate(AGENTS):
        by_slot = pf[a][area].sum(axis=0)  # expected reports in Rajwada and its neighbours, per slot
        s = int(np.argmax(by_slot))
        fest = float(by_slot[s])
        usual = float(pw[a][area][:, s].sum())
        nums[f"{ag}_slot"] = SLOTS[s]
        nums[f"{ag}_reports_area"] = f1(fest)
        nums[f"{ag}_reports_area_usual"] = f1(usual)
        nums[f"{ag}_times_usual"] = f1(fest / max(usual, 0.2))
        nums[f"{ag}_ttf_h"] = f1(ttf[a][s])
        big.append((fest, AGENT_NAME[ag]))
    big.sort(key=lambda x: -x[0])
    nums["busiest_agents"] = ", ".join(n for _, n in big[:3])
    nums["area_places_n"] = str(int(area.sum()))
    nums["chief_ttf_h"] = f1(replay_pt["chief"]["avg_ttf_h"])
    nums["fcfs_ttf_h"] = f1(replay_pt["fcfs"]["avg_ttf_h"])
    nums["missed_chief"] = str(replay_pt["chief"]["hotspots_missed"])
    nums["missed_fcfs"] = str(replay_pt["fcfs"]["hotspots_missed"])
    nums["hotspots"] = str(replay_pt["chief"]["hotspots"])
    nums["hits"] = str(curve_pt["model"]["hits"])
    nums["hits_of"] = str(curve_pt["model"]["of"])
    nums["top_k"] = str(curve_pt["model"]["top_k"])
    nums["test_days"] = str(curve_pt["test"]["days"])
    return nums


# ---------------------------------------------------------------------------------------------------------------------
# Templates (the fallback) and the prompts
# ---------------------------------------------------------------------------------------------------------------------


def template_playbook(n: dict) -> str:
    return (f"Day {n['day']}, {n['agent']}. On a weekend night, send {n['weekend_crews']} crews to {n['weekend1_place']} "
            f"(peak {n['weekend1_slot']}), about {n['weekend1_night_reports']} reports expected overnight. On a festival night with a large "
            f"crowd at Rajwada, send {n['festival_crews']} crews to {n['festival1_place']} (peak {n['festival1_slot']}), "
            f"about {n['festival1_night_reports']} expected. On simulated history this model found {n['hit_rate_hits']} of {n['hit_rate_of']} "
            f"top hotspots.")


def template_chief(n: dict) -> str:
    lead = max(AGENTS, key=lambda ag: float(n[f"{ag}_reports_area"]))
    return (f"Day {n['day']} model, {n['date']} (simulated). Prepare {AGENT_NAME[lead]} first: about {n[f'{lead}_reports_area']} reports expected "
            f"around Rajwada in {n[f'{lead}_slot']}, {n[f'{lead}_times_usual']} times a usual weekend, and a fix takes about "
            f"{n[f'{lead}_ttf_h']} hours. In the replay, sending crews on the chief's ranking averaged {n['chief_ttf_h']} hours to fix "
            f"against {n['fcfs_ttf_h']} for first come, first served.")


SYSTEM = (
    "You write short operational advice for a city's department agents. The advice comes from the outputs of a forecasting "
    "model that was trained and validated on SIMULATED history of Indore (never real citizens' data), and the numbers you "
    "are given are the model's outputs. Rules: use only the numbers in the JSON you are given, copied exactly as written; "
    "never invent, round, add up or convert a number; write every number as digits and never as a word (so write 2, never "
    "'two', and avoid phrases like 'no one' or 'one of'); plain text only, no markdown, no lists, no headings, no quotation "
    "marks around the whole answer; plain, direct sentences a duty officer can act on; never claim the model learned from "
    "real citizens' reports."
)


def prompt_playbook(n: dict) -> str:
    day = int(n["day"])
    honesty = ""
    if day == 1:
        honesty = " The model has seen only 1 day of reports, so say plainly how little that can tell and keep the advice modest."
    elif day <= 7:
        honesty = f" The model has seen only {n['day']} days of reports, so keep the advice modest."
    return (
        f"Write the playbook for the {n['agent']} agent as of day {n['day']} of the simulated history, at most 90 words: what to prepare, "
        f"where, when, and how many crews, for two reference nights, an ordinary weekend night (the weekend entries below) and a festival "
        f"night with a large crowd at Rajwada (the festival entries below). Say how far to trust it, using the hit rate (hits of the top "
        f"hotspots) or the time-to-fix error in hours.{honesty}\n\nNumbers (the only numbers you may use):\n{json.dumps(n, ensure_ascii=False, indent=1)}"
    )


def prompt_chief(n: dict) -> str:
    day = int(n["day"])
    honesty = (" The model has seen only 1 day of reports: say honestly how little that can tell, and which parts of the answer are guesses."
               if day == 1 else
               " The model has learned from 90 days of simulated reports: say what it expects and which agents matter most, using the numbers for those agents.")
    return (
        f"The chief of Indore Saathi is asked: \"{QUESTION}\" (the Ger procession, 27 Mar 2027, a festival day with a procession-sized "
        f"crowd). Answer from the day {n['day']} model in at most 120 words: which agents to prepare, in which slot, with how many crews "
        f"(there are {n['crew_count']} crews per agent), how much more than a usual weekend is expected around Rajwada, and how the chief's "
        f"ranking compares with first come, first served in the replay.{honesty}\n\nNumbers (the only numbers you may use):\n"
        f"{json.dumps(n, ensure_ascii=False, indent=1)}"
    )


def words(s: str) -> int:
    return len(s.split())


# ---------------------------------------------------------------------------------------------------------------------
# The Opus call
# ---------------------------------------------------------------------------------------------------------------------

_client = None


def client():
    global _client
    if _client is None:
        import anthropic
        key = load_key()
        if not key:
            raise RuntimeError("ANTHROPIC_API_KEY not found in the environment or the main checkout's .env")
        _client = anthropic.Anthropic(api_key=key, max_retries=2)
    return _client


def call_opus(user: str, note: str, expect_out: int = EST_OUT_TOKENS, effort: str = EFFORT) -> str | None:
    """One Opus 5.5 call through the ledger (streamed: max effort thinks long). Returns the text, or None when the call
    failed, was cut off by max_tokens, or was refused by the ledger."""
    in_tokens_est = int((len(SYSTEM) + len(user)) / 3.2) + 50
    est = in_tokens_est * IN_PER_M / 1e6 + expect_out * OUT_PER_M / 1e6
    spent = ledger_total()
    if spent + est > CAP_USD:
        ledger_add({"ts": datetime.now(timezone.utc).isoformat(), "model": MODEL, "est_usd": round(est, 5), "actual_usd": 0.0,
                    "ok": False, "note": f"refused: {spent:.3f} spent + {est:.3f} estimated would pass the {CAP_USD} cap ({note})"})
        print(f"  refused by the ledger: {spent:.3f} + {est:.3f} > {CAP_USD}", file=sys.stderr)
        return None
    try:
        with client().messages.stream(model=MODEL, max_tokens=MAX_TOKENS, thinking={"type": "adaptive"},
                                      output_config={"effort": effort}, system=SYSTEM,
                                      messages=[{"role": "user", "content": user}]) as stream:
            msg = stream.get_final_message()
    except Exception as e:  # network, rate limit after the SDK's own retries
        ledger_add({"ts": datetime.now(timezone.utc).isoformat(), "model": MODEL, "est_usd": round(est, 5), "actual_usd": 0.0,
                    "ok": False, "note": f"error {type(e).__name__}: {note}"})
        print(f"  call failed: {type(e).__name__}", file=sys.stderr)
        return None
    u = msg.usage
    actual = (u.input_tokens * IN_PER_M + u.output_tokens * OUT_PER_M) / 1e6
    text = "".join(b.text for b in msg.content if getattr(b, "type", "") == "text").strip()
    ok = msg.stop_reason == "end_turn" and bool(text)
    ledger_add({"ts": datetime.now(timezone.utc).isoformat(), "model": MODEL, "est_usd": round(est, 5), "actual_usd": round(actual, 5),
                "ok": ok, "note": f"{note}; effort={effort}; stop={msg.stop_reason}; in={u.input_tokens}; out={u.output_tokens}"})
    print(f"  {note}: {u.output_tokens} output tokens, {actual:.3f} USD, stop={msg.stop_reason}", flush=True)
    return text if ok else None


def finish(text: str, n: dict, model: str, effort: str, gen: str) -> dict:
    allowed = numcheck.allowed_runs([str(v) for v in n.values()])
    c = numcheck.check_numbers(text, allowed)
    found: list[str] = []
    for r_ in numcheck.digit_runs(text):
        if r_ not in found:
            found.append(r_)
    check = {"ok": True, "numbers_found": found}
    if not c["ok"]:  # a template can only fail if the numbers handed over are themselves malformed
        check = {"ok": False, "numbers_found": found, "failed": c["bad_numbers"] + c["number_words"]}
    return {"text_en": text, "numbers": n, "check": check, "model": model, "effort": effort, "generated_at": gen}


def template_body(kind: str, n: dict, gen: str) -> dict:
    return finish(template_playbook(n) if kind == "playbook" else template_chief(n), n, "template", "none", gen)


def accept(text: str, n: dict, limit: int) -> tuple[bool, str]:
    """The number check plus the length limit. Returns (ok, why not)."""
    c = numcheck.check_numbers(text, numcheck.allowed_runs([str(v) for v in n.values()]))
    problems = numcheck.describe_fail(c) if not c["ok"] else ""
    if words(text) > limit:
        problems = (problems + "; " if problems else "") + f"{words(text)} words, at most {limit}"
    return (not problems), problems


def write_one(kind: str, n: dict, key: str, first: str | None = None) -> dict:
    """One decision from Opus: check the numbers and the length, retry once naming what failed, else a template."""
    limit = 90 if kind == "playbook" else 120
    effort = PLAYBOOK_EFFORT if kind == "playbook" else EFFORT
    now = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    base = prompt_playbook(n) if kind == "playbook" else prompt_chief(n)
    user = base if first is None else base + f"\n\nA first attempt was rejected: {first}. Write it again, fixing exactly that."
    for attempt in range(2 if first is None else 1):
        t = call_opus(user, f"{key} try {attempt + 1}", effort=effort)
        if t is None:
            break
        ok, why = accept(t, n, limit)
        if ok:
            return finish(t, n, MODEL, effort, now)
        user = base + f"\n\nYour previous answer was rejected: {why}. Write it again, fixing exactly that."
    return template_body(kind, n, now)


def run(sim: dict, curve: dict, replay: dict, ev: dict, mode: str = "opus", only: list[str] | None = None) -> dict:
    WORK.mkdir(parents=True, exist_ok=True)
    cache_path = WORK / "decisions_cache.json"
    cache = json.loads(cache_path.read_text()) if cache_path.exists() else {}
    refs = {c: ref_inputs(sim, curve[c], c) for c in sorted({*PLAYBOOK_DAYS, 1, 90})}
    curve_pts = {cp["checkpoint"]: cp for cp in ev["curve"]}
    replay_pts = {x["checkpoint"]: x for x in ev["replay"]}
    items: list[tuple[str, str, dict, dict]] = []  # (id, kind, numbers, meta)
    for c in PLAYBOOK_DAYS:
        for a, ag in enumerate(AGENTS):
            items.append((f"playbook:{ag}:{c}", "playbook", playbook_inputs(sim, curve[c], c, refs[c], a, replay_pts[c]),
                          {"agent": ag, "checkpoint": c}))
    for c in (1, 90):
        items.append((f"chief:rang-panchami:{c}", "chief", chief_inputs(sim, curve[c], c, refs[c], replay_pts[c], curve_pts[c]),
                      {"agent": "chief", "checkpoint": c}))

    def key(iid: str, n: dict, kind: str) -> str:
        return hashlib.sha256((mode + json.dumps(n, sort_keys=True)).encode()).hexdigest()[:16]

    def good_enough(body: dict, kind: str) -> bool:
        """A stored text counts when it was written at the wanted effort or higher (a template is not a text from Opus)."""
        if mode == "template":
            return True
        want = PLAYBOOK_EFFORT if kind == "playbook" else EFFORT
        return body["model"] != "template" and EFFORT_RANK.get(body["effort"], -1) >= EFFORT_RANK[want]

    def selected(iid: str) -> bool:
        # `day30` selects the items of one checkpoint; anything else is an id prefix
        return not only or any(iid.endswith(":" + o[3:]) if (o.startswith("day") and o[3:].isdigit()) else iid.startswith(o) for o in only)

    done: dict[str, dict] = {}
    pending_batches: dict[int, dict[str, dict]] = {}
    for iid, kind, n, meta in items:
        if not selected(iid):
            continue
        hit = cache.get(iid)
        if hit and hit["hash"] == key(iid, n, kind) and good_enough(hit["body"], kind):
            done[iid] = hit["body"]
            continue
        if mode == "template":
            done[iid] = template_body(kind, n, "2026-11-30")
        else:
            print(f"  {iid} ...", flush=True)
            done[iid] = write_one(kind, n, iid)
        if not (mode == "opus" and done[iid]["model"] == "template"):  # a fallback is not kept: a rerun tries Opus again
            cache[iid] = {"hash": key(iid, n, kind), "body": done[iid]}
            cache_path.write_text(json.dumps(cache))
    # the file
    playbooks, chief = [], {}
    for iid, kind, n, meta in items:
        if iid not in done:
            continue
        body = done[iid]
        wd = {"id": iid, "agent": meta["agent"], "checkpoint": meta["checkpoint"]}
        if kind == "chief":
            wd["question"] = QUESTION
        wd.update(body)
        if kind == "playbook":
            playbooks.append(wd)
        else:
            chief[f"day{meta['checkpoint']}"] = wd
    out = {"playbooks": playbooks, "chief": {"question": QUESTION, **chief}, "label": LABEL}
    if len(playbooks) == len(PLAYBOOK_DAYS) * A and len(chief) == 2:
        jdump(out, EXPORT / "decisions.json", indent=1)
    return out
