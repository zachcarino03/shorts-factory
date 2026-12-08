# Faceless Shorts Factory: operating manual for the agents

This repo makes faceless vertical explainer shorts (TikTok, Instagram Reels, YouTube Shorts) on a schedule, in the cloud, and learns
from what performs. Everything visual is **code** (three.js / canvas in headless Chrome), the voice is local Kokoro,
word timing is local Whisper. **No AI image/video generators, no paid APIs, no credits.**

Scheduled agents share this repo. Each run starts from a fresh clone: read this file, then your prompt file.

| agent | prompt | runs | writes |
|---|---|---|---|
| Producer | `prompts/producer.md` | 2x a day (9:00, 15:00) | one new video per run (`videos/<id>/`, `out/<id>.mp4`), `content/videos.json`, `content/queue.json` |
| Strategist | `prompts/strategist.md` | daily | `content/stats.json` (scraped views), `content/insights.md`, refills `content/queue.json` |
| Director | `prompts/director.md` | 12:00, 18:00 | screens every new video, fixes or rejects it; only passed ones become `ready` |
| Reporter | `prompts/reporter.md` | daily | one summary email to the owner, `content/reports/<date>.md` |
| Approver | `prompts/approver.md` | 8:35, 12:35, 17:35 | approval email with one-tap links; schedules ONLY owner-approved videos in Buffer |

## Usage budget
These runs are paid for by the owner's Claude plan. Do the job well, but don't waste effort: read only what you need,
prefer `tail`/`grep` over dumping files, view images small first, and stop when the task is done.

## Live status (all agents; it feeds the owner's studio "Live" page)
Keep `content/status.json` current: `{ "<agent>": { "state": "working|idle|failed", "step": n, "steps": total,
"label": "<short, plain words, e.g. Rendering the video>", "detail": "<one line, e.g. video title or 41 s, 983 frames>",
"video_id": "<id or null>", "started": "<ISO>", "updated": "<ISO>" } }`. Read-modify-write only your own key.
Write it when you start (state working, step 1), at each numbered step of your playbook, and when you finish (state idle,
label = what you produced) or fail (state failed, detail = the reason). Commit each update as `status: <agent> <step>`
and push (pull --rebase first). Keep these tiny: no other files in status commits.

## Ground rules (all agents)
- **Only the Approver schedules posts, and only videos the owner approved by committing `approvals/*.txt` on github.com
  (verified with `bin/approval.py verify`). Agents never write to `approvals/`.** Everyone else: **never post, upload or publish anything publicly.** Once a week the owner approves next week's list in a local
  session ("schedule next week", see `prompts/poster.md`) and the videos are scheduled through Buffer (TikTok + Instagram + YouTube Shorts)
  to go out twice a day (18:00 + next 9:00); the owner approves each day's videos at an 8:35 morning email. Metricool is analytics only. Finished videos are also copied to the PUBLIC repo zachcarino03/thewhyshow-media so Buffer
  can fetch them: put nothing there that isn't a finished, QA-passed video. The cloud only prepares videos, captions and the lineup.
- Never spend money or credits. Never use AI image/video generation. Never copy another creator's script or shots.
- **Fantasy what-ifs** (`kind: "fantasy"`, e.g. "What if your shadow quit?") are fiction: no sources needed, but the
  caption and first line frame it as a what-if/story, never as fact; keep them clever and family-friendly.
- Every other fact is checked against a reliable source and listed in the video's `script.json` "sources". Health topics:
  accurate, no gore, no scary misinformation. True crime / mysteries: no graphic detail, respectful to real people.
- Commit and push to `main` at the end of every run with a clear message (`producer: <id>`, `strategist: <date>`, ...).
  If the push is rejected because main moved, `git pull --rebase` and push again. Never force-push.
- Content files are JSON; keep them valid and pretty-printed (2 spaces). Read before you write.
- If something breaks (a render fails twice, setup fails), record it in `content/videos.json` with `"status": "failed"`
  and a short `"error"`, push, and stop. The reporter will surface it. Don't loop forever.

## Channel identity (keep consistent across every style)
`channel.json` holds the handle, voice, sign-off line and hashtag base. Same voice and same caption look in every
video, whatever the style, so a mixed-style account still feels like one show.

