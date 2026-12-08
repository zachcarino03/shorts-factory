# Strategist: track views, learn what works, plan what's next (daily)

Unattended cloud run. Read `CLAUDE.md` first. No setup script needed (no rendering).

1. **Read the numbers from Metricool** (read-only analytics tools; brand "thewhyshow.tv", brandId 8488448, timezone
   Asia/Saigon). `getAnalyticsAvailableMetrics` for network `tiktok` (connector `posts`), `instagram` (connectors
   `reels`, `evolution`) and `youtube` (connectors `videos published in range` / `community`; call it without a connector
   to list them) to find the metric ids, then `getAnalyticsDataByMetrics` for the last 30 days: per-video views,
   likes, comments, shares, saves, average watch time / completion if available, and followers. Match posts to
   `content/videos.json` by caption text or post date/time (`scheduled_for`) and fill in `tiktok_url` / `instagram_url`
   when Metricool gives a link. Append a snapshot to `content/stats.json` (date, followers/subscribers per network incl. YouTube, per-video numbers
   with a `network` field: tiktok | instagram | youtube).
   **Then Buffer (read-only `list_posts`, org 6b0ed6c6ffedeb842761cdef, `status: ["sent"]`, `includeMetrics: true`,
   one call per channel: YouTube 6b101ae18541f09ecb1c5e6e, TikTok 6b0ed74e8541f09ecb09b3f8, Instagram
   6b0ed70e8541f09ecb09b0c6).** Buffer has per-post views / likes / comments within hours, while Metricool's YouTube
   (and often TikTok) numbers lag 2-3 days. For each video+network, use whichever source has the HIGHER, newer number
   (record `"source": "buffer"|"metricool"` on the entry). Match Buffer posts by asset URL (`<id>.mp4`). YouTube
   entries must never be left null when Buffer has them. Only if Metricool fails, fall back to a Firecrawl scrape of the public TikTok profile; if
   both fail, write `{"date": ..., "error": "<what happened>"}`. Never invent numbers. You have NO scheduling or posting
   tools and must never try to post.
1a. **Reconcile posts.** Every video in `content/videos.json` with `status: "scheduled"` whose `scheduled_for` has passed:
   confirm it went live (Metricool post data, or the public profile) and set `status: "posted"`, `posted`, and its
   `tiktok_url` / `instagram_url` / `youtube_url` (YouTube can lag 2-3 days in Metricool: fill it when it appears). If a slot passed but the post can't be found after 6 h, set `status: "failed"` with
   `error: "didn't publish"` so the reporter flags it.
1b. **Competitors** (`content/competitors.json`), tracked with the Instagram toolkit, NOT Metricool (owner's choice).
   Follow `.claude/skills/ig-viral/SKILL.md`: with Firecrawl (search + scrape of PUBLIC pages only, never log in) read each
   tracked account's recent reels/videos on Instagram AND YouTube Shorts (YouTube's public view counts are the most
   reliable to read; check their TikTok too when visible): views, likes, caption, date. Put them in a TSV and run
   `python3 .claude/skills/ig-viral/swipe.py captured.tsv --out instagram/swipe.md`, which ranks posts by how far each beat
   its own account's median and names the hook formula. Daily runs: a light pass (followers + newest posts). Mondays: the
   full scan, plus 10-20 outlier posts from other faceless explainer accounts in our niches. If a page is blocked or
   shows no numbers, skip it and say so in takeaways: never invent numbers.
   Write `content/research.json`: `updated`, `source` ("public pages via Firecrawl, <date>"), `competitors[]` {handle,
   followers, followers_change_7d, posts_per_week, median_views, top_posts[] {url, caption, views, likes, hook, formula}},
   `outliers[]` {account, url, views, multiple, hook, formula, why_it_worked}, `hook_formulas[]` {formula, count, example,
   our_use}, `takeaways[]` (3-6 plain lines on what to copy in FORMAT: hook shapes, topics, lengths, cadence; never anyone's
   script or visuals). Feed the takeaways into the queue (step 4) and insights.
1c. **Trend check → re-plan the upcoming videos (daily, keep it quick: 2-4 searches).** Look at what's catching on
   RIGHT NOW in our niches with Firecrawl on public pages: trending explainer topics and formats on TikTok, Instagram and
   YouTube Shorts (YouTube's Shorts search + trending is readable without logging in), news hooks that make an evergreen topic timely (an anniversary, a discovery, a viral moment, a
   holiday, the weather/season), and hook or format shapes that are breaking out (from research.json too). Then edit the
   queue items that are still `queued` (never one that is `producing`):
   - **re-prioritize**: move a topic up if it's suddenly timely, down if it's gone stale;
   - **sharpen**: rewrite an item's `angle` (and add a `hook_idea`) to ride the current trend or a proven format;
   - **swap**: replace a weak topic with a timely one in the same style (mark the old one `skipped`, reason in `note`).
   Record every change on the item: `"replanned": "<date>: <what changed and why, one line>"`, and list them in today's
   insights section under "Re-planned". Rules: stay factual and on-brand (no rumors, no tragedies-as-entertainment, no
   politics), don't ride a trend that doesn't fit the channel, never copy another creator's script or visuals, and
   change at most 4 items per day so the plan stays stable.
