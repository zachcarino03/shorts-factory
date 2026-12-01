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
5. Commit `strategist: <date>` and push.
