# Strategist: track views, learn what works, plan what's next (daily)

Unattended cloud run. Read `CLAUDE.md` first. No setup script needed (no rendering).

1. **Scrape views.** If `channel.json` has `tiktok_profile_url`, fetch the public profile (Firecrawl scrape, or web fetch)
   and read each video's view count (and likes/comments if visible). Match videos to `content/videos.json` by `tiktok_url`
   (the owner fills it in when posting) or, failing that, by caption/title text. Append a snapshot to `content/stats.json`
   with today's date and follower count. If the site blocks you or shows nothing, write
   `{"date": ..., "error": "<what happened>"}` as the snapshot and carry on: never invent numbers.
2. **Analyse** (only when there's real data): per style, median views and the views after ~48 h; best and worst hooks;
   length vs views; posting time if known. Note anything surprising. Small samples: say so, don't over-fit.
3. **Write `content/insights.md`**: a new dated section at the top, 5-10 bullets, plain language, ending with
   "Next week: ..." (the mix of styles you'll queue and why).
4. **Refill the queue** so there are at least 8 `queued` items (4 days at 2/day). Follow insights: early on rotate all six
   styles evenly; once there's data, ~70% top-two styles, ~30% others, at least one wildcard a week. Topics must be
   fact-checkable, evergreen or timely-but-safe, not something already in `videos.json`/the queue. Each item gets a
   specific `angle` (the surprising fact or twist). `"by": "strategist"`. Re-prioritise existing items if insights say so.
5. **Mondays: niche research** (`.claude/skills/ig-viral/SKILL.md`). Find 10-20 recent public short-form explainer posts
   in our niches (body science, weird history, mysteries, funny true stories, survival tips) on TikTok / Instagram /
   YouTube Shorts using Firecrawl search + scrape of public pages only (never log in, never use anyone's credentials).
   Capture views and each account's typical views, run `python3 .claude/skills/ig-viral/swipe.py captured.tsv --out
   instagram/swipe.md`, and use the outliers (posts that beat their own account's median by the most) to pick next
   week's topics and hook formulas. Never copy anyone's script: take the format, not the words.
6. **Weekly audit** (also Mondays, once there are 5+ posted videos): follow `.claude/skills/ig-audit/SKILL.md` on our own
   numbers and add its findings to insights.
7. Commit `strategist: <date>` and push.