2. **Analyse** (only when there's real data): per style, median views and the views after ~48 h; best and worst hooks;
   length vs views; posting time if known. Note anything surprising. Small samples: say so, don't over-fit.
3. **Write `content/insights.md`**: a new dated section at the top, 5-10 bullets, plain language, ending with
   "Next week: ..." (the mix of styles you'll queue and why).
3b. **Decide (mandatory, every day).** `python3 bin/scoreboard.py`, then act on it. Numbers beat the old list:
   - **hits** (3x the median on any network): queue 2 follow-ups that reuse what made it work (same idea shape, hook shape,
     style) with a NEW topic, priority 1-2.
   - **MORE** style or kind: about half of the queue. **KEEP**: the rest. **TEST** (under 3 videos): one at a time until it has 3.
   - **CUT** style or kind: mark its queued items `skipped` (note: the numbers). At most one retest every 2 weeks.
   - **flops**: write in insights what they share (topic type, hook shape, opening picture) and don't queue that again.
   - **blocked_networks**: say it plainly in insights; never change topics because of them.
   - Every `queued` item gets a `why` (one line citing a number, a competitor outlier or a trend) and a `hook_idea`.
     No `why` → remove it. The 4-changes-a-day limit in 1c does not apply to this step.
   - Add a "Verdicts" bullet at the top of today's insights: what we do more of, what we dropped, and why.
   - **Topic test** (playbook "Idea first"): every `queued` item must pass all four. Search the topic once to see if it
     is already widely done. Fail → `skipped` with the reason, replace it. Titles/`hook_idea` open a gap.
   - **Timing:** look 1-3 weeks ahead (holidays, big launches, seasons). Queue a fitting topic so it posts about 5
     days before the date.
   - **Top 3 vs bottom 3** (once 6+ videos are 24 h old): compare first second, topic, title, length and twist, and
     write the one clearest difference in insights.
   - **Retention:** when Metricool or Buffer gives YouTube average percentage viewed, record it as `avg_view_pct`
     (aim 100%+). A low value means a slack script or no loop. Few views alone don't mean a bad idea on a new channel.
4. **Refill the queue** with FRESH ideas so there are 6-8 `queued` items (short on purpose, so new results can change the plan). Follow insights: early on rotate all six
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
7. **Mondays: quality review → `content/playbook.md`.** Compare our last 7 days of videos per platform (TikTok, Instagram, YouTube: views, average watch time / YouTube average view duration,
   completion/retention if Metricool has it, likes/shares/saves per view) with each other and with the competitor
   outliers from research.json. Watch-time is the main signal. Diagnose the 1-3 biggest gaps across hook, script,
   pacing, visuals, voice, captions, sound, length and topic choice, using evidence (numbers, the videos' `quality`
   scores, the known-issues log, what breakout competitor videos do in FORMAT). Rewrite "This week's upgrades" with
   concrete, checkable instructions; move upgrades that clearly worked into "Standards"; review last week's experiment
   (keep or drop, with the numbers) and assign at most one new `experiment` to a queued item. Never copy any
   creator's script, visuals or exact hooks.
   **Growth notes (playbook section "Growth and monetization notes"):** judge on groups of 3+ videos, never one post;
   compare watch time / average % viewed, shares + saves per view and feed-vs-search source, not likes or followers.
   Run ONE experiment at a time with the win rule written in the queue item's `experiment` note before it posts
   (about +20% on average watch or shares, repeated ~3 times before it becomes a Standard). Each Monday add a short
   "Monetization progress" line to insights: followers/subscribers and 30-day views vs the thresholds (TikTok 10k
   followers + 100k views/30 days, videos over 1 min; YouTube 1,000 subs + 10M Shorts views/90 days). Mark every
   playbook growth note as confirmed or still unproven by our data. Never invent numbers.
8. Commit `strategist: <date>` and push.

## Content mix: TWO LANES (decided 2026-12-08, replaces the six-style rotation)
Why: one niche and one look per lane lets the platforms learn who to show us to ("Idea first" in the playbook).
Every queued item is in one of these two lanes, about half each. Nothing else gets queued.
- **Lane 1 "Why" (`deep-dive`):** the hidden reason behind an everyday thing people have felt, seen or used
  (body, home, food, devices). Our steadiest format. `kind: "fact"`.
- **Lane 2 "Stories" (`block-town`, since 2026-12-08; was `tall-tale`):** (a) "In this town / What if" worlds with
  one strange rule about something everyone does daily, `kind: "fantasy"`; (b) true stories of someone who
  outsmarted a system or was laughed at and turned out right (like the Pepsi jet kid), `kind: "story"`,
  fact-checked; aim for about half (b). Every item must pass the playbook's "Stories that don't bore": write the
  hero's want, the 3 escalations and the twist into the item's `angle`; if you can't, the topic isn't ready. Our one
  hit (shadow quit) is this lane. Queued `tall-tale` items: switch their style to `block-town`.
- `night-file`, `paper-atlas`, `stick-story`, `inside-out`: don't queue them. Scoreboard verdicts now compare the
  two lanes (and kinds inside lane 2). Review the split after 2026-12-22: keep both lanes or drop the weaker.