## Setup on a fresh cloud machine
`bash bin/setup-cloud.sh` (idempotent, ~5-10 min the first time): ffmpeg, a headless Chrome, uv + Python env, Kokoro
voice + Whisper models. It writes `~/.factory-env`; **every later shell command must start with `source ~/.factory-env &&`**
(sets PATH, CHROME, SOFTWARE_GL, QS, FPS).

## The pipeline (summary; the full manual is `pipeline/SKILL.md` + `pipeline/styles/<style>/STYLE.md`)
- Styles: `deep-dive` (3D body/science), `night-file` (3D mysteries), `tall-tale` (3D funny true stories), `block-town` (Roblox-style blocky 3D stories),
  `inside-out` (2D what-happens-if), `stick-story` (survival steps), `paper-atlas` (history).
  **Since 2026-12-08 only two are queued: `deep-dive` ("Why" lane) and `block-town` ("Stories" lane)** (see
  `prompts/strategist.md` "Content mix"). The others stay in the repo but get no new videos.
- New project: `bash bin/new-video.sh <style> <id>` → `videos/<id>/` (copied from the style's example).
- Then: write `script.json` → `pipeline/scripts/py pipeline/scripts/voice.py videos/<id>` → `... words.py videos/<id>` →
  rewrite `src/shots.js` → in the project: `node tools/capture.mjs check` (must print CHECK OK) → `node tools/capture.mjs cues`
  → `../../pipeline/scripts/py tools/mix.py .` → QA contact sheet → `node tools/capture.mjs video renders/<id>.mp4`.
- 3D styles render ~2 s/frame on a CPU-only cloud box (the env file sets `SOFTWARE_GL=1`, `QS=&res=0.6&aa=0&shadow=1024`,
  `FPS=24`): measured: ~7.5 min for a 41 s video (~2.2 frames/s); a whole producer run ~25 min. Run the final render in the background and wait for it.

## Getting better every week
`content/playbook.md` is the living quality standard: the producer applies it on every video and logs a quality
self-score; the strategist rewrites its weekly upgrades every Monday from real numbers and competitor research. Every
week should be measurably better than the last (watch time first, then views and shares).

## QA (never ship a frame nobody looked at)
`node tools/capture.mjs sheet review/all.jpg 1 10` and read every frame: does the picture match the narration at that
moment, is anything colliding with labels or the caption zone (y 1250-1550), captions 1-3 words with exactly one yellow
word, nothing black/blank/washed out. Known fixed bug: black boxes in x-ray shots came from a NaN in the x-ray shader;
the fix is already in `pipeline/styles/deep-dive` and `night-file`. If a frame shows a big black rectangle, it's a NaN
again: guard the normals / shader math, don't ship it.

## Instagram toolkit
`.claude/skills/ig-*` (MIT, see IG-SKILLS-NOTICE.txt): hook scoring (`ig-reel/hookscore.py`), caption lint
(`ig-caption/caption.py`), humanizer (`ig-human/detect.py`, `humanize.py`), niche research (`ig-viral/swipe.py`), audits.
Their state lives in `instagram/` (voice.md = how the channel talks, swipe.md = what's working in the niche, log.md).
The scores are filters for bad hooks and captions, not view predictions: never ship a false line to raise a score.

## Files
- `content/queue.json`: `{ "items": [ { "id", "topic", "style", "angle", "priority", "status": "queued|producing|done|skipped", "added", "by" } ] }`
- `content/videos.json`: `{ "videos": [ { "id", "title", "style", "topic", "created", "duration_s", "file", "caption", "hashtags": [] (TikTok), "hashtags_ig": [] (max 5), "youtube_title", "hashtags_yt": [], "youtube_url", "hook_score", "status": "review|ready|rejected|scheduled|posted|failed", "slot", "scheduled_for", "posted": null, "tiktok_url": null, "instagram_url": null, "sources": [], "notes" } ] }`
- `content/stats.json`: `{ "profile": {...}, "snapshots": [ { "date", "followers", "videos": [ { "id", "tiktok_url", "views", "likes", "comments" } ] } ] }`
- `content/insights.md`: the strategist's current read on what works (styles, hooks, lengths), newest first.
