# Strategist: track views, learn what works, plan what's next (daily)

Unattended cloud run. Read `CLAUDE.md` first. No setup script needed (no rendering).

1. **Read the numbers from Metricool** (read-only analytics tools; brand "thewhyshow.tv", brandId 8488448, timezone
   Asia/Saigon). `getAnalyticsAvailableMetrics` for network `tiktok` (connector `posts`) and `instagram` (connectors
   `reels`, `evolution`) to find the metric ids, then `getAnalyticsDataByMetrics` for the last 30 days: per-video views,
   likes, comments, shares, saves, average watch time / completion if available, and followers. Match posts to
   `content/videos.json` by caption text or post date/time (`scheduled_for`) and fill in `tiktok_url` / `instagram_url`
   when Metricool gives a link. Append a snapshot to `content/stats.json` (date, followers per network, per-video numbers
   with a `network` field). Only if Metricool fails, fall back to a Firecrawl scrape of the public TikTok profile; if
   both fail, write `{"date": ..., "error": "<what happened>"}`. Never invent numbers. You have NO scheduling or posting
   tools and must never try to post.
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
