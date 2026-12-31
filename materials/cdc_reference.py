"""Separate Python version of the bench. It shares the constructed records in assets/cdc-data.js, and no code.

    python3 materials/cdc_reference.py > python.json      (needs numpy, takes a minute or two)

The JavaScript walks through one person after the other. This version walks through the days and moves all people at once.
"""
import json
import math
import pathlib
import sys

import numpy as np

SEED, N, DAYS, NEVER = 20261231, 8000, 90, 9999
U = np.uint32
text = (pathlib.Path(__file__).parent.parent / "assets" / "cdc-data.js").read_text()
DATA = json.loads(text[text.index("window.CDC_DATA = ") + 18:].rstrip().rstrip(";"))


def scramble(h):
    h = h ^ (h >> U(16))
    h = h * U(0x85EBCA6B)
    h = h ^ (h >> U(13))
    h = h * U(0xC2B2AE35)
    return h ^ (h >> U(16))


def keys(seed, ids):
    return scramble((U(seed % 2**32) + ids.astype(U) * U(0x9E3779B1)).astype(U))


def draw(k, day, purpose):
    salt = U((day * 16 + purpose + 1) * 0x85EBCA77 % 2**32)
    return scramble(k ^ salt).astype(np.float64) / 2**32


# ---- people ----
ids = np.arange(N)
K = keys(SEED, ids)
rate = 0.002 + 0.016 * draw(K, 0, 0) ** 2
tenure = 5 + np.floor(1000 * draw(K, 0, 1)).astype(int)
gap = np.floor(np.array([-math.log(1 - x) for x in draw(K, 0, 2)]) / rate).astype(int)
gap = np.where(gap >= tenure, NEVER, gap)
bought = gap != NEVER
orders = np.where(bought, 1 + np.floor(rate * np.minimum(365, tenure - gap) * (0.5 + draw(K, 0, 3))).astype(int), 0)
region = np.digitize(draw(K, 0, 4), [0.36, 0.66, 0.88])
form = draw(K, 0, 5) < 0.78
unsub = form & (draw(K, 0, 6) < 0.12)
consent = form & ~unsub
sub = bought & (draw(K, 0, 7) < 0.14)
complaint = bought & (draw(K, 0, 8) < 0.03)


# ---- session 1 ----
def decisions(sees, g, f, un, s, c):
    d = np.where(g == NEVER, "first", np.where(g < 35, "news", np.where(g < 120, "reminder", "winback"))) if "shop" in sees else np.full(len(g), "news").astype("<U8")
    if "app" in sees:
        d = np.where(s, "news", d)
    if "desk" in sees:
        d = np.where(c, "answer", d)
    if "email" in sees:
        d = np.where(un, "silence", d)
    if "forms" in sees:
        d = np.where(~f, "silence", d)
    return d


