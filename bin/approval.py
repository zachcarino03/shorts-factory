#!/usr/bin/env python3
"""Approval helper for the cloud approver (prompts/approver.md). No network, no posting: it only prints.

  python3 bin/approval.py links <date> <id> [<id> ...]   -> approve links (all + per video) for the email
  python3 bin/approval.py verify <approval-file>          -> OK <ids...> if the file was committed by the owner on github.com
  python3 bin/approval.py posts <id> <dueAt+07:00>        -> exact create_post arguments (JSON) for the 3 channels
"""
import json, subprocess, sys, urllib.parse

REPO = "https://github.com/zachcarino03/shorts-factory"
OWNER_EMAILS = {"zach.carino03@gmail.com"}
OWNER_NOREPLY_SUFFIX = "zachcarino03@users.noreply.github.com"
CH = {"tiktok": "6b0ed74e8541f09ecb09b3f8", "instagram": "6b0ed70e8541f09ecb09b0c6", "youtube": "6b101ae18541f09ecb1c5e6e"}


def link(filename, ids, msg):
    q = urllib.parse.urlencode({"filename": filename, "value": "\n".join(ids) + "\n", "message": msg},
                               quote_via=urllib.parse.quote)
    return f"{REPO}/new/main?{q}"


def links(date, ids):
    out = {"all": link(f"approvals/{date}.txt", ids, f"approve {date}")}
    if len(ids) > 1:
        for i in ids:
            out[i] = link(f"approvals/{date}-{i}.txt", [i], f"approve {i}")
    print(json.dumps(out, indent=2))


def verify(path):
    log = subprocess.run(["git", "log", "--diff-filter=A", "--format=%H|%an|%ae|%cn|%ce", "--", path],
                         capture_output=True, text=True).stdout.strip().splitlines()
    if not log:
        print("NO: not committed"); return 1
    h, an, ae, cn, ce = log[-1].split("|")
    owner = ae.lower() in OWNER_EMAILS or ae.lower().endswith(OWNER_NOREPLY_SUFFIX)
    web = cn == "GitHub" and ce == "noreply@github.com"
    if not (owner and web):
        print(f"NO: commit {h[:8]} by {an} <{ae}> via {cn} (must be the owner on github.com)"); return 1
    ids = [l.strip() for l in open(path) if l.strip()]
    print("OK " + " ".join(ids)); return 0


def tags(t):
    return " ".join("#" + x.lstrip("#") for x in t)


def posts(vid, due):
    v = next(x for x in json.load(open("content/videos.json"))["videos"] if x["id"] == vid)
    cap, url = v["caption"].strip(), v["media_url"]
    yt_tags = v.get("hashtags_yt") or ["shorts"]
    yt_title = (v.get("youtube_title") or v["title"])[:100]
    base = {"schedulingType": "automatic", "mode": "customScheduled", "dueAt": due}
    out = [
        dict(base, channelId=CH["tiktok"], text=f"{cap}\n\n{tags(v['hashtags'])}",
             assets=[{"video": {"url": url, "metadata": {"thumbnailOffset": 0}}}],
             metadata={"tiktok": {"title": v["title"], "isAiGenerated": True}}),
        dict(base, channelId=CH["instagram"], text=f"{cap}\n\n{tags(v['hashtags_ig'][:5])}",
             assets=[{"video": {"url": url, "metadata": {"thumbnailOffset": 0}}}],
             metadata={"instagram": {"type": "reel", "shouldShareToFeed": True, "isAiGenerated": True}}),
        dict(base, channelId=CH["youtube"], text=f"{cap}\n\n{tags(yt_tags)}",
             assets=[{"video": {"url": url}}],
             metadata={"youtube": {"type": "short", "title": yt_title, "categoryId": "27", "madeForKids": False,
                                   "privacy": "public", "isAiGenerated": True}}),
    ]
    print(json.dumps(out, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    cmd, *a = sys.argv[1:]
    sys.exit({"links": lambda: links(a[0], a[1:]), "verify": lambda: verify(a[0]),
              "posts": lambda: posts(a[0], a[1])}[cmd]() or 0)
