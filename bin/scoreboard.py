#!/usr/bin/env python3
"""Keep / cut verdicts from real numbers. Writes content/scoreboard.json and prints it.

A video's score is its views divided by the channel's median on that network (1.0 = normal).
Networks whose median is under 20 views are "blocked": they say nothing about content, so they're left out.
"""
import json
import statistics as st
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
videos = {v["id"]: v for v in json.loads((ROOT / "content/videos.json").read_text())["videos"]}
snaps = json.loads((ROOT / "content/stats.json").read_text())["snapshots"]
now = datetime.now(timezone.utc)

views = {}  # (id, network) -> newest known views
for snap in snaps:
    for e in snap.get("videos", []):
        if e.get("network") and e.get("views") is not None and e.get("id") in videos:
            views[(e["id"], e["network"])] = e["views"]


def old_enough(vid):
    when = videos[vid].get("scheduled_for")
    return bool(when) and now - datetime.fromisoformat(when) >= timedelta(hours=24)


medians, blocked = {}, []
for net in sorted({n for _, n in views}):
    vals = [x for (i, n), x in views.items() if n == net and old_enough(i)]
    if not vals:
        continue
    m = st.median(vals)
    if m < 20:
        blocked.append(net)
    else:
        medians[net] = m

rows = []
for vid, v in videos.items():
    r = {n: views[(vid, n)] / medians[n] for n in medians if (vid, n) in views}
    if not r or not old_enough(vid):
        continue
    rows.append({"id": vid, "title": v.get("title"), "style": v.get("style"), "kind": v.get("kind") or "fact",
                 "score": round(st.mean(r.values()), 2), "best": {k: round(x, 1) for k, x in r.items()}})


def group(key):
    out = {}
    for name in sorted({r[key] for r in rows}):
        s = [r["score"] for r in rows if r[key] == name]
        m = round(st.median(s), 2)
        verdict = "TEST" if len(s) < 3 else "MORE" if m >= 1.3 else "CUT" if m <= 0.7 else "KEEP"
        out[name] = {"videos": len(s), "median_score": m, "verdict": verdict}
    return out


board = {
    "updated": now.date().isoformat(),
    "network_medians": medians,
    "blocked_networks": blocked,
    "styles": group("style"),
    "kinds": group("kind"),
    "hits": [r for r in rows if max(r["best"].values()) >= 3],
    "flops": [r for r in rows if r["score"] <= 0.5],
    "videos": sorted(rows, key=lambda r: -r["score"]),
}
(ROOT / "content/scoreboard.json").write_text(json.dumps(board, indent=2) + "\n")
print(json.dumps({k: board[k] for k in board if k != "videos"}, indent=1))