def pick(names, b):
    return [n for i, n in enumerate(names) if b // 2**i % 2]


# ---- session 3 ----
def rule(lo=35, hi=NEVER - 1, nulls=False, least=1, reg=None, nosub=True, ok=True, nocomp=True):
    keep = [np.ones(N, bool), np.where(bought, (gap >= lo) & (gap <= hi), nulls)]
    if least > 1:
        keep.append(orders >= least)
    if reg is not None:
        keep.append(region == reg)
    if nosub:
        keep.append(~sub)
    if nocomp:
        keep.append(~complaint)
    if ok:
        keep.append(consent)
    trail, now = [], np.ones(N, bool)
    for k in keep:
        now = now & k
        trail.append(int(now.sum()))
    return ids[now], trail


# ---- sessions 4 to 6 ----
BASE = dict(limit=2, sync=1, start=35, every=14, steps=3, others=True, hold=0.2, lift=0.20, leave=0.0005, tired=1.3, dull=0.85, after=0.0)
PULL = [1.0, 0.6, 0.4, 0.2]
WEEKDAY = {1: (3, 6), 2: (1,), 3: (4,)}


def quarter(who, runs, mode, **change):
    """runs is a list. All runs are stacked and computed together."""
    p = {**BASE, **change}
    k = np.concatenate([keys(SEED + 7919 * (run + 1), who) for run in runs])
    who = np.tile(who, len(runs))
    n = len(who)
    treated = np.full(n, mode == "on") if mode != "test" else draw(k, 0, 15) >= p["hold"]
    r = rate[who]
    last = np.where(gap[who] == NEVER, -NEVER, -gap[who])
    known, stop, toldtool = last.copy(), np.zeros(n, bool), np.zeros(n, bool)
    step, lastrem = np.zeros(n, int), np.full(n, -NEVER)
    sends = np.zeros((n, DAYS + 6), int)
    pulls = np.zeros((n, DAYS + 2))
    got = np.zeros(n, int)
    out = dict(sent=0, by=[0, 0, 0, 0], left=0, stale=0, breach=0)
    for t in range(DAYS):
        if (t % p["sync"] == 0) if p["sync"] else t == 0:
            step[known != last] = 0
            known = last.copy()
            toldtool |= stop
        for m in range(4):
            if m == 0:
                due = (t - known >= p["start"]) & (step < p["steps"]) & (t - lastrem >= p["every"])
            else:
                due = np.full(n, p["others"] and t % 7 in WEEKDAY[m])
            recent = sends[:, t:t + 7].sum(axis=1)
            go = treated & ~toldtool & due
            if p["limit"]:
                go &= recent < p["limit"]
            late = go & (last > known) if m == 0 else np.zeros(n, bool)
            sends[go, t + 6] += 1
            out["sent"] += int(go.sum())
            out["by"][m] += int(go.sum())
            out["stale"] += int(late.sum())
            out["breach"] += int((go & stop).sum())
            if m == 0:
                step[go] += 1
                lastrem[go] = t
            pull = np.where(late, 0, p["lift"] * PULL[m] * p["dull"] ** recent.astype(float))
            pulls[go, t + 2] = np.maximum(pulls[go, t + 2], pull[go])
            leaves = go & ~stop & (draw(k, t, 2 + m) < p["leave"] * p["tired"] ** recent.astype(float) * np.where(late, 2, 1))
            stop |= leaves
            toldtool |= leaves
            out["left"] += int(leaves.sum())
        chance = r * np.where(t - last < 21, 0.3, 1.0) * (1 + pulls[:, t:t + 3].max(axis=1)) * np.where(stop, 1 - p["after"], 1.0)
        buy = draw(k, t, 0) < chance
        got += buy
        last = np.where(buy, t, last)
        stop |= draw(k, t, 1) < 0.0004

    def side(x):
        x = x.astype(float)
        return dict(n=len(x), orders=int(x.sum()), mean=float(x.mean()) if len(x) else 0, v=float(x.var(ddof=1)) if len(x) > 1 else 0)
    out["a"], out["b"] = side(got[treated]), side(got[~treated])
    if mode == "test":
        a, b = out["a"], out["b"]
        out["extra"] = 1000 * (a["mean"] - b["mean"])
        out["band"] = 1960 * math.sqrt(a["v"] / a["n"] + b["v"] / b["n"])
    return out


def twice(who, runs, **change):
    on, off = quarter(who, range(runs), "on", **change), quarter(who, range(runs), "off", **change)
    n = len(who) * runs
    more, sent = on["a"]["orders"] - off["b"]["orders"], on["sent"]
    return dict(extra=1000 * more / n, base=1000 * off["b"]["orders"] / n, sent=sent / n, left=1000 * on["left"] / n, perSent=1000 * more / sent if sent else 0)


def allowed(events, m, today, delay):
    if m["purpose"] == "service":
        return True
    state = False
    for e in events:
        if e["type"] == "yes" and e["day"] <= today and (e["purpose"], e["channel"]) == (m["purpose"], m["channel"]):
            state = True
        if e["type"] == "stop" and e["day"] + delay <= today and e["channel"] in ("all", m["channel"]) and e["purpose"] in ("all", m["purpose"]):
            state = False
    return state


def main():
    o = dict(people=dict(n=N, consent=int(consent.sum()), never=int((~bought).sum()), sub=int(sub.sum()), complaint=int(complaint.sum()), form=int(form.sum()), unsub=int(unsub.sum()), orders=int(orders.sum())),
             seen={}, cases={}, stack={}, trails={}, presets={}, grid={}, journeys={}, proof={}, may={})
    systems = ["shop", "app", "email", "desk", "forms"]
    full = decisions(systems, gap, form, unsub, sub, complaint)
    col = {k: np.array([c[k] for c in DATA["people"]]) for k in ("gap", "form", "unsub", "sub", "complaint")}
    jobs, tools = [j["key"] for j in DATA["tools"]["jobs"]], DATA["tools"]["list"]
    for b in range(32):
        d = decisions(pick(systems, b), gap, form, unsub, sub, complaint)
        go = ~np.isin(d, ["silence", "answer"])
        o["seen"][b] = dict(same=int((d == full).sum()), sent=int(go.sum()), breach=int((go & ~consent).sum()))
        o["cases"][b] = decisions(pick(systems, b), *col.values()).tolist()
        does = [j for t in pick(tools, b) for j in t["does"]]
        o["stack"][b] = [[j for j in jobs if does.count(j) == 0], [j for j in jobs if does.count(j) > 1]]
    for name, kw in {"due": {}, "nulls": dict(nulls=True), "all off": dict(lo=0, nosub=False, ok=False, nocomp=False), "35 to 90": dict(hi=90), "180": dict(lo=180),
                     "three orders": dict(least=3), "Tokyo": dict(reg=2), "no consent rule": dict(ok=False)}.items():
        o["trails"][name] = rule(**kw)[1]
    due = rule()[0]
    o["people"]["tomorrow"] = len(rule(lo=34)[0]) - len(due)
    for name, kw in {"calm": {}, "nolimit": dict(limit=0), "stale": dict(sync=14), "addonly": dict(sync=0), "only": dict(others=False), "both": dict(limit=0, sync=14)}.items():
        o["presets"][name] = dict(test=quarter(due, [0], "test", **kw), twice=twice(due, 20, **kw))
    for d in ("0.7", "0.85", "1"):
        for a in ("0", "0.36"):
            for lim in (1, 2, 3, 4, 0):
                o["grid"][f"{d}|{a}|{lim}"] = twice(due, 20, dull=float(d), after=float(a), limit=lim)
    for s in (1, 3, 7, 14, 0):
        o["grid"][f"sync{s}"] = twice(due, 20, sync=s)
        o["grid"][f"syncq{s}"] = quarter(due, [0], "test", sync=s)
    first = rule(lo=0, hi=14)[0]
    for name, who, waits in (("welcome", first[orders[first] == 1], (3, 10, 21, 35, 50)), ("repeat", rule(hi=90)[0], (35, 50, 70)), ("winback", rule(lo=180)[0], (180,))):
        runs = math.ceil(60000 / len(who))
        for w in waits:
            for n in (1, 3):
                o["journeys"][f"{name}|{w}|{n}"] = twice(who, runs, others=False, start=w, steps=n)
        o["journeys"][name] = [len(who), runs]
    for h in ("0.05", "0.1", "0.2", "0.5"):
        q = [quarter(due, [r], "test", hold=float(h)) for r in range(40)]
        o["proof"][h] = dict(runs=[dict(extra=x["extra"], band=x["band"]) for x in q], clear=sum(x["extra"] > x["band"] for x in q), below=sum(x["extra"] < 0 for x in q))
    for d in (0, 2, 14):
        o["may"][d] = [[allowed(c["events"], m, DATA["consent"]["today"], d) for m in DATA["consent"]["messages"]] for c in DATA["consent"]["people"]]
    json.dump(o, sys.stdout, indent=1)


main()
